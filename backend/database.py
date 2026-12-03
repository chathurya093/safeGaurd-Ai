from pathlib import Path
from sqlalchemy import create_engine, Column, Integer, String, Float, DateTime, Text, JSON, Boolean
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from datetime import datetime
import json
import hashlib
import secrets

_BASE_DIR = Path(__file__).resolve().parent
_DB_PATH = _BASE_DIR / "safety_detection.db"
DATABASE_URL = f"sqlite:///{_DB_PATH.as_posix()}"

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


class DetectionSession(Base):
    __tablename__ = "detection_sessions"

    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(String, unique=True, index=True)
    file_name = Column(String)
    file_type = Column(String)  # 'image' or 'video'
    total_frames = Column(Integer, default=1)
    processed_frames = Column(Integer, default=0)
    status = Column(String, default="pending")  # pending, processing, completed, failed
    created_at = Column(DateTime, default=datetime.utcnow)
    completed_at = Column(DateTime, nullable=True)
    thumbnail_path = Column(String, nullable=True)
    output_path = Column(String, nullable=True)


class ViolationEvent(Base):
    __tablename__ = "violation_events"

    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(String, index=True)
    frame_number = Column(Integer, default=0)
    timestamp_seconds = Column(Float, default=0.0)
    violation_type = Column(String)  # no_helmet, no_vest, no_gloves, etc.
    severity = Column(String)  # high, medium, low
    confidence = Column(Float)
    bbox = Column(Text)  # JSON string for bounding box
    detected_items = Column(Text)  # JSON string for all items in frame
    worker_count = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)


class DetectionSummary(Base):
    __tablename__ = "detection_summaries"

    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(String, unique=True, index=True)
    total_workers_detected = Column(Integer, default=0)
    total_violations = Column(Integer, default=0)
    no_helmet_count = Column(Integer, default=0)
    no_vest_count = Column(Integer, default=0)
    no_gloves_count = Column(Integer, default=0)
    no_goggles_count = Column(Integer, default=0)
    no_mask_count = Column(Integer, default=0)
    no_boots_count = Column(Integer, default=0)
    compliance_rate = Column(Float, default=0.0)
    high_severity_count = Column(Integer, default=0)
    medium_severity_count = Column(Integer, default=0)
    low_severity_count = Column(Integer, default=0)
    detection_data = Column(Text)  # Full JSON data
    created_at = Column(DateTime, default=datetime.utcnow)


class User(Base):
    """Stores registered user accounts (login credentials)."""
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    full_name = Column(String, nullable=True)
    hashed_password = Column(String, nullable=False)
    role = Column(String, default="operator")       # admin / operator / viewer
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    last_login = Column(DateTime, nullable=True)

    @staticmethod
    def hash_password(password: str) -> str:
        """PBKDF2-SHA512 with random salt. Returns 'salt:hash'."""
        salt = secrets.token_hex(16)
        hashed = hashlib.pbkdf2_hmac('sha512', password.encode(), salt.encode(), 10000).hex()
        return f"{salt}:{hashed}"

    @staticmethod
    def verify_password(password: str, hashed_password: str) -> bool:
        try:
            salt, hashed = hashed_password.split(":", 1)
            computed = hashlib.pbkdf2_hmac('sha512', password.encode(), salt.encode(), 10000).hex()
            return secrets.compare_digest(computed, hashed)
        except Exception:
            return False


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db():
    Base.metadata.create_all(bind=engine)
    from sqlalchemy import text
    with engine.connect() as conn:
        for col in ["no_mask_count", "no_boots_count"]:
            try:
                conn.execute(text(f"ALTER TABLE detection_summaries ADD COLUMN {col} INTEGER DEFAULT 0"))
                conn.commit()
            except Exception:
                pass
        # Add last_login column to users if missing (migration safety)
        try:
            conn.execute(text("ALTER TABLE users ADD COLUMN last_login DATETIME"))
            conn.commit()
        except Exception:
            pass

    # Ensure default admin user for instant demo
    db = SessionLocal()
    try:
        admin_user = db.query(User).filter(User.username == "admin").first()
        if not admin_user:
            default_admin = User(
                username="admin",
                email="admin@enterprise.com",
                full_name="Site Supervisor (Admin)",
                hashed_password=User.hash_password("admin123"),
                role="admin",
                is_active=True
            )
            db.add(default_admin)
            db.commit()
    except Exception:
        pass
    finally:
        db.close()

