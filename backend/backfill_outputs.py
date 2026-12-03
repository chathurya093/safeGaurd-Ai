import os
import sys
import base64
import json
from pathlib import Path

# Add backend directory to sys.path
backend_dir = Path(__file__).resolve().parent
sys.path.insert(0, str(backend_dir))

from database import SessionLocal, DetectionSession, DetectionSummary
from detection import process_image

db = SessionLocal()
uploads_dir = backend_dir / "uploads"
outputs_dir = backend_dir / "outputs"
outputs_dir.mkdir(exist_ok=True)

sessions = db.query(DetectionSession).all()
print(f"Checking {len(sessions)} sessions...")

updated = 0
for s in sessions:
    annotated_filename = f"{s.session_id}_annotated.jpg"
    annotated_filepath = outputs_dir / annotated_filename

    # If annotated image already exists and paths set, skip
    if annotated_filepath.exists() and s.output_path and s.thumbnail_path:
        continue

    # 1. Try to extract from DetectionSummary detection_data base64
    summary = db.query(DetectionSummary).filter_by(session_id=s.session_id).first()
    saved = False

    if summary and summary.detection_data:
        try:
            data = json.loads(summary.detection_data)
            b64 = data.get("annotated_image")
            if b64:
                img_bytes = base64.b64decode(b64)
                with open(annotated_filepath, "wb") as f:
                    f.write(img_bytes)
                saved = True
                print(f"Saved annotated image from summary base64 for {s.session_id}")
        except Exception as e:
            print(f"Error extracting base64 for {s.session_id}: {e}")

    # 2. If not saved, try re-processing from uploads
    if not saved:
        matching_uploads = list(uploads_dir.glob(f"{s.session_id}.*"))
        if matching_uploads:
            upload_path = matching_uploads[0]
            try:
                with open(upload_path, "rb") as f:
                    contents = f.read()
                res = process_image(contents, s.file_name or upload_path.name)
                b64 = res.get("annotated_image")
                if b64:
                    img_bytes = base64.b64decode(b64)
                    with open(annotated_filepath, "wb") as f:
                        f.write(img_bytes)
                    saved = True
                    print(f"Re-processed image and saved for {s.session_id}")
            except Exception as e:
                print(f"Error re-processing for {s.session_id}: {e}")

    if saved or annotated_filepath.exists():
        s.thumbnail_path = f"/outputs/{annotated_filename}"
        s.output_path = f"/outputs/{annotated_filename}"
        updated += 1

db.commit()
db.close()
print(f"Migration completed! {updated} sessions updated with real annotated images.")
