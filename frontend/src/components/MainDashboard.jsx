import React, { useState, useEffect, useMemo } from 'react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  Line
} from 'recharts';
import {
  ShieldCheck,
  AlertTriangle,
  Users,
  Calendar,
  Camera,
  Video,
  FileText,
  FileCheck,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  Activity,
  HardHat,
  Eye,
  MessageSquare,
  Sparkles,
  ArrowRight,
  Clock,
  CheckCircle2,
  Lock,
  Layers,
  BarChart3,
  PieChart as PieChartIcon,
  Zap,
  Radio,
  RefreshCw,
  Bell,
  Filter,
  CheckCircle,
  Gauge,
  Sliders,
  Flame,
  CheckCheck,
  ShieldAlert,
  MapPin,
  Building,
  Search,
  X,
  PlusCircle
} from 'lucide-react';

export default function MainDashboard({ currentUser, onNavigate }) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoSlide, setIsAutoSlide] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [timeWindow, setTimeWindow] = useState('7d'); // '24h' | '7d' | '30d'
  const [selectedZone, setSelectedZone] = useState('all'); // 'all' | 'zone-a' | 'zone-b' | 'zone-c' | 'zone-d'
  const [liveInspectionsCount, setLiveInspectionsCount] = useState(1284);
  const [activeToast, setActiveToast] = useState(null);

  // ── Violation Monitoring State & Records ─────────────────────────────────
  const [violationRecords, setViolationRecords] = useState(() => {
    try {
      const saved = localStorage.getItem('safeguard_dashboard_violation_monitoring_v4');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Guarantee 100% image uniqueness and valid multi-violation records
          const seenImgs = new Set();
          const clean = [];
          for (const item of parsed) {
            if (item.image && !seenImgs.has(item.image) && Array.isArray(item.violations)) {
              seenImgs.add(item.image);
              clean.push(item);
            }
          }
          if (clean.length >= 3) return clean;
        }
      }
    } catch {}
    return [
      {
        id: 'VIO-2026-101',
        violationType: 'Missing Safety Boots',
        violations: ['Missing Safety Boots', 'Missing Gloves', 'Missing Mask'],
        compliantGear: ['Hard Hat Worn', 'Safety Vest Worn'],
        severity: 'HIGH',
        dateTime: '2026-11-23 14:15:30',
        timeAgo: '15 mins ago',
        location: 'Zone C • Warehouse & Loading Bay',
        department: 'Logistics & Material Handling',
        camera: 'CAM-03 (Loading Dock)',
        image: '/samples/worker_no_boots.jpg',
        hasImage: true,
        status: 'Pending',
        worker: 'Worker #15 (Material Handler)',
        confidence: 97.9,
        oshaRule: 'OSHA 1910.136(a) / 1910.138 — Footwear, Hand & Dust Standards',
        description: 'Logistics operator in pallet cargo staging wearing casual canvas tennis shoes (missing safety boots), bare hands handling clipboard (missing gloves), and working without particulate mask.',
        boxes: [
          { top: '14%', left: '50%', width: '7%', height: '13%', label: 'Hard Hat Worn', pass: true, icon: '⛑️' },
          { top: '27%', left: '50%', width: '12%', height: '30%', label: 'Safety Vest Worn', pass: true, icon: '🦺' },
          { top: '20%', left: '49%', width: '9%', height: '8%', label: 'Missing Mask', pass: false, icon: '😷' },
          { top: '42%', left: '46%', width: '10%', height: '12%', label: 'Missing Gloves', pass: false, icon: '🧤' },
          { top: '77%', left: '49%', width: '11%', height: '14%', label: 'Missing Boots', pass: false, icon: '🥾' },
        ],
      },
      {
        id: 'VIO-2026-102',
        violationType: 'Missing Helmet',
        violations: ['Missing Helmet', 'Missing Gloves', 'Missing Mask'],
        compliantGear: ['Safety Vest Worn', 'Safety Boots Worn'],
        severity: 'HIGH',
        dateTime: '2026-11-23 13:42:10',
        timeAgo: '48 mins ago',
        location: 'Zone A • Main Truss Assembly',
        department: 'Structural Engineering',
        camera: 'CAM-01 (4K PTZ)',
        image: '/samples/worker_no_hardhat.jpg',
        hasImage: true,
        status: 'Pending',
        worker: 'Worker #42 (Rigging Team)',
        confidence: 98.4,
        oshaRule: 'OSHA 1926.100(a) — Head Protection Standard',
        description: 'Worker observed on high-elevation scaffolding under active overhead crane with bare head (missing hard hat), bare hands gripping scaffolding pipe (missing gloves), and missing mask.',
        boxes: [
          { top: '14%', left: '53%', width: '12%', height: '14%', label: 'Missing Hard Hat', pass: false, icon: '⛑️' },
          { top: '24%', left: '51%', width: '19%', height: '36%', label: 'Safety Vest Worn', pass: true, icon: '🦺' },
          { top: '44%', left: '48%', width: '15%', height: '12%', label: 'Missing Gloves', pass: false, icon: '🧤' },
          { top: '82%', left: '51%', width: '14%', height: '16%', label: 'Safety Boots Worn', pass: true, icon: '🥾' },
        ],
      },
      {
        id: 'VIO-2026-103',
        violationType: 'Missing Safety Vest',
        violations: ['Missing Safety Vest', 'Missing Face Shield / Mask'],
        compliantGear: ['Hard Hat Worn', 'Welding Gloves Worn', 'Safety Boots Worn'],
        severity: 'HIGH',
        dateTime: '2026-11-23 12:15:00',
        timeAgo: '2 hours ago',
        location: 'Zone B • Ground Fabrication Floor',
        department: 'Welding & Cutting',
        camera: 'CAM-02 (Fixed Dome)',
        image: '/samples/worker_no_vest.jpg',
        hasImage: true,
        status: 'Pending',
        worker: 'Worker #19 (Welder)',
        confidence: 99.1,
        oshaRule: 'OSHA 1926.95(a) / 1926.102 — High-Visibility & Eye Protection',
        description: 'Welding operator grinding structural steel I-beams wearing standard grey t-shirt without reflective safety vest and without spark-proof face shield near mobile crane corridor.',
        boxes: [
          { top: '13%', left: '53%', width: '11%', height: '20%', label: 'Hard Hat Worn', pass: true, icon: '⛑️' },
          { top: '22%', left: '52%', width: '10%', height: '10%', label: 'Missing Face Shield', pass: false, icon: '😷' },
          { top: '28%', left: '37%', width: '23%', height: '36%', label: 'Missing Safety Vest', pass: false, icon: '🦺' },
          { top: '53%', left: '42%', width: '16%', height: '18%', label: 'Gloves Worn', pass: true, icon: '🧤' },
          { top: '84%', left: '34%', width: '38%', height: '16%', label: 'Safety Boots Worn', pass: true, icon: '🥾' },
        ],
      },
      {
        id: 'VIO-2026-104',
        violationType: 'Missing Gloves',
        violations: ['Missing Gloves', 'Missing Mask'],
        compliantGear: ['Hard Hat Worn', 'Safety Vest Worn', 'Safety Boots Worn'],
        severity: 'MEDIUM',
        dateTime: '2026-11-23 10:14:22',
        timeAgo: '4 hours ago',
        location: 'Zone D • Foundation Site',
        department: 'Civil Concrete Works',
        camera: 'CAM-04 (Perimeter)',
        image: '/samples/worker_no_gloves.jpg',
        hasImage: true,
        status: 'Reviewed',
        worker: 'Worker #31 (Rebar Handler)',
        confidence: 96.5,
        oshaRule: 'OSHA 1910.138 — Hand Protection Standard',
        description: 'Worker manually lifting and tying sharp ribbed steel rebar without cut-resistant work gloves (severe puncture hazard), unmasked in concrete dust area.',
        boxes: [
          { top: '0%', left: '45%', width: '12%', height: '17%', label: 'Hard Hat Worn', pass: true, icon: '⛑️' },
          { top: '16%', left: '44%', width: '18%', height: '44%', label: 'Safety Vest Worn', pass: true, icon: '🦺' },
          { top: '45%', left: '41%', width: '11%', height: '14%', label: 'Missing Gloves', pass: false, icon: '🧤' },
          { top: '78%', left: '42%', width: '15%', height: '21%', label: 'Safety Boots Worn', pass: true, icon: '🥾' },
        ],
      },
      {
        id: 'VIO-2026-105',
        violationType: 'Missing Safety Vest',
        violations: ['Missing Safety Vest', 'Missing Gloves'],
        compliantGear: ['Hard Hat Worn', 'Safety Boots Worn'],
        severity: 'HIGH',
        dateTime: '2026-11-23 09:05:12',
        timeAgo: '5 hours ago',
        location: 'Zone A • High-Altitude Structural Crane',
        department: 'Structural Engineering',
        camera: 'CAM-01 (4K PTZ)',
        image: '/samples/worker_crane_rigger.jpg',
        hasImage: true,
        status: 'Reviewed',
        worker: 'Worker #14 (Rigger Assistant)',
        confidence: 98.8,
        oshaRule: 'OSHA 1926.95(a) / 1926.251 — Rigging & Visibility',
        description: 'Ironworker guiding suspended steel load wearing dark plaid flannel shirt without high-visibility vest and handling steel crane guide cable with bare hands.',
        boxes: [
          { top: '32%', left: '71%', width: '6%', height: '8%', label: 'Hard Hat Worn', pass: true, icon: '⛑️' },
          { top: '42%', left: '63%', width: '13%', height: '26%', label: 'Missing Safety Vest', pass: false, icon: '🦺' },
          { top: '45%', left: '61%', width: '6%', height: '9%', label: 'Missing Gloves', pass: false, icon: '🧤' },
          { top: '84%', left: '62%', width: '10%', height: '14%', label: 'Safety Boots Worn', pass: true, icon: '🥾' },
        ],
      },
      {
        id: 'VIO-2026-106',
        violationType: 'Critical Multi-PPE Site Breach',
        violations: ['Missing Helmet', 'Missing Safety Vest', 'Missing Boots', 'Missing Gloves'],
        compliantGear: [],
        severity: 'CRITICAL',
        dateTime: '2026-11-23 08:30:19',
        timeAgo: '6 hours ago',
        location: 'Zone A • Heavy Excavator Trench',
        department: 'Excavation & Heavy Earthworks',
        camera: 'CAM-01 (Trench Feed)',
        image: '/samples/worker_all_missing.jpg',
        hasImage: true,
        status: 'Resolved',
        worker: 'Visitor #03 (Unauthorized Person)',
        confidence: 99.5,
        oshaRule: 'OSHA 1926.651 / 1926.28 — Zero PPE Trench Entry Breach',
        description: 'Unauthorized person entered exclusion zone wearing casual civilian hoodie and sneakers with zero PPE: no hard hat, no safety vest, no boots, and no gloves.',
        boxes: [
          { top: '39%', left: '46%', width: '6%', height: '9%', label: 'Missing Helmet', pass: false, icon: '⛑️' },
          { top: '45%', left: '45%', width: '11%', height: '20%', label: 'Missing Safety Vest', pass: false, icon: '🦺' },
          { top: '59%', left: '45%', width: '10%', height: '8%', label: 'Missing Gloves', pass: false, icon: '🧤' },
          { top: '74%', left: '47%', width: '10%', height: '12%', label: 'Missing Boots', pass: false, icon: '🥾' },
        ],
      },
      {
        id: 'VIO-2026-107',
        violationType: 'Missing Gloves',
        violations: ['Missing Gloves', 'Missing Mask'],
        compliantGear: ['Hard Hat Worn', 'Safety Vest Worn', 'Safety Boots Worn'],
        severity: 'MEDIUM',
        dateTime: '2026-11-23 07:45:00',
        timeAgo: '7 hours ago',
        location: 'Zone D • Scaffolding Assembly Line',
        department: 'Civil Concrete Works',
        camera: 'CAM-04 (Perimeter)',
        image: '/samples/worker_orange_helmet_annotated.jpg',
        hasImage: true,
        status: 'Resolved',
        worker: 'Worker #27 (Scaffolder)',
        confidence: 98.2,
        oshaRule: 'OSHA 1926.451 — Scaffolding Safety & Hand Protection',
        description: 'Worker tightening metal scaffolding pipe couplers with bare hands without cut-resistant safety gloves, working without dust mask at exterior facade.',
        boxes: [
          { top: '12%', left: '48%', width: '14%', height: '16%', label: 'Hard Hat Worn', pass: true, icon: '⛑️' },
          { top: '28%', left: '44%', width: '22%', height: '36%', label: 'Safety Vest Worn', pass: true, icon: '🦺' },
          { top: '58%', left: '40%', width: '14%', height: '12%', label: 'Missing Gloves', pass: false, icon: '🧤' },
          { top: '84%', left: '46%', width: '16%', height: '16%', label: 'Safety Boots Worn', pass: true, icon: '🥾' },
        ],
      },
      {
        id: 'VIO-2026-108',
        violationType: 'Missing Face Shield',
        violations: ['Missing Face Shield', 'Missing Mask'],
        compliantGear: ['Hard Hat Worn', 'Safety Vest Worn', 'Gloves Worn', 'Safety Boots Worn'],
        severity: 'MEDIUM',
        dateTime: '2026-11-23 07:10:00',
        timeAgo: '8 hours ago',
        location: 'Zone B • Arc Cutting Station',
        department: 'Welding & Cutting',
        camera: 'CAM-02 (Fixed Dome)',
        image: '/samples/worker_orange_helmet.jpg',
        hasImage: true,
        status: 'Resolved',
        worker: 'Worker #22 (Torch Operator)',
        confidence: 97.8,
        oshaRule: 'OSHA 1910.252 — Welding & Cutting Eye/Face Standards',
        description: 'Torch operator preparing cutting rig with face shield in raised position, exposing eyes and respiratory tract to fumes and metal spatter.',
        boxes: [
          { top: '10%', left: '46%', width: '14%', height: '18%', label: 'Hard Hat Worn', pass: true, icon: '⛑️' },
          { top: '24%', left: '44%', width: '12%', height: '12%', label: 'Missing Face Shield', pass: false, icon: '😷' },
          { top: '34%', left: '40%', width: '22%', height: '36%', label: 'Safety Vest Worn', pass: true, icon: '🦺' },
          { top: '62%', left: '38%', width: '14%', height: '14%', label: 'Gloves Worn', pass: true, icon: '🧤' },
          { top: '85%', left: '42%', width: '16%', height: '15%', label: 'Safety Boots Worn', pass: true, icon: '🥾' },
        ],
      },
    ];
  });

  const [violationStatusFilter, setViolationStatusFilter] = useState('all'); // 'all' | 'Pending' | 'Reviewed' | 'Resolved'
  const [violationTypeFilter, setViolationTypeFilter] = useState('all'); // 'all' | 'helmet' | 'vest' | 'boots' | 'gloves' | 'mask'
  const [violationSearch, setViolationSearch] = useState('');
  const [selectedViolationModal, setSelectedViolationModal] = useState(null);

  // Sync with localStorage
  useEffect(() => {
    try {
      localStorage.setItem('safeguard_dashboard_violation_monitoring_v4', JSON.stringify(violationRecords));
    } catch {}
  }, [violationRecords]);

  // Status Change Handler
  const handleUpdateViolationStatus = (recordId, newStatus) => {
    setViolationRecords((prev) =>
      prev.map((r) => (r.id === recordId ? { ...r, status: newStatus } : r))
    );
    if (selectedViolationModal && selectedViolationModal.id === recordId) {
      setSelectedViolationModal((prev) => ({ ...prev, status: newStatus }));
    }
    setActiveToast({
      title: `Status: ${newStatus}`,
      desc: `Violation ${recordId} marked as ${newStatus}.`,
      time: new Date().toLocaleTimeString(),
    });
    setTimeout(() => setActiveToast(null), 3500);
  };

  // Simulate new detected violation — Guarantees NO duplicate images
  const handleSimulateNewViolation = () => {
    const simulationPool = [
      {
        type: 'Missing Helmet',
        violations: ['Missing Helmet', 'Missing Gloves'],
        compliantGear: ['Safety Vest Worn', 'Safety Boots Worn'],
        loc: 'Zone A • Main Truss Assembly',
        dept: 'Structural Engineering',
        cam: 'CAM-01 (4K PTZ)',
        worker: 'Worker #48 (Rigger)',
        img: '/samples/worker_no_hardhat.jpg',
        sev: 'HIGH',
        osha: 'OSHA 1926.100(a) — Head Protection',
        desc: 'Bare head detected in overhead load zone without hard hat, missing rigging gloves.',
        boxes: [
          { top: '14%', left: '53%', width: '12%', height: '14%', label: 'Missing Hard Hat', pass: false, icon: '⛑️' },
          { top: '24%', left: '51%', width: '19%', height: '36%', label: 'Safety Vest Worn', pass: true, icon: '🦺' },
          { top: '44%', left: '48%', width: '15%', height: '12%', label: 'Missing Gloves', pass: false, icon: '🧤' },
          { top: '82%', left: '51%', width: '14%', height: '16%', label: 'Safety Boots Worn', pass: true, icon: '🥾' },
        ],
      },
      {
        type: 'Missing Safety Vest',
        violations: ['Missing Safety Vest', 'Missing Face Shield / Mask'],
        compliantGear: ['Hard Hat Worn', 'Welding Gloves Worn', 'Safety Boots Worn'],
        loc: 'Zone B • Ground Fabrication Floor',
        dept: 'Welding & Cutting',
        cam: 'CAM-02 (Fixed Dome)',
        worker: 'Worker #24 (TIG Welder)',
        img: '/samples/worker_no_vest.jpg',
        sev: 'HIGH',
        osha: 'OSHA 1926.95(a) — High-Visibility Apparel Required',
        desc: 'Worker detected in high-traffic equipment corridor without reflective safety vest and missing spark shield.',
        boxes: [
          { top: '13%', left: '53%', width: '11%', height: '20%', label: 'Hard Hat Worn', pass: true, icon: '⛑️' },
          { top: '22%', left: '52%', width: '10%', height: '10%', label: 'Missing Face Shield', pass: false, icon: '😷' },
          { top: '28%', left: '37%', width: '23%', height: '36%', label: 'Missing Safety Vest', pass: false, icon: '🦺' },
          { top: '53%', left: '42%', width: '16%', height: '18%', label: 'Gloves Worn', pass: true, icon: '🧤' },
          { top: '84%', left: '34%', width: '38%', height: '16%', label: 'Safety Boots Worn', pass: true, icon: '🥾' },
        ],
      },
      {
        type: 'Missing Safety Boots',
        violations: ['Missing Safety Boots', 'Missing Gloves', 'Missing Mask'],
        compliantGear: ['Hard Hat Worn', 'Safety Vest Worn'],
        loc: 'Zone C • Warehouse & Loading Bay',
        dept: 'Logistics & Material Handling',
        cam: 'CAM-03 (Loading Dock)',
        worker: 'Worker #15 (Material Handler)',
        img: '/samples/worker_no_boots.jpg',
        sev: 'HIGH',
        osha: 'OSHA 1910.136(a) / 1910.138 — Footwear & Hand Protection Mandate',
        desc: 'Worker entered pallet staging area with soft canvas shoes (missing boots), bare hands (missing gloves), and missing mask.',
        boxes: [
          { top: '14%', left: '50%', width: '7%', height: '13%', label: 'Hard Hat Worn', pass: true, icon: '⛑️' },
          { top: '27%', left: '50%', width: '12%', height: '30%', label: 'Safety Vest Worn', pass: true, icon: '🦺' },
          { top: '20%', left: '49%', width: '9%', height: '8%', label: 'Missing Mask', pass: false, icon: '😷' },
          { top: '42%', left: '46%', width: '10%', height: '12%', label: 'Missing Gloves', pass: false, icon: '🧤' },
          { top: '77%', left: '49%', width: '11%', height: '14%', label: 'Missing Boots', pass: false, icon: '🥾' },
        ],
      },
      {
        type: 'Missing Gloves',
        violations: ['Missing Gloves', 'Missing Mask'],
        compliantGear: ['Hard Hat Worn', 'Safety Vest Worn', 'Safety Boots Worn'],
        loc: 'Zone D • Foundation Site',
        dept: 'Civil Concrete Works',
        cam: 'CAM-04 (Perimeter)',
        worker: 'Worker #33 (Steel Tier)',
        img: '/samples/worker_no_gloves.jpg',
        sev: 'MEDIUM',
        osha: 'OSHA 1910.138 — Hand Protection Standard',
        desc: 'Worker tying reinforcement steel with bare hands, no cut-resistant gloves or dust mask.',
        boxes: [
          { top: '0%', left: '45%', width: '12%', height: '17%', label: 'Hard Hat Worn', pass: true, icon: '⛑️' },
          { top: '16%', left: '44%', width: '18%', height: '44%', label: 'Safety Vest Worn', pass: true, icon: '🦺' },
          { top: '45%', left: '41%', width: '11%', height: '14%', label: 'Missing Gloves', pass: false, icon: '🧤' },
          { top: '78%', left: '42%', width: '15%', height: '21%', label: 'Safety Boots Worn', pass: true, icon: '🥾' },
        ],
      },
      {
        type: 'Missing Safety Vest',
        violations: ['Missing Safety Vest', 'Missing Gloves'],
        compliantGear: ['Hard Hat Worn', 'Safety Boots Worn'],
        loc: 'Zone A • High-Altitude Structural Crane',
        dept: 'Structural Engineering',
        cam: 'CAM-01 (4K PTZ)',
        worker: 'Worker #18 (Signalman)',
        img: '/samples/worker_crane_rigger.jpg',
        sev: 'HIGH',
        osha: 'OSHA 1926.95(a) — Rigging Visibility',
        desc: 'Dark flannel shirt without high-visibility markings in crane slewing radius, bare hands on cable.',
        boxes: [
          { top: '32%', left: '71%', width: '6%', height: '8%', label: 'Hard Hat Worn', pass: true, icon: '⛑️' },
          { top: '42%', left: '63%', width: '13%', height: '26%', label: 'Missing Safety Vest', pass: false, icon: '🦺' },
          { top: '45%', left: '61%', width: '6%', height: '9%', label: 'Missing Gloves', pass: false, icon: '🧤' },
          { top: '84%', left: '62%', width: '10%', height: '14%', label: 'Safety Boots Worn', pass: true, icon: '🥾' },
        ],
      },
      {
        type: 'Critical Multi-PPE Site Breach',
        violations: ['Missing Helmet', 'Missing Safety Vest', 'Missing Boots', 'Missing Gloves'],
        compliantGear: [],
        loc: 'Zone A • Heavy Excavator Trench',
        dept: 'Excavation & Earthworks',
        cam: 'CAM-01 (Trench Feed)',
        worker: 'Visitor #07 (Uncertified Staff)',
        img: '/samples/worker_all_missing.jpg',
        sev: 'CRITICAL',
        osha: 'OSHA 1926.651 — Zero PPE Exclusion Zone Entry',
        desc: 'Unprotected person entered machinery swing zone in hoodie and sneakers with zero PPE.',
        boxes: [
          { top: '39%', left: '46%', width: '6%', height: '9%', label: 'Missing Helmet', pass: false, icon: '⛑️' },
          { top: '45%', left: '45%', width: '11%', height: '20%', label: 'Missing Safety Vest', pass: false, icon: '🦺' },
          { top: '59%', left: '45%', width: '10%', height: '8%', label: 'Missing Gloves', pass: false, icon: '🧤' },
          { top: '74%', left: '47%', width: '10%', height: '12%', label: 'Missing Boots', pass: false, icon: '🥾' },
        ],
      },
      {
        type: 'Missing Gloves',
        violations: ['Missing Gloves', 'Missing Mask'],
        compliantGear: ['Hard Hat Worn', 'Safety Vest Worn', 'Safety Boots Worn'],
        loc: 'Zone D • Scaffolding Assembly Line',
        dept: 'Civil Concrete Works',
        cam: 'CAM-04 (Perimeter)',
        worker: 'Worker #29 (Scaffold Builder)',
        img: '/samples/worker_orange_helmet_annotated.jpg',
        sev: 'MEDIUM',
        osha: 'OSHA 1926.451 — Scaffolding Hand Protection',
        desc: 'Bare hands handling heavy steel scaffold couplers without impact-rated gloves.',
        boxes: [
          { top: '12%', left: '48%', width: '14%', height: '16%', label: 'Hard Hat Worn', pass: true, icon: '⛑️' },
          { top: '28%', left: '44%', width: '22%', height: '36%', label: 'Safety Vest Worn', pass: true, icon: '🦺' },
          { top: '58%', left: '40%', width: '14%', height: '12%', label: 'Missing Gloves', pass: false, icon: '🧤' },
          { top: '84%', left: '46%', width: '16%', height: '16%', label: 'Safety Boots Worn', pass: true, icon: '🥾' },
        ],
      },
      {
        type: 'Missing Face Shield',
        violations: ['Missing Face Shield', 'Missing Mask'],
        compliantGear: ['Hard Hat Worn', 'Safety Vest Worn', 'Gloves Worn', 'Safety Boots Worn'],
        loc: 'Zone B • Arc Cutting Station',
        dept: 'Welding & Cutting',
        cam: 'CAM-02 (Fixed Dome)',
        worker: 'Worker #25 (Torch Specialist)',
        img: '/samples/worker_orange_helmet.jpg',
        sev: 'MEDIUM',
        osha: 'OSHA 1910.252 — Face Protection Standard',
        desc: 'Face shield lifted during preheating torch prep near active cutting spatter.',
        boxes: [
          { top: '10%', left: '46%', width: '14%', height: '18%', label: 'Hard Hat Worn', pass: true, icon: '⛑️' },
          { top: '24%', left: '44%', width: '12%', height: '12%', label: 'Missing Face Shield', pass: false, icon: '😷' },
          { top: '34%', left: '40%', width: '22%', height: '36%', label: 'Safety Vest Worn', pass: true, icon: '🦺' },
          { top: '62%', left: '38%', width: '14%', height: '14%', label: 'Gloves Worn', pass: true, icon: '🧤' },
          { top: '85%', left: '42%', width: '16%', height: '15%', label: 'Safety Boots Worn', pass: true, icon: '🥾' },
        ],
      },
      {
        type: 'Missing Face Mask',
        violations: ['Missing Face Mask'],
        compliantGear: ['Hard Hat Worn', 'Safety Vest Worn', 'Gloves Worn', 'Safety Boots Worn'],
        loc: 'Zone C • Cement Mixing Staging',
        dept: 'Material Processing',
        cam: 'CAM-03 (Loading Dock)',
        worker: 'Worker #12 (Batching Plant Tech)',
        img: '/samples/worker_orange_helmet_v2.jpg',
        sev: 'MEDIUM',
        osha: 'OSHA 1926.1153 — Silica Dust Respiratory Protection',
        desc: 'Operating cement batch hopper without certified N95 particulate respirator.',
        boxes: [
          { top: '12%', left: '47%', width: '14%', height: '18%', label: 'Hard Hat Worn', pass: true, icon: '⛑️' },
          { top: '26%', left: '45%', width: '11%', height: '12%', label: 'Missing Face Mask', pass: false, icon: '😷' },
          { top: '36%', left: '42%', width: '22%', height: '34%', label: 'Safety Vest Worn', pass: true, icon: '🦺' },
          { top: '64%', left: '39%', width: '14%', height: '14%', label: 'Gloves Worn', pass: true, icon: '🧤' },
          { top: '85%', left: '43%', width: '16%', height: '15%', label: 'Safety Boots Worn', pass: true, icon: '🥾' },
        ],
      },
      {
        type: 'Rebar Tying Hand Hazard',
        violations: ['Missing Gloves', 'Missing Face Mask'],
        compliantGear: ['Hard Hat Worn', 'Safety Vest Worn', 'Safety Boots Worn'],
        loc: 'Zone D • Rebar Mesh Cage Sub-Level',
        dept: 'Civil Structural',
        cam: 'CAM-04 (Perimeter)',
        worker: 'Worker #51 (Ironworker)',
        img: '/samples/construction_workers_rebar.jpg',
        sev: 'MEDIUM',
        osha: 'OSHA 1926.250 — Rebar Handling & Protective Wear',
        desc: 'Crew team handling ribbed steel ties without cut-resistant safety gloves.',
        boxes: [
          { top: '15%', left: '40%', width: '15%', height: '18%', label: 'Hard Hat Worn', pass: true, icon: '⛑️' },
          { top: '30%', left: '38%', width: '22%', height: '34%', label: 'Safety Vest Worn', pass: true, icon: '🦺' },
          { top: '56%', left: '35%', width: '16%', height: '15%', label: 'Missing Gloves', pass: false, icon: '🧤' },
          { top: '82%', left: '39%', width: '18%', height: '16%', label: 'Safety Boots Worn', pass: true, icon: '🥾' },
        ],
      },
    ];

    // Filter to ONLY templates whose image is NOT currently in violationRecords
    const currentImages = new Set(violationRecords.map((r) => r.image));
    const available = simulationPool.filter((t) => !currentImages.has(t.img));

    if (available.length === 0) {
      setActiveToast({
        title: 'All Camera Feeds Active',
        desc: 'All monitored jobsite cameras are already displaying unique, non-repeating violation snapshots.',
        time: new Date().toLocaleTimeString(),
      });
      setTimeout(() => setActiveToast(null), 4000);
      return;
    }

    const pick = available[Math.floor(Math.random() * available.length)];
    const newId = `VIO-2026-${Math.floor(200 + Math.random() * 790)}`;
    const newRec = {
      id: newId,
      violationType: pick.type,
      violations: pick.violations,
      compliantGear: pick.compliantGear,
      severity: pick.sev,
      dateTime: new Date().toLocaleString(),
      timeAgo: 'Just now',
      location: pick.loc,
      department: pick.dept,
      camera: pick.cam,
      image: pick.img,
      hasImage: true,
      status: 'Pending',
      worker: pick.worker,
      confidence: Math.round(96 + Math.random() * 3.5),
      oshaRule: pick.osha,
      description: pick.desc,
      boxes: pick.boxes,
    };

    setViolationRecords((prev) => [newRec, ...prev]);
    setActiveToast({
      title: '🚨 New Unique Violation Flagged',
      desc: `${pick.violations.join(', ')} detected at ${pick.loc}!`,
      time: new Date().toLocaleTimeString(),
    });
    setTimeout(() => setActiveToast(null), 4000);
  };

  // Filtered Violations with strict duplicate image removal
  const seenViolationCardImages = new Set();
  const filteredViolationRecords = violationRecords.filter((v) => {
    // Drop any violation record that repeats an image
    const imgKey = (v.image || '').split('?')[0].toLowerCase();
    if (imgKey && seenViolationCardImages.has(imgKey)) {
      return false; // Remove repeated image card
    }
    if (imgKey) seenViolationCardImages.add(imgKey);

    if (violationStatusFilter !== 'all' && v.status.toLowerCase() !== violationStatusFilter.toLowerCase()) {
      return false;
    }
    if (violationTypeFilter !== 'all') {
      const q = violationTypeFilter.toLowerCase();
      const matchType = (v.violationType || '').toLowerCase().includes(q);
      const matchViolations = (v.violations || []).some((item) => item.toLowerCase().includes(q));
      if (!matchType && !matchViolations) return false;
    }
    if (violationSearch.trim()) {
      const q = violationSearch.toLowerCase();
      const match =
        v.id.toLowerCase().includes(q) ||
        v.violationType.toLowerCase().includes(q) ||
        (v.violations || []).some((item) => item.toLowerCase().includes(q)) ||
        v.location.toLowerCase().includes(q) ||
        v.department.toLowerCase().includes(q) ||
        v.worker.toLowerCase().includes(q);
      if (!match) return false;
    }
    return true;
  });

  const violationStats = {
    total: violationRecords.length,
    pending: violationRecords.filter((v) => v.status === 'Pending').length,
    reviewed: violationRecords.filter((v) => v.status === 'Reviewed').length,
    resolved: violationRecords.filter((v) => v.status === 'Resolved').length,
  };

  // ── Violation Monitoring Graphs Data (Dynamic) ─────────────────────────────
  const violationAnalyticsData = useMemo(() => {
    // 1. Violation Type Distribution across all detected items
    const typeCounts = {
      'Missing Helmet': 0,
      'Missing Safety Vest': 0,
      'Missing Safety Boots': 0,
      'Missing Gloves': 0,
      'Missing Mask': 0,
    };

    violationRecords.forEach((r) => {
      const items = r.violations && r.violations.length > 0 ? r.violations : [r.violationType];
      items.forEach((item) => {
        const vt = (item || '').toLowerCase();
        if (vt.includes('helmet') || vt.includes('head')) typeCounts['Missing Helmet']++;
        else if (vt.includes('vest')) typeCounts['Missing Safety Vest']++;
        else if (vt.includes('boot') || vt.includes('foot')) typeCounts['Missing Safety Boots']++;
        else if (vt.includes('glove') || vt.includes('hand')) typeCounts['Missing Gloves']++;
        else if (vt.includes('mask') || vt.includes('face') || vt.includes('shield')) typeCounts['Missing Mask']++;
      });
    });

    const typeChartData = [
      { name: 'Missing Helmet', shortName: 'Helmet', count: typeCounts['Missing Helmet'], color: '#ef4444' },
      { name: 'Missing Safety Vest', shortName: 'Vest', count: typeCounts['Missing Safety Vest'], color: '#f97316' },
      { name: 'Missing Safety Boots', shortName: 'Boots', count: typeCounts['Missing Safety Boots'], color: '#8b5cf6' },
      { name: 'Missing Gloves', shortName: 'Gloves', count: typeCounts['Missing Gloves'], color: '#06b6d4' },
      { name: 'Missing Mask / Shield', shortName: 'Mask/Shield', count: typeCounts['Missing Mask'], color: '#ec4899' },
    ];

    // 2. Zone Risk Concentration
    const zoneCounts = { 'Zone A': 0, 'Zone B': 0, 'Zone C': 0, 'Zone D': 0 };
    violationRecords.forEach((r) => {
      const loc = r.location || '';
      if (loc.includes('Zone A')) zoneCounts['Zone A']++;
      else if (loc.includes('Zone B')) zoneCounts['Zone B']++;
      else if (loc.includes('Zone C')) zoneCounts['Zone C']++;
      else if (loc.includes('Zone D')) zoneCounts['Zone D']++;
      else zoneCounts['Zone A']++;
    });

    const totalZoned = Object.values(zoneCounts).reduce((a, b) => a + b, 0) || 1;
    const zoneChartData = [
      { name: 'Zone A (Truss & Crane)', shortName: 'Zone A', count: zoneCounts['Zone A'], value: Math.round((zoneCounts['Zone A'] / totalZoned) * 100), color: '#ef4444' },
      { name: 'Zone B (Fab Floor)', shortName: 'Zone B', count: zoneCounts['Zone B'], value: Math.round((zoneCounts['Zone B'] / totalZoned) * 100), color: '#f59e0b' },
      { name: 'Zone C (Logistics)', shortName: 'Zone C', count: zoneCounts['Zone C'], value: Math.round((zoneCounts['Zone C'] / totalZoned) * 100), color: '#3b82f6' },
      { name: 'Zone D (Foundations)', shortName: 'Zone D', count: zoneCounts['Zone D'], value: Math.round((zoneCounts['Zone D'] / totalZoned) * 100), color: '#10b981' },
    ];

    // 3. Incident Lifecycle Timeline Trend
    const timelineData = [
      { time: '08:00', detected: Math.max(1, Math.round(violationStats.total * 0.25)), resolved: 1, pending: 0 },
      { time: '10:00', detected: Math.max(2, Math.round(violationStats.total * 0.5)), resolved: Math.max(1, Math.round(violationStats.resolved * 0.4)), pending: 1 },
      { time: '12:00', detected: Math.max(2, Math.round(violationStats.total * 0.75)), resolved: Math.max(1, Math.round(violationStats.resolved * 0.7)), pending: Math.max(1, Math.round(violationStats.pending * 0.6)) },
      { time: '14:00', detected: violationStats.total, resolved: violationStats.resolved, pending: violationStats.pending },
      { time: '16:00', detected: Math.max(1, violationStats.total), resolved: violationStats.resolved, pending: violationStats.pending },
      { time: 'Now', detected: violationStats.total, resolved: violationStats.resolved, pending: violationStats.pending },
    ];

    return {
      typeChartData,
      zoneChartData,
      timelineData,
    };
  }, [violationRecords, violationStats]);

  // Helper for Violation Type Icon
  const getViolationTypeIcon = (type) => {
    const t = type.toLowerCase();
    if (t.includes('helmet') || t.includes('head')) return '⛑️';
    if (t.includes('vest')) return '🦺';
    if (t.includes('boot') || t.includes('foot')) return '🥾';
    if (t.includes('glove') || t.includes('hand')) return '🧤';
    if (t.includes('mask') || t.includes('face')) return '😷';
    return '🚨';
  };

  // Real-time ticking operational clock
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Formatted date strings
  const formattedDate = currentTime.toLocaleDateString(undefined, {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const formattedDateFull = currentTime.toLocaleDateString(undefined, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  // Featured Slides for the Interactive Carousel Banner (Distinct vibrant color schemes)
  const SLIDES = [
    {
      id: 1,
      pillLabel: 'Vision AI',
      badge: 'Neural Vision AI v2.4',
      badgeColor: '#059669',
      badgeBg: '#ecfdf5',
      badgeBorder: '#a7f3d0',
      title: 'Real-Time PPE Workplace Protection',
      description: 'Continuous YOLOv8 deep-learning visual inference detecting hard hats, high-vis vests, face masks, gloves, and safety boots across all jobsite zones.',
      ctaText: 'Launch Image Detection',
      target: 'image_detect',
      icon: '📷',
      gradient: 'linear-gradient(135deg, #059669 0%, #0d9488 45%, #0284c7 100%)',
      glowColor: 'rgba(5, 150, 105, 0.4)',
      btnTextColor: '#065f46',
      statLabel: 'AI Model Accuracy',
      statValue: '99.2%',
    },
    {
      id: 2,
      pillLabel: 'Hazard Breach',
      badge: 'Active Hazard Alert',
      badgeColor: '#dc2626',
      badgeBg: '#fef2f2',
      badgeBorder: '#fecaca',
      title: 'Zero-Tolerance Violation Surveillance',
      description: 'Instant multi-zone boundary detection, perimeter breach tracking, automatic hazard classification, and real-time supervisor escalation.',
      ctaText: 'View Violation Matrix',
      target: 'events',
      icon: '🚨',
      gradient: 'linear-gradient(135deg, #dc2626 0%, #ea580c 45%, #d97706 100%)',
      glowColor: 'rgba(220, 38, 38, 0.4)',
      btnTextColor: '#991b1b',
      statLabel: 'Breach Response',
      statValue: '< 120 ms',
    },
    {
      id: 3,
      pillLabel: 'Video Matrix',
      badge: 'Surveillance Matrix',
      badgeColor: '#4f46e5',
      badgeBg: '#eef2ff',
      badgeBorder: '#c7d2fe',
      title: 'Multi-Camera 30 FPS Live Video Surveillance',
      description: 'High-throughput RTSP and simulated CCTV camera feeds with automated real-time boundary polygon tracking and instant hazard alerting.',
      ctaText: 'Open Video Detection',
      target: 'video_detect',
      icon: '🎥',
      gradient: 'linear-gradient(135deg, #2563eb 0%, #4f46e5 45%, #7c3aed 100%)',
      glowColor: 'rgba(79, 70, 229, 0.4)',
      btnTextColor: '#3730a3',
      statLabel: 'Stream Latency',
      statValue: '18 ms',
    },
    {
      id: 4,
      pillLabel: 'Doc Vault',
      badge: 'ISO 45001 Vault',
      badgeColor: '#db2777',
      badgeBg: '#fdf2f8',
      badgeBorder: '#fbcfe8',
      title: 'Enterprise Document Upload & Compliance OCR',
      description: 'Automated 50MB whitelist validation, SHA-256 cryptographic verification, digital text extraction, OCR fallback, and grounded Q&A citations.',
      ctaText: 'Ingest Documents',
      target: 'documents',
      icon: '📁',
      gradient: 'linear-gradient(135deg, #be185d 0%, #c026d3 45%, #7c3aed 100%)',
      glowColor: 'rgba(192, 38, 211, 0.4)',
      btnTextColor: '#831843',
      statLabel: 'Verified Hash',
      statValue: 'SHA-256',
    },
    {
      id: 5,
      pillLabel: 'Audit Reports',
      badge: 'OSHA Audit Ready',
      badgeColor: '#0891b2',
      badgeBg: '#ecfeff',
      badgeBorder: '#a5f3fc',
      title: 'OSHA & ISO 45001 Regulatory Safety Audits',
      description: 'Export automated safety audit reports, ISO 45001 compliance logs, supervisor sign-offs, and printable PDF violation evidence packages.',
      ctaText: 'Generate Audit Reports',
      target: 'reports',
      icon: '📑',
      gradient: 'linear-gradient(135deg, #0284c7 0%, #0891b2 45%, #0f766e 100%)',
      glowColor: 'rgba(2, 132, 199, 0.4)',
      btnTextColor: '#0e7490',
      statLabel: 'Audit Readiness',
      statValue: '98.8%',
    },
    {
      id: 6,
      pillLabel: 'AI Assistant',
      badge: 'Safety Knowledge Graph',
      badgeColor: '#d97706',
      badgeBg: '#fffbeb',
      badgeBorder: '#fde68a',
      title: 'Conversational AI Safety Document Assistant',
      description: 'Instant natural-language answers across OSHA standards, MSDS chemical datasheets, safety guidelines, and emergency incident protocols.',
      ctaText: 'Launch AI Assistant',
      target: 'doc_assistant',
      icon: '💬',
      gradient: 'linear-gradient(135deg, #d97706 0%, #f59e0b 45%, #b45309 100%)',
      glowColor: 'rgba(217, 119, 6, 0.4)',
      btnTextColor: '#92400e',
      statLabel: 'Citation Grounding',
      statValue: '100% Truth',
    },
  ];

  // Auto-advance carousel slides
  useEffect(() => {
    if (!isAutoSlide) return;
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % SLIDES.length);
    }, 5500);
    return () => clearInterval(interval);
  }, [isAutoSlide, SLIDES.length]);

  const activeSlide = SLIDES[currentSlide];

  // ── Dynamic Filter-Driven Datasets (Reactive to selectedZone & timeWindow) ──
  const dynamicGraphData = useMemo(() => {
    // Zone Multipliers & Baseline Telemetry
    const zoneFactors = {
      all: {
        id: 'all',
        name: 'All Site Zones',
        shortName: 'All Zones',
        workerTotal: 42,
        complianceBias: 0,
        scanFactor: 1.0,
        riskScore: 98.4,
        peakTime: '14:00',
        peakScan: 142,
        color: '#059669',
      },
      'zone-a': {
        id: 'zone-a',
        name: 'Zone A • Main Truss & Overhead Crane',
        shortName: 'Zone A',
        workerTotal: 16,
        complianceBias: 0.8,
        scanFactor: 0.45,
        riskScore: 99.1,
        peakTime: '10:00',
        peakScan: 72,
        color: '#10b981',
      },
      'zone-b': {
        id: 'zone-b',
        name: 'Zone B • Ground Fabrication & Welding',
        shortName: 'Zone B',
        workerTotal: 11,
        complianceBias: -1.4,
        scanFactor: 0.28,
        riskScore: 95.8,
        peakTime: '13:00',
        peakScan: 54,
        color: '#06b6d4',
      },
      'zone-c': {
        id: 'zone-c',
        name: 'Zone C • Excavation Pit & Logistics',
        shortName: 'Zone C',
        workerTotal: 9,
        complianceBias: -0.6,
        scanFactor: 0.22,
        riskScore: 96.5,
        peakTime: '11:00',
        peakScan: 42,
        color: '#f59e0b',
      },
      'zone-d': {
        id: 'zone-d',
        name: 'Zone D • Loading Bay & Perimeter Gate',
        shortName: 'Zone D',
        workerTotal: 6,
        complianceBias: 0.9,
        scanFactor: 0.15,
        riskScore: 99.4,
        peakTime: '15:00',
        peakScan: 31,
        color: '#ec4899',
      },
    };

    const currentZone = zoneFactors[selectedZone] || zoneFactors.all;

    // 1. Dynamic Area Compliance Velocity Curve Data
    let complianceTrend = [];
    if (timeWindow === '24h') {
      complianceTrend = [
        { day: '00:00', compliance: +(96.0 + currentZone.complianceBias).toFixed(1), scans: Math.round(22 * currentZone.scanFactor), benchmark: 95.0 },
        { day: '04:00', compliance: +(96.8 + currentZone.complianceBias).toFixed(1), scans: Math.round(30 * currentZone.scanFactor), benchmark: 95.0 },
        { day: '08:00', compliance: +(97.4 + currentZone.complianceBias).toFixed(1), scans: Math.round(68 * currentZone.scanFactor), benchmark: 95.0 },
        { day: '12:00', compliance: +(98.6 + currentZone.complianceBias).toFixed(1), scans: Math.round(110 * currentZone.scanFactor), benchmark: 95.0 },
        { day: '16:00', compliance: +(99.2 + currentZone.complianceBias).toFixed(1), scans: Math.round(currentZone.peakScan), benchmark: 95.0 },
        { day: '20:00', compliance: +(98.5 + currentZone.complianceBias).toFixed(1), scans: Math.round(84 * currentZone.scanFactor), benchmark: 95.0 },
        { day: 'Now', compliance: +(99.3 + currentZone.complianceBias).toFixed(1), scans: Math.round(52 * currentZone.scanFactor), benchmark: 95.0 },
      ];
    } else if (timeWindow === '30d') {
      complianceTrend = [
        { day: 'Wk 1', compliance: +(94.5 + currentZone.complianceBias).toFixed(1), scans: Math.round(980 * currentZone.scanFactor), benchmark: 95.0 },
        { day: 'Wk 2', compliance: +(95.6 + currentZone.complianceBias).toFixed(1), scans: Math.round(1120 * currentZone.scanFactor), benchmark: 95.0 },
        { day: 'Wk 3', compliance: +(97.2 + currentZone.complianceBias).toFixed(1), scans: Math.round(1240 * currentZone.scanFactor), benchmark: 95.0 },
        { day: 'Wk 4', compliance: +(98.4 + currentZone.complianceBias).toFixed(1), scans: Math.round(1380 * currentZone.scanFactor), benchmark: 95.0 },
        { day: 'Current', compliance: +(99.1 + currentZone.complianceBias).toFixed(1), scans: Math.round(1450 * currentZone.scanFactor), benchmark: 95.0 },
      ];
    } else {
      // 7-Day Trend
      complianceTrend = [
        { day: 'Mon', compliance: +(94.2 + currentZone.complianceBias).toFixed(1), scans: Math.round(140 * currentZone.scanFactor), benchmark: 95.0 },
        { day: 'Tue', compliance: +(95.8 + currentZone.complianceBias).toFixed(1), scans: Math.round(165 * currentZone.scanFactor), benchmark: 95.0 },
        { day: 'Wed', compliance: +(96.5 + currentZone.complianceBias).toFixed(1), scans: Math.round(188 * currentZone.scanFactor), benchmark: 95.0 },
        { day: 'Thu', compliance: +(97.4 + currentZone.complianceBias).toFixed(1), scans: Math.round(212 * currentZone.scanFactor), benchmark: 95.0 },
        { day: 'Fri', compliance: +(98.4 + currentZone.complianceBias).toFixed(1), scans: Math.round(245 * currentZone.scanFactor), benchmark: 95.0 },
        { day: 'Sat', compliance: +(99.1 + currentZone.complianceBias).toFixed(1), scans: Math.round(195 * currentZone.scanFactor), benchmark: 95.0 },
        { day: 'Sun', compliance: +(98.8 + currentZone.complianceBias).toFixed(1), scans: Math.round(160 * currentZone.scanFactor), benchmark: 95.0 },
      ];
    }

    // 2. Dynamic 5-Point PPE Gear Adherence Data
    const basePpe = [
      { name: 'Hard Hat', baseComp: 99.4, countFactor: 418, standard: 'ANSI Z89.1', color: '#f59e0b', gradient: '#fbbf24' },
      { name: 'Safety Vest', baseComp: 98.6, countFactor: 414, standard: 'Class 2/3', color: '#10b981', gradient: '#34d399' },
      { name: 'Steel-Toe Boots', baseComp: 97.9, countFactor: 411, standard: 'ASTM F2413', color: '#3b82f6', gradient: '#60a5fa' },
      { name: 'Work Gloves', baseComp: 95.8, countFactor: 402, standard: 'EN 388', color: '#8b5cf6', gradient: '#c084fc' },
      { name: 'Dust Mask', baseComp: 94.3, countFactor: 396, standard: 'NIOSH N95', color: '#f43f5e', gradient: '#fb7185' },
    ];

    const ppeCategoryData = basePpe.map((item) => {
      let adj = currentZone.complianceBias;
      if (selectedZone === 'zone-b' && item.name === 'Safety Vest') adj -= 2.2;
      if (selectedZone === 'zone-c' && item.name === 'Steel-Toe Boots') adj -= 2.0;
      if (selectedZone === 'zone-a' && item.name === 'Hard Hat') adj += 0.5;
      const comp = Math.min(100, Math.max(88, +(item.baseComp + adj).toFixed(1)));
      const count = Math.round(
        item.countFactor * (timeWindow === '24h' ? 0.22 : timeWindow === '30d' ? 3.6 : 1.0) * currentZone.scanFactor
      );
      return {
        ...item,
        compliance: comp,
        count: count,
      };
    });

    // 3. Dynamic Zone Donut Distribution
    let zoneDistributionData = [];
    if (selectedZone === 'all') {
      zoneDistributionData = [
        { name: 'Zone A (Main Truss & Crane)', value: 38, workers: 16, color: '#10b981' },
        { name: 'Zone B (Ground Fabrication)', value: 27, workers: 11, color: '#06b6d4' },
        { name: 'Zone C (Excavation Pit)', value: 21, workers: 9, color: '#f59e0b' },
        { name: 'Zone D (Loading Bay)', value: 14, workers: 6, color: '#ec4899' },
      ];
    } else if (selectedZone === 'zone-a') {
      zoneDistributionData = [
        { name: 'Zone A • Crane Rigging Deck', value: 58, workers: 9, color: '#10b981' },
        { name: 'Zone A • Truss Scaffold Deck', value: 42, workers: 7, color: '#059669' },
      ];
    } else if (selectedZone === 'zone-b') {
      zoneDistributionData = [
        { name: 'Zone B • Welding Arc Bay', value: 64, workers: 7, color: '#06b6d4' },
        { name: 'Zone B • Structural Cutting Line', value: 36, workers: 4, color: '#0891b2' },
      ];
    } else if (selectedZone === 'zone-c') {
      zoneDistributionData = [
        { name: 'Zone C • Excavator Radius', value: 55, workers: 5, color: '#f59e0b' },
        { name: 'Zone C • Trench Shoring Bay', value: 45, workers: 4, color: '#d97706' },
      ];
    } else {
      zoneDistributionData = [
        { name: 'Zone D • Forklift Transit Corridor', value: 67, workers: 4, color: '#ec4899' },
        { name: 'Zone D • Pallet Loading Dock', value: 33, workers: 2, color: '#db2777' },
      ];
    }

    // 4. Dynamic Hourly / Interval Activity Chart Data
    let hourlyActivityData = [];
    if (timeWindow === '24h') {
      hourlyActivityData = [
        { time: '02:00', scans: Math.round(18 * currentZone.scanFactor), workers: Math.round(currentZone.workerTotal * 0.25) },
        { time: '06:00', scans: Math.round(36 * currentZone.scanFactor), workers: Math.round(currentZone.workerTotal * 0.5) },
        { time: '10:00', scans: Math.round(78 * currentZone.scanFactor), workers: currentZone.workerTotal },
        { time: '14:00', scans: Math.round(currentZone.peakScan), workers: currentZone.workerTotal },
        { time: '18:00', scans: Math.round(82 * currentZone.scanFactor), workers: Math.round(currentZone.workerTotal * 0.8) },
        { time: '22:00', scans: Math.round(34 * currentZone.scanFactor), workers: Math.round(currentZone.workerTotal * 0.3) },
      ];
    } else if (timeWindow === '30d') {
      hourlyActivityData = [
        { time: 'Week 1', scans: Math.round(980 * currentZone.scanFactor), workers: currentZone.workerTotal },
        { time: 'Week 2', scans: Math.round(1120 * currentZone.scanFactor), workers: currentZone.workerTotal },
        { time: 'Week 3', scans: Math.round(1240 * currentZone.scanFactor), workers: currentZone.workerTotal },
        { time: 'Week 4', scans: Math.round(1450 * currentZone.scanFactor), workers: currentZone.workerTotal },
      ];
    } else {
      hourlyActivityData = [
        { time: 'Mon', scans: Math.round(64 * currentZone.scanFactor), workers: currentZone.workerTotal },
        { time: 'Tue', scans: Math.round(98 * currentZone.scanFactor), workers: currentZone.workerTotal },
        { time: 'Wed', scans: Math.round(112 * currentZone.scanFactor), workers: currentZone.workerTotal },
        { time: 'Thu', scans: Math.round(128 * currentZone.scanFactor), workers: currentZone.workerTotal },
        { time: 'Fri', scans: Math.round(currentZone.peakScan), workers: currentZone.workerTotal },
        { time: 'Sat', scans: Math.round(82 * currentZone.scanFactor), workers: Math.round(currentZone.workerTotal * 0.7) },
        { time: 'Sun', scans: Math.round(54 * currentZone.scanFactor), workers: Math.round(currentZone.workerTotal * 0.5) },
      ];
    }

    const maxComp = Math.max(...complianceTrend.map((c) => c.compliance));
    const totalScansInTrend = complianceTrend.reduce((sum, c) => sum + c.scans, 0);
    const avgDailyScans = Math.round(totalScansInTrend / complianceTrend.length);

    return {
      currentZone,
      complianceTrend,
      ppeCategoryData,
      zoneDistributionData,
      hourlyActivityData,
      maxComp,
      avgDailyScans,
    };
  }, [selectedZone, timeWindow]);

  // Backward-compatible references for graph bindings
  const COMPLIANCE_TREND_DATA = dynamicGraphData.complianceTrend;
  const PPE_CATEGORY_DATA = dynamicGraphData.ppeCategoryData;
  const ZONE_DISTRIBUTION_DATA = dynamicGraphData.zoneDistributionData;
  const HOURLY_ACTIVITY_DATA = dynamicGraphData.hourlyActivityData;

  // Trigger test simulation event
  const triggerSimulation = () => {
    setLiveInspectionsCount((prev) => prev + 1);
    setActiveToast({
      title: 'Neural Inspection Verified',
      desc: 'Zone A (Worker #47): 100% Compliant (Hard Hat, Vest, Steel-toe Boots detected).',
      time: new Date().toLocaleTimeString(),
    });
    setTimeout(() => setActiveToast(null), 4000);
  };

  return (
    <div style={{ maxWidth: 1400, margin: '0 auto', paddingBottom: 50 }} className="space-y-6">
      {/* ── Toast Alert Notification ────────────────────────────────────── */}
      {activeToast && (
        <div
          style={{
            position: 'fixed',
            top: 80,
            right: 28,
            zIndex: 9999,
            background: '#ffffff',
            border: '2px solid #10b981',
            borderRadius: 14,
            padding: '14px 18px',
            boxShadow: '0 12px 32px rgba(16, 185, 129, 0.25)',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            maxWidth: 380,
            animation: 'fadeIn 0.3s ease-out',
          }}
        >
          <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#ecfdf5', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <CheckCircle2 style={{ width: 22, height: 22 }} />
          </div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 800, color: '#0f172a' }}>{activeToast.title}</div>
            <div style={{ fontSize: 11, color: '#475569', marginTop: 2 }}>{activeToast.desc}</div>
            <div style={{ fontSize: 10, color: '#94a3b8', marginTop: 4 }}>🕒 {activeToast.time}</div>
          </div>
        </div>
      )}

      {/* ── 1. Page Header with Project Branding & Live Date/Time ────────── */}
      <div
        style={{
          background: '#ffffff',
          border: '1px solid #e2e8f0',
          borderRadius: 16,
          padding: '22px 28px',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 16,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 14,
              background: 'linear-gradient(135deg, #059669 0%, #0284c7 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 14px rgba(5, 150, 105, 0.25)',
              flexShrink: 0,
            }}
          >
            <ShieldCheck style={{ width: 28, height: 28, color: '#ffffff' }} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <h1 style={{ fontSize: 24, fontWeight: 800, color: '#0f172a', letterSpacing: '-0.5px', margin: 0 }}>
                SafeGuard AI
              </h1>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 800,
                  color: '#059669',
                  background: '#ecfdf5',
                  border: '1px solid #a7f3d0',
                  padding: '2px 8px',
                  borderRadius: 6,
                  letterSpacing: '0.4px',
                  textTransform: 'uppercase',
                }}
              >
                Enterprise Safety Platform
              </span>
            </div>
            <p style={{ fontSize: 13, color: '#64748b', marginTop: 4, margin: 0 }}>
              Autonomous Computer Vision & Zero-Harm Workforce PPE Compliance Monitoring
            </p>
          </div>
        </div>

        {/* Live Date, Time & Operational Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              padding: '6px 14px',
              borderRadius: 20,
              fontSize: 12,
              color: '#334155',
              fontWeight: 600,
            }}
          >
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                background: '#10b981',
                boxShadow: '0 0 8px #10b981',
                display: 'inline-block',
              }}
            />
            <span>Active Shift • Zone A & B</span>
          </div>

          {/* Current Date Badge */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 12,
              fontWeight: 700,
              color: '#0f172a',
              background: '#f8fafc',
              padding: '6px 14px',
              borderRadius: 8,
              border: '1px solid #cbd5e1',
              boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
            }}
          >
            <Calendar style={{ width: 14, height: 14, color: '#0284c7' }} />
            <span>{formattedDate}</span>
          </div>

          {/* Current Time Badge */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 12,
              fontFamily: 'monospace',
              fontWeight: 700,
              color: '#0284c7',
              background: '#f0f9ff',
              padding: '6px 12px',
              borderRadius: 8,
              border: '1px solid #bae6fd',
            }}
          >
            <Clock style={{ width: 14, height: 14 }} />
            <span>{currentTime.toLocaleTimeString()}</span>
          </div>

          {/* Quick Simulation Trigger */}
          <button
            onClick={triggerSimulation}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 12,
              fontWeight: 700,
              color: '#ffffff',
              background: 'linear-gradient(135deg, #10b981 0%, #0284c7 100%)',
              border: 'none',
              padding: '7px 14px',
              borderRadius: 8,
              cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(16, 185, 129, 0.3)',
              transition: 'all 0.2s',
            }}
            title="Simulate live AI camera scan"
            onMouseEnter={(e) => (e.currentTarget.style.transform = 'translateY(-1px)')}
            onMouseLeave={(e) => (e.currentTarget.style.transform = 'none')}
          >
            <Zap style={{ width: 13, height: 13 }} />
            <span>Simulate Scan</span>
          </button>
        </div>
      </div>

      {/* ── 2. Welcome Section with Interactive Slide Carousel ───────────── */}
      <div
        onMouseEnter={() => setIsAutoSlide(false)}
        onMouseLeave={() => setIsAutoSlide(true)}
        style={{
          position: 'relative',
          borderRadius: 22,
          background: activeSlide.gradient,
          color: '#ffffff',
          overflow: 'hidden',
          padding: '34px 34px',
          boxShadow: `0 14px 42px -6px ${activeSlide.glowColor}`,
          border: '1px solid rgba(255, 255, 255, 0.25)',
          transition: 'all 0.55s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
      >
        {/* Layered Multi-Color Ambient Glow Spheres */}
        <div
          style={{
            position: 'absolute',
            top: -70,
            right: -70,
            width: 320,
            height: 320,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(255,255,255,0.22) 0%, transparent 70%)',
            pointerEvents: 'none',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: -60,
            left: 240,
            width: 240,
            height: 240,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(255,255,255,0.12) 0%, transparent 75%)',
            pointerEvents: 'none',
          }}
        />

        <div style={{ position: 'relative', zIndex: 2 }}>
          {/* Top Control Bar with Quick-Select Color Pills */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
            {/* Slide Category Quick Selector Pills */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              {SLIDES.map((s, idx) => {
                const isActive = currentSlide === idx;
                return (
                  <button
                    key={s.id}
                    onClick={() => setCurrentSlide(idx)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      padding: '4px 10px',
                      borderRadius: 20,
                      fontSize: 11,
                      fontWeight: 700,
                      cursor: 'pointer',
                      border: isActive ? '1px solid #ffffff' : '1px solid rgba(255, 255, 255, 0.25)',
                      background: isActive ? '#ffffff' : 'rgba(0, 0, 0, 0.18)',
                      color: isActive ? s.btnTextColor : '#ffffff',
                      boxShadow: isActive ? `0 4px 14px ${s.glowColor}` : 'none',
                      backdropFilter: 'blur(4px)',
                      transition: 'all 0.25s ease',
                    }}
                    title={`Switch to ${s.title}`}
                  >
                    <span style={{ fontSize: 12 }}>{s.icon}</span>
                    <span>{s.pillLabel}</span>
                  </button>
                );
              })}
            </div>

            {/* Carousel Prev/Next Navigation Controls */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.85)', fontWeight: 600, marginRight: 4 }}>
                {currentSlide + 1} / {SLIDES.length}
              </span>
              <button
                onClick={() => setCurrentSlide((prev) => (prev === 0 ? SLIDES.length - 1 : prev - 1))}
                aria-label="Previous Slide"
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: '50%',
                  background: 'rgba(255, 255, 255, 0.2)',
                  border: '1px solid rgba(255, 255, 255, 0.35)',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  transition: 'background 0.2s, transform 0.15s',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255, 255, 255, 0.35)')}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)')}
              >
                <ChevronLeft style={{ width: 18, height: 18 }} />
              </button>
              <button
                onClick={() => setCurrentSlide((prev) => (prev + 1) % SLIDES.length)}
                aria-label="Next Slide"
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: '50%',
                  background: 'rgba(255, 255, 255, 0.2)',
                  border: '1px solid rgba(255, 255, 255, 0.35)',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  transition: 'background 0.2s, transform 0.15s',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255, 255, 255, 0.35)')}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)')}
              >
                <ChevronRight style={{ width: 18, height: 18 }} />
              </button>
            </div>
          </div>

          {/* Active Slide Badge & Date Status */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
            <span
              style={{
                fontSize: 11,
                fontWeight: 800,
                color: activeSlide.badgeColor,
                background: activeSlide.badgeBg,
                border: `1px solid ${activeSlide.badgeBorder}`,
                padding: '4px 12px',
                borderRadius: 20,
                textTransform: 'uppercase',
                letterSpacing: '0.6px',
                boxShadow: '0 2px 6px rgba(0,0,0,0.08)',
              }}
            >
              {activeSlide.badge}
            </span>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                background: 'rgba(255, 255, 255, 0.2)',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                padding: '3px 12px',
                borderRadius: 20,
                fontSize: 11,
                fontWeight: 600,
                color: '#ffffff',
                backdropFilter: 'blur(4px)',
              }}
            >
              <Calendar style={{ width: 12, height: 12 }} />
              <span>Today: {formattedDateFull}</span>
            </span>
          </div>

          <h2 style={{ fontSize: 28, fontWeight: 800, lineHeight: 1.25, maxWidth: 760, margin: 0, textShadow: '0 2px 8px rgba(0,0,0,0.15)' }}>
            Welcome back, {currentUser?.username || 'Safety Officer'}! 👋
          </h2>
          <p style={{ fontSize: 17, fontWeight: 700, color: '#f8fafc', marginTop: 6, margin: 0, letterSpacing: '-0.2px' }}>
            {activeSlide.title}
          </p>
          <p style={{ fontSize: 13, color: 'rgba(255, 255, 255, 0.92)', maxWidth: 700, marginTop: 8, lineHeight: 1.55, margin: 0 }}>
            {activeSlide.description}
          </p>

          {/* Action Row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 22, flexWrap: 'wrap' }}>
            <button
              onClick={() => onNavigate && onNavigate(activeSlide.target)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                background: '#ffffff',
                color: activeSlide.btnTextColor,
                border: 'none',
                borderRadius: 12,
                padding: '11px 22px',
                fontSize: 13,
                fontWeight: 800,
                cursor: 'pointer',
                boxShadow: `0 6px 20px ${activeSlide.glowColor}`,
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px) scale(1.02)';
                e.currentTarget.style.boxShadow = `0 8px 26px ${activeSlide.glowColor}`;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'none';
                e.currentTarget.style.boxShadow = `0 6px 20px ${activeSlide.glowColor}`;
              }}
            >
              <span style={{ fontSize: 16 }}>{activeSlide.icon}</span>
              <span>{activeSlide.ctaText}</span>
              <ArrowRight style={{ width: 14, height: 14 }} />
            </button>

            {/* Slide Stat Pill */}
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                background: 'rgba(255, 255, 255, 0.18)',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                borderRadius: 12,
                padding: '8px 16px',
                fontSize: 12,
                color: '#ffffff',
                backdropFilter: 'blur(4px)',
              }}
            >
              <span>{activeSlide.statLabel}:</span>
              <strong style={{ fontSize: 14, color: '#ffffff' }}>{activeSlide.statValue}</strong>
            </div>

            {/* Total Inspected Telemetry Pill */}
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                background: 'rgba(255, 255, 255, 0.18)',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                borderRadius: 12,
                padding: '8px 16px',
                fontSize: 12,
                color: '#ffffff',
                backdropFilter: 'blur(4px)',
              }}
            >
              <span>Live Inspections:</span>
              <strong style={{ fontSize: 14, color: '#ffffff' }}>{liveInspectionsCount.toLocaleString()}</strong>
            </div>

            {/* Glowing Carousel Dot Indicators */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginLeft: 'auto' }}>
              {SLIDES.map((s, idx) => (
                <button
                  key={s.id}
                  onClick={() => setCurrentSlide(idx)}
                  style={{
                    width: currentSlide === idx ? 28 : 8,
                    height: 8,
                    borderRadius: 4,
                    background: currentSlide === idx ? '#ffffff' : 'rgba(255, 255, 255, 0.35)',
                    boxShadow: currentSlide === idx ? '0 0 10px rgba(255, 255, 255, 0.85)' : 'none',
                    border: 'none',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    padding: 0,
                  }}
                  aria-label={`Go to slide ${idx + 1}`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── 3. Four Distinct Colored Top-Border Stat Cards ───────────────── */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: 16,
        }}
      >
        {/* Card 1: Emerald Accent */}
        <div
          style={{
            background: '#ffffff',
            border: '1px solid #e2e8f0',
            borderTop: '4px solid #10b981',
            borderRadius: 14,
            padding: 20,
            boxShadow: '0 2px 8px rgba(16, 185, 129, 0.08)',
            transition: 'transform 0.2s',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: '#475569' }}>Overall Site Compliance</span>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: '#ecfdf5', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ShieldCheck style={{ width: 20, height: 20 }} />
            </div>
          </div>
          <div style={{ fontSize: 30, fontWeight: 800, color: '#0f172a', marginTop: 8 }}>
            98.4%
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6, fontSize: 12, color: '#10b981', fontWeight: 700 }}>
            <TrendingUp style={{ width: 14, height: 14 }} />
            <span>+2.3% Above OSHA Target</span>
          </div>
        </div>

        {/* Card 2: Sky Blue Accent */}
        <div
          style={{
            background: '#ffffff',
            border: '1px solid #e2e8f0',
            borderTop: '4px solid #0284c7',
            borderRadius: 14,
            padding: 20,
            boxShadow: '0 2px 8px rgba(2, 132, 199, 0.08)',
            transition: 'transform 0.2s',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: '#475569' }}>Monitored Personnel</span>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: '#f0f9ff', color: '#0284c7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Users style={{ width: 20, height: 20 }} />
            </div>
          </div>
          <div style={{ fontSize: 30, fontWeight: 800, color: '#0f172a', marginTop: 8 }}>
            42 Workers
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6, fontSize: 12, color: '#0284c7', fontWeight: 700 }}>
            <Activity style={{ width: 14, height: 14 }} />
            <span>4 Multi-Camera Zones</span>
          </div>
        </div>

        {/* Card 3: Royal Purple Accent */}
        <div
          style={{
            background: '#ffffff',
            border: '1px solid #e2e8f0',
            borderTop: '4px solid #8b5cf6',
            borderRadius: 14,
            padding: 20,
            boxShadow: '0 2px 8px rgba(139, 92, 246, 0.08)',
            transition: 'transform 0.2s',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: '#475569' }}>Zero-Harm Record</span>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: '#f5f3ff', color: '#8b5cf6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Flame style={{ width: 20, height: 20 }} />
            </div>
          </div>
          <div style={{ fontSize: 30, fontWeight: 800, color: '#0f172a', marginTop: 8 }}>
            142 Days
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6, fontSize: 12, color: '#8b5cf6', fontWeight: 700 }}>
            <CheckCheck style={{ width: 14, height: 14 }} />
            <span>ISO 45001 Benchmark</span>
          </div>
        </div>

        {/* Card 4: Rose Accent */}
        <div
          style={{
            background: '#ffffff',
            border: '1px solid #e2e8f0',
            borderTop: '4px solid #f43f5e',
            borderRadius: 14,
            padding: 20,
            boxShadow: '0 2px 8px rgba(244, 63, 94, 0.08)',
            transition: 'transform 0.2s',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: '#475569' }}>Critical Incidents</span>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: '#fff1f2', color: '#f43f5e', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <AlertTriangle style={{ width: 20, height: 20 }} />
            </div>
          </div>
          <div style={{ fontSize: 30, fontWeight: 800, color: '#0f172a', marginTop: 8 }}>
            0 Active
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6, fontSize: 12, color: '#10b981', fontWeight: 700 }}>
            <CheckCircle2 style={{ width: 14, height: 14 }} />
            <span>100% Risk Free State</span>
          </div>
        </div>
      </div>

      {/* ── 4. ANALYTICS & DISTINCT MULTI-COLOR GRAPHS ───────────────────── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h3 style={{ fontSize: 18, fontWeight: 800, color: '#0f172a', margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
            <BarChart3 style={{ width: 20, height: 20, color: '#059669' }} />
            <span>Multi-Color Safety Intelligence & Visual Graphs</span>
          </h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 12, color: '#64748b' }}>
              Interactive PPE curve velocity, multi-color gear breakdown, and zone risk concentration
            </span>
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                color: dynamicGraphData.currentZone.color,
                background: '#ffffff',
                border: `1px solid ${dynamicGraphData.currentZone.color}50`,
                padding: '2px 8px',
                borderRadius: 12,
                boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
              }}
            >
              📍 {dynamicGraphData.currentZone.name} • ⏱️ {timeWindow === '24h' ? '24h Live Feed' : timeWindow === '7d' ? '7-Day Trend' : '30-Day Aggregation'}
            </span>
          </div>
        </div>

        {/* Interactive Zone & Time Filters */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          {/* Zone Selector */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, background: '#f8fafc', padding: '4px 8px', borderRadius: 10, border: '1px solid #e2e8f0' }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#64748b' }}>Zone:</span>
            {[
              { id: 'all', label: 'All Zones', color: '#059669' },
              { id: 'zone-a', label: 'Zone A', color: '#10b981' },
              { id: 'zone-b', label: 'Zone B', color: '#06b6d4' },
              { id: 'zone-c', label: 'Zone C', color: '#f59e0b' },
              { id: 'zone-d', label: 'Zone D', color: '#ec4899' },
            ].map((z) => (
              <button
                key={z.id}
                onClick={() => setSelectedZone(z.id)}
                style={{
                  border: 'none',
                  background: selectedZone === z.id ? z.color : 'transparent',
                  color: selectedZone === z.id ? '#ffffff' : '#64748b',
                  fontWeight: selectedZone === z.id ? 700 : 500,
                  fontSize: 11,
                  padding: '4px 9px',
                  borderRadius: 6,
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
              >
                {z.label}
              </button>
            ))}
          </div>

          {/* Time Window Tabs */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, background: '#f8fafc', padding: 4, borderRadius: 10, border: '1px solid #e2e8f0' }}>
            {[
              { id: '24h', label: '24h Live' },
              { id: '7d', label: '7-Day Trend' },
              { id: '30d', label: '30 Days' },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setTimeWindow(t.id)}
                style={{
                  border: 'none',
                  background: timeWindow === t.id ? '#ffffff' : 'transparent',
                  color: timeWindow === t.id ? '#059669' : '#64748b',
                  fontWeight: timeWindow === t.id ? 700 : 500,
                  fontSize: 11,
                  padding: '4px 10px',
                  borderRadius: 6,
                  cursor: 'pointer',
                  boxShadow: timeWindow === t.id ? '0 1px 3px rgba(0,0,0,0.06)' : 'none',
                  transition: 'all 0.2s',
                }}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Row 1 Charts: Area Compliance (Emerald to Cyan) + 5-Color Horizontal Bar Chart */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(460px, 1fr))',
          gap: 20,
        }}
      >
        {/* Graph 1: AreaChart with Emerald -> Cyan Multi-Stop Gradient */}
        <div
          style={{
            background: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: 16,
            padding: 24,
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <div>
              <h4 style={{ fontSize: 15, fontWeight: 700, color: '#0f172a', margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
                <TrendingUp style={{ width: 18, height: 18, color: '#10b981' }} />
                <span>PPE Compliance Velocity Curve</span>
              </h4>
              <span style={{ fontSize: 12, color: '#64748b' }}>
                Multi-metric velocity curve with dual Emerald-Cyan volumetric fill
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: 11, fontWeight: 700, color: '#10b981', background: '#ecfdf5', border: '1px solid #a7f3d0', padding: '3px 8px', borderRadius: 6 }}>
                Peak: {dynamicGraphData.maxComp}%
              </span>
              <span style={{ fontSize: 11, fontWeight: 700, color: '#0284c7', background: '#f0f9ff', border: '1px solid #bae6fd', padding: '3px 8px', borderRadius: 6 }}>
                {dynamicGraphData.avgDailyScans} Scans/interval
              </span>
            </div>
          </div>

          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={COMPLIANCE_TREND_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="vibrantEmeraldCyanGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity={0.6} />
                    <stop offset="60%" stopColor="#06b6d4" stopOpacity={0.25} />
                    <stop offset="100%" stopColor="#3b82f6" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="scansGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.2} />
                    <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="day" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                <YAxis domain={[90, 100]} stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `${v}%`} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div
                          style={{
                            background: '#ffffff',
                            border: '1px solid #cbd5e1',
                            borderRadius: 10,
                            padding: '10px 14px',
                            boxShadow: '0 6px 20px rgba(0,0,0,0.08)',
                            fontSize: 12,
                          }}
                        >
                          <div style={{ fontWeight: 800, color: '#0f172a', marginBottom: 4 }}>Day: {data.day}</div>
                          <div style={{ color: '#10b981', fontWeight: 700 }}>Compliance: {data.compliance}%</div>
                          <div style={{ color: '#0284c7' }}>Neural Scans: {data.scans}</div>
                          <div style={{ color: '#64748b' }}>Target Benchmark: {data.benchmark}%</div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="compliance"
                  stroke="#10b981"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#vibrantEmeraldCyanGrad)"
                  dot={{ r: 4, fill: '#10b981', stroke: '#ffffff', strokeWidth: 2 }}
                  activeDot={{ r: 6, fill: '#06b6d4', stroke: '#ffffff', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid #f1f5f9', paddingTop: 12, marginTop: 8, fontSize: 11, color: '#64748b' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: dynamicGraphData.currentZone.color }} />
              Active OSHA Velocity: {dynamicGraphData.currentZone.name} ({timeWindow.toUpperCase()})
            </span>
            <span style={{ color: '#10b981', fontWeight: 700 }}>✓ Zero Critical Breaches</span>
          </div>
        </div>

        {/* Graph 2: 5 Individual Multi-Colored Horizontal Bars */}
        <div
          style={{
            background: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: 16,
            padding: 24,
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <div>
              <h4 style={{ fontSize: 15, fontWeight: 700, color: '#0f172a', margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
                <HardHat style={{ width: 18, height: 18, color: '#f59e0b' }} />
                <span>5-Point PPE Gear Adherence</span>
              </h4>
              <span style={{ fontSize: 12, color: '#64748b' }}>
                Multi-color breakdown by safety equipment classification
              </span>
            </div>
            <span
              style={{
                fontSize: 12,
                fontWeight: 700,
                color: '#f59e0b',
                background: '#fffbeb',
                border: '1px solid #fde68a',
                padding: '4px 10px',
                borderRadius: 8,
              }}
            >
              5 Colors Palette
            </span>
          </div>

          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={PPE_CATEGORY_DATA} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                <XAxis type="number" domain={[85, 100]} stroke="#94a3b8" fontSize={11} tickFormatter={(v) => `${v}%`} />
                <YAxis dataKey="name" type="category" stroke="#0f172a" fontSize={11} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} width={92} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const item = payload[0].payload;
                      return (
                        <div
                          style={{
                            background: '#ffffff',
                            border: `2px solid ${item.color}`,
                            borderRadius: 10,
                            padding: '10px 14px',
                            boxShadow: '0 4px 14px rgba(0,0,0,0.08)',
                            fontSize: 12,
                          }}
                        >
                          <div style={{ fontWeight: 800, color: item.color }}>{item.name}</div>
                          <div style={{ color: '#0f172a', fontWeight: 700 }}>Compliance: {item.compliance}%</div>
                          <div style={{ color: '#64748b' }}>Standard: {item.standard}</div>
                          <div style={{ color: '#64748b' }}>Scanned Items: {item.count}</div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="compliance" radius={[0, 8, 8, 0]}>
                  {PPE_CATEGORY_DATA.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Color-Coded Mini Indicators */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid #f1f5f9', paddingTop: 10, marginTop: 8, fontSize: 11, flexWrap: 'wrap', gap: 6 }}>
            {PPE_CATEGORY_DATA.map((p, i) => (
              <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: '#475569', fontWeight: 600 }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: p.color }} />
                <span>{p.name.split(' ')[0]}: {p.compliance}%</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Row 2 Charts: 4-Color Neon Donut Chart + Hourly Shift Volume Bar + Live Risk Gauge */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: 20,
        }}
      >
        {/* Graph 3: 4-Color Zone Personnel Donut */}
        <div
          style={{
            background: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: 16,
            padding: 22,
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <h4 style={{ fontSize: 15, fontWeight: 700, color: '#0f172a', margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
              <PieChartIcon style={{ width: 18, height: 18, color: '#8b5cf6' }} />
              <span>Zone Personnel Donut</span>
            </h4>
            <span style={{ fontSize: 11, fontWeight: 700, color: dynamicGraphData.currentZone.color, background: `${dynamicGraphData.currentZone.color}15`, padding: '2px 8px', borderRadius: 6 }}>
              {dynamicGraphData.currentZone.shortName}
            </span>
          </div>

          <div style={{ width: '100%', height: 190, position: 'relative' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={ZONE_DISTRIBUTION_DATA}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {ZONE_DISTRIBUTION_DATA.map((entry, index) => (
                    <Cell key={`zone-cell-${index}`} fill={entry.color} stroke="#ffffff" strokeWidth={2} />
                  ))}
                </Pie>
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div style={{ background: '#ffffff', border: `2px solid ${data.color}`, borderRadius: 8, padding: '8px 12px', fontSize: 12 }}>
                          <div style={{ fontWeight: 800, color: data.color }}>{data.name}</div>
                          <div style={{ color: '#0f172a', fontWeight: 700 }}>Personnel: {data.workers} ({data.value}%)</div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
              </PieChart>
            </ResponsiveContainer>

            {/* Donut Center Metric */}
            <div
              style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                textAlign: 'center',
                pointerEvents: 'none',
              }}
            >
              <div style={{ fontSize: 20, fontWeight: 800, color: '#0f172a' }}>{dynamicGraphData.currentZone.workerTotal}</div>
              <div style={{ fontSize: 9, color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Workers</div>
            </div>
          </div>

          {/* Color-Coded Legend */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 10 }}>
            {ZONE_DISTRIBUTION_DATA.map((z, idx) => (
              <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#334155', fontWeight: 600 }}>
                <span style={{ width: 10, height: 10, borderRadius: 3, background: z.color, flexShrink: 0 }} />
                <span className="truncate">{z.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Graph 4: Dual-Tone Hourly Shift Activity BarChart */}
        <div
          style={{
            background: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: 16,
            padding: 22,
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <h4 style={{ fontSize: 15, fontWeight: 700, color: '#0f172a', margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Clock style={{ width: 18, height: 18, color: '#0284c7' }} />
              <span>Shift Neural Scans (Hourly)</span>
            </h4>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#0284c7', background: '#f0f9ff', padding: '2px 8px', borderRadius: 6 }}>
              Dual Tone
            </span>
          </div>

          <div style={{ width: '100%', height: 190 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={HOURLY_ACTIVITY_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="time" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: 8, padding: '8px 12px', fontSize: 12 }}>
                          <div style={{ fontWeight: 800, color: '#0f172a' }}>Time: {data.time}</div>
                          <div style={{ color: '#0284c7', fontWeight: 700 }}>Scans: {data.scans}</div>
                          <div style={{ color: '#10b981', fontWeight: 600 }}>Active Personnel: {data.workers}</div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="scans" radius={[6, 6, 0, 0]}>
                  {HOURLY_ACTIVITY_DATA.map((entry, index) => (
                    <Cell key={`bar-cell-${index}`} fill={index % 2 === 0 ? '#0284c7' : '#6366f1'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid #f1f5f9', paddingTop: 10, marginTop: 10, fontSize: 11, color: '#64748b' }}>
            <span>Peak Period: {dynamicGraphData.currentZone.peakTime} ({dynamicGraphData.currentZone.peakScan} Scans)</span>
            <span style={{ color: '#10b981', fontWeight: 700 }}>✓ Zero Violations</span>
          </div>
        </div>

        {/* Graph 5: Real-Time Site Risk Gauge Meter (High Visual Appeal) */}
        <div
          style={{
            background: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: 16,
            padding: 22,
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
            <h4 style={{ fontSize: 15, fontWeight: 700, color: '#0f172a', margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Gauge style={{ width: 18, height: 18, color: dynamicGraphData.currentZone.riskScore >= 98 ? '#10b981' : '#0284c7' }} />
              <span>Real-Time Risk Gauge</span>
            </h4>
            <span style={{ fontSize: 11, fontWeight: 700, color: dynamicGraphData.currentZone.riskScore >= 98 ? '#10b981' : '#0284c7', background: dynamicGraphData.currentZone.riskScore >= 98 ? '#ecfdf5' : '#f0f9ff', padding: '2px 8px', borderRadius: 6 }}>
              {dynamicGraphData.currentZone.riskScore >= 98 ? 'OPTIMAL' : 'LOW RISK'}
            </span>
          </div>

          {/* Radial Semi-Circle SVG Meter */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '10px 0' }}>
            <div style={{ position: 'relative', width: 180, height: 100 }}>
              <svg width="180" height="100" viewBox="0 0 180 100">
                {/* Background Arc */}
                <path
                  d="M 20 90 A 70 70 0 0 1 160 90"
                  fill="none"
                  stroke="#f1f5f9"
                  strokeWidth="16"
                  strokeLinecap="round"
                />
                {/* Colored Risk Arc (Red -> Amber -> Green) */}
                <path
                  d="M 20 90 A 70 70 0 0 1 160 90"
                  fill="none"
                  stroke="url(#gaugeRainbowGrad)"
                  strokeWidth="16"
                  strokeLinecap="round"
                  strokeDasharray="220"
                  strokeDashoffset={Math.max(10, Math.round(220 - (220 * (dynamicGraphData.currentZone.riskScore / 100))))}
                />
                <defs>
                  <linearGradient id="gaugeRainbowGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#ef4444" />
                    <stop offset="40%" stopColor="#f59e0b" />
                    <stop offset="85%" stopColor="#10b981" />
                  </linearGradient>
                </defs>
              </svg>
              {/* Gauge Value in Center */}
              <div
                style={{
                  position: 'absolute',
                  bottom: 0,
                  left: '50%',
                  transform: 'translateX(-50%)',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: 26, fontWeight: 800, color: dynamicGraphData.currentZone.riskScore >= 98 ? '#10b981' : '#0284c7' }}>
                  {dynamicGraphData.currentZone.riskScore}%
                </div>
                <div style={{ fontSize: 10, color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Safety Score</div>
              </div>
            </div>
          </div>

          {/* Three Risk Bands Pill */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#f8fafc', padding: '8px 12px', borderRadius: 10, fontSize: 10, fontWeight: 700 }}>
            <span style={{ color: '#ef4444' }}>● Danger (&lt;75%)</span>
            <span style={{ color: '#f59e0b' }}>● Warning (&lt;90%)</span>
            <span style={{ color: '#10b981' }}>● Optimal (90%+)</span>
          </div>
        </div>
      </div>

      {/* ── 5. Seven Distinct Color-Coded Core Module Launchpad Cards ─────── */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, color: '#0f172a', margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Layers style={{ width: 18, height: 18, color: '#059669' }} />
            <span>Core System Workspaces & Color-Coded Access</span>
          </h3>
          <span style={{ fontSize: 12, color: '#64748b' }}>
            Click any section below to switch workspaces
          </span>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
            gap: 16,
          }}
        >
          {/* Card 1: 1. Home (Emerald) */}
          <div
            onClick={() => onNavigate && onNavigate('dashboard')}
            style={{
              background: '#ffffff',
              border: '1px solid #e2e8f0',
              borderTop: '3px solid #10b981',
              borderRadius: 14,
              padding: 18,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#10b981';
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 6px 18px rgba(16, 185, 129, 0.15)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#e2e8f0';
              e.currentTarget.style.borderTop = '3px solid #10b981';
              e.currentTarget.style.transform = 'none';
              e.currentTarget.style.boxShadow = '0 1px 3px rgba(0, 0, 0, 0.04)';
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
              <div style={{ width: 38, height: 38, borderRadius: 10, background: '#ecfdf5', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>
                🏠
              </div>
              <span style={{ fontSize: 10, fontWeight: 800, color: '#10b981', background: '#ecfdf5', padding: '2px 7px', borderRadius: 4 }}>
                1. HOME
              </span>
            </div>
            <h4 style={{ fontSize: 15, fontWeight: 700, color: '#0f172a', margin: 0 }}>
              1. Home
            </h4>
            <p style={{ fontSize: 12, color: '#64748b', marginTop: 4, margin: 0 }}>
              Detailed KPI metrics, compliance velocity curves & zone matrices.
            </p>
          </div>

          {/* Card 2: 2. Image Detection (Electric Sky Blue) */}
          <div
            onClick={() => onNavigate && onNavigate('image_detect')}
            style={{
              background: '#ffffff',
              border: '1px solid #e2e8f0',
              borderTop: '3px solid #0284c7',
              borderRadius: 14,
              padding: 18,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#0284c7';
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 6px 18px rgba(2, 132, 199, 0.15)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#e2e8f0';
              e.currentTarget.style.borderTop = '3px solid #0284c7';
              e.currentTarget.style.transform = 'none';
              e.currentTarget.style.boxShadow = '0 1px 3px rgba(0, 0, 0, 0.04)';
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
              <div style={{ width: 38, height: 38, borderRadius: 10, background: '#f0f9ff', color: '#0284c7', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>
                📷
              </div>
              <span style={{ fontSize: 10, fontWeight: 800, color: '#0284c7', background: '#f0f9ff', padding: '2px 7px', borderRadius: 4 }}>
                2. IMAGE
              </span>
            </div>
            <h4 style={{ fontSize: 15, fontWeight: 700, color: '#0f172a', margin: 0 }}>
              2. Image Detection
            </h4>
            <p style={{ fontSize: 12, color: '#64748b', marginTop: 4, margin: 0 }}>
              High-resolution photo upload for 5-point PPE bounding box validation.
            </p>
          </div>

          {/* Card 3: 3. Violation Surveillance (Vivid Rose Red) */}
          <div
            onClick={() => onNavigate && onNavigate('events')}
            style={{
              background: '#ffffff',
              border: '1px solid #e2e8f0',
              borderTop: '3px solid #ef4444',
              borderRadius: 14,
              padding: 18,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#ef4444';
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 6px 18px rgba(239, 68, 68, 0.15)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#e2e8f0';
              e.currentTarget.style.borderTop = '3px solid #ef4444';
              e.currentTarget.style.transform = 'none';
              e.currentTarget.style.boxShadow = '0 1px 3px rgba(0, 0, 0, 0.04)';
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
              <div style={{ width: 38, height: 38, borderRadius: 10, background: '#fef2f2', color: '#ef4444', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>
                🚨
              </div>
              <span style={{ fontSize: 10, fontWeight: 800, color: '#ef4444', background: '#fef2f2', padding: '2px 7px', borderRadius: 4 }}>
                3. VIOLATION
              </span>
            </div>
            <h4 style={{ fontSize: 15, fontWeight: 700, color: '#0f172a', margin: 0 }}>
              3. Violation Surveillance
            </h4>
            <p style={{ fontSize: 12, color: '#64748b', marginTop: 4, margin: 0 }}>
              Live control room incident gallery, bounding box review & safety alerts.
            </p>
          </div>

          {/* Card 4: 4. Video Detection (Indigo Purple) */}
          <div
            onClick={() => onNavigate && onNavigate('video_detect')}
            style={{
              background: '#ffffff',
              border: '1px solid #e2e8f0',
              borderTop: '3px solid #6366f1',
              borderRadius: 14,
              padding: 18,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#6366f1';
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 6px 18px rgba(99, 102, 241, 0.15)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#e2e8f0';
              e.currentTarget.style.borderTop = '3px solid #6366f1';
              e.currentTarget.style.transform = 'none';
              e.currentTarget.style.boxShadow = '0 1px 3px rgba(0, 0, 0, 0.04)';
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
              <div style={{ width: 38, height: 38, borderRadius: 10, background: '#eef2ff', color: '#6366f1', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>
                🎥
              </div>
              <span style={{ fontSize: 10, fontWeight: 800, color: '#6366f1', background: '#eef2ff', padding: '2px 7px', borderRadius: 4 }}>
                4. VIDEO
              </span>
            </div>
            <h4 style={{ fontSize: 15, fontWeight: 700, color: '#0f172a', margin: 0 }}>
              4. Video Detection
            </h4>
            <p style={{ fontSize: 12, color: '#64748b', marginTop: 4, margin: 0 }}>
              Live multi-camera CCTV feeds, optical flow inference & instant alerts.
            </p>
          </div>

          {/* Card 5: 5. Reports (Golden Amber) */}
          <div
            onClick={() => onNavigate && onNavigate('reports')}
            style={{
              background: '#ffffff',
              border: '1px solid #e2e8f0',
              borderTop: '3px solid #f59e0b',
              borderRadius: 14,
              padding: 18,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#f59e0b';
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 6px 18px rgba(245, 158, 11, 0.15)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#e2e8f0';
              e.currentTarget.style.borderTop = '3px solid #f59e0b';
              e.currentTarget.style.transform = 'none';
              e.currentTarget.style.boxShadow = '0 1px 3px rgba(0, 0, 0, 0.04)';
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
              <div style={{ width: 38, height: 38, borderRadius: 10, background: '#fffbeb', color: '#f59e0b', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>
                📑
              </div>
              <span style={{ fontSize: 10, fontWeight: 800, color: '#f59e0b', background: '#fffbeb', padding: '2px 7px', borderRadius: 4 }}>
                5. REPORTS
              </span>
            </div>
            <h4 style={{ fontSize: 15, fontWeight: 700, color: '#0f172a', margin: 0 }}>
              5. Reports
            </h4>
            <p style={{ fontSize: 12, color: '#64748b', marginTop: 4, margin: 0 }}>
              Historical OSHA logs, CSV exports, compliance audits & incident records.
            </p>
          </div>

          {/* Card 6: 6. Documents (Deep Violet) */}
          <div
            onClick={() => onNavigate && onNavigate('documents')}
            style={{
              background: '#ffffff',
              border: '1px solid #e2e8f0',
              borderTop: '3px solid #7c3aed',
              borderRadius: 14,
              padding: 18,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#7c3aed';
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 6px 18px rgba(124, 58, 237, 0.15)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#e2e8f0';
              e.currentTarget.style.borderTop = '3px solid #7c3aed';
              e.currentTarget.style.transform = 'none';
              e.currentTarget.style.boxShadow = '0 1px 3px rgba(0, 0, 0, 0.04)';
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
              <div style={{ width: 38, height: 38, borderRadius: 10, background: '#f5f3ff', color: '#7c3aed', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>
                📁
              </div>
              <span style={{ fontSize: 10, fontWeight: 800, color: '#7c3aed', background: '#f5f3ff', padding: '2px 7px', borderRadius: 4 }}>
                6. DOCUMENTS
              </span>
            </div>
            <h4 style={{ fontSize: 15, fontWeight: 700, color: '#0f172a', margin: 0 }}>
              6. Documents
            </h4>
            <p style={{ fontSize: 12, color: '#64748b', marginTop: 4, margin: 0 }}>
              Whitelist validation, SHA-256 hash checks & digital OCR extraction.
            </p>
          </div>

          {/* Card 7: 7. AI Doc Assistant (Fuchsia Pink) */}
          <div
            onClick={() => onNavigate && onNavigate('assistant')}
            style={{
              background: '#ffffff',
              border: '1px solid #e2e8f0',
              borderTop: '3px solid #ec4899',
              borderRadius: 14,
              padding: 18,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#ec4899';
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 6px 18px rgba(236, 72, 153, 0.15)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#e2e8f0';
              e.currentTarget.style.borderTop = '3px solid #ec4899';
              e.currentTarget.style.transform = 'none';
              e.currentTarget.style.boxShadow = '0 1px 3px rgba(0, 0, 0, 0.04)';
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
              <div style={{ width: 38, height: 38, borderRadius: 10, background: '#fdf2f8', color: '#ec4899', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>
                💬
              </div>
              <span style={{ fontSize: 10, fontWeight: 800, color: '#ec4899', background: '#fdf2f8', padding: '2px 7px', borderRadius: 4 }}>
                7. AI CHAT
              </span>
            </div>
            <h4 style={{ fontSize: 15, fontWeight: 700, color: '#0f172a', margin: 0 }}>
              7. AI Doc Assistant
            </h4>
            <p style={{ fontSize: 12, color: '#64748b', marginTop: 4, margin: 0 }}>
              Grounded Q&A assistant with verbatim source citations & knowledge search.
            </p>
          </div>
        </div>
      </div>

      {/* ── 5. Violation Monitoring — Display Workplace Safety Violations ── */}
      <div
        id="violation-monitoring-section"
        style={{
          background: '#ffffff',
          border: '1px solid #e2e8f0',
          borderRadius: 18,
          padding: '24px 28px',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
        }}
      >
        {/* Section Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18, flexWrap: 'wrap', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                background: 'linear-gradient(135deg, #dc2626 0%, #ea580c 100%)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 14px rgba(220, 38, 38, 0.25)',
                flexShrink: 0,
              }}
            >
              <ShieldAlert style={{ width: 24, height: 24 }} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <h3 style={{ fontSize: 20, fontWeight: 800, color: '#0f172a', margin: 0, letterSpacing: '-0.3px' }}>
                  Violation Monitoring
                </h3>
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 800,
                    color: '#dc2626',
                    background: '#fef2f2',
                    border: '1px solid #fecaca',
                    padding: '2px 8px',
                    borderRadius: 12,
                    textTransform: 'uppercase',
                    letterSpacing: '0.4px',
                  }}
                >
                  AI Vision Inference
                </span>
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 800,
                    color: '#059669',
                    background: '#ecfdf5',
                    border: '1px solid #a7f3d0',
                    padding: '2px 8px',
                    borderRadius: 12,
                    textTransform: 'uppercase',
                    letterSpacing: '0.4px',
                  }}
                >
                  Zero-Tolerance Protocol
                </span>
              </div>
              <p style={{ fontSize: 13, color: '#475569', marginTop: 4, margin: 0, fontWeight: 500 }}>
                <strong>Objective:</strong> Display workplace safety violations detected by the AI system (Missing Helmet, Missing Safety Vest, Missing Safety Boots, Missing Gloves) with live status lifecycle management.
              </p>
            </div>
          </div>

          {/* Quick Simulation Action Button */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              onClick={handleSimulateNewViolation}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                background: '#dc2626',
                color: '#ffffff',
                border: 'none',
                borderRadius: 10,
                padding: '9px 16px',
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(220, 38, 38, 0.22)',
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.transform = 'translateY(-1px)')}
              onMouseLeave={(e) => (e.currentTarget.style.transform = 'none')}
            >
              <PlusCircle style={{ width: 14, height: 14 }} />
              <span>Simulate AI Detection</span>
            </button>
          </div>
        </div>

        {/* Status KPI Chips */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: 12,
            marginBottom: 18,
          }}
        >
          <div
            onClick={() => setViolationStatusFilter('all')}
            style={{
              background: violationStatusFilter === 'all' ? '#f0f9ff' : '#f8fafc',
              border: violationStatusFilter === 'all' ? '2px solid #0284c7' : '1px solid #e2e8f0',
              borderRadius: 12,
              padding: '12px 16px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              transition: 'all 0.2s',
            }}
          >
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b' }}>Total Detected</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: '#0f172a', marginTop: 2 }}>
                {violationStats.total} Records
              </div>
            </div>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: '#e0f2fe', color: '#0284c7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Layers style={{ width: 16, height: 16 }} />
            </div>
          </div>

          <div
            onClick={() => setViolationStatusFilter('Pending')}
            style={{
              background: violationStatusFilter === 'Pending' ? '#fef2f2' : '#f8fafc',
              border: violationStatusFilter === 'Pending' ? '2px solid #ef4444' : '1px solid #e2e8f0',
              borderRadius: 12,
              padding: '12px 16px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              transition: 'all 0.2s',
            }}
          >
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#dc2626' }}>Pending Action</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: '#dc2626', marginTop: 2 }}>
                {violationStats.pending} Active
              </div>
            </div>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: '#fee2e2', color: '#dc2626', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <AlertTriangle style={{ width: 16, height: 16 }} />
            </div>
          </div>

          <div
            onClick={() => setViolationStatusFilter('Reviewed')}
            style={{
              background: violationStatusFilter === 'Reviewed' ? '#fffbeb' : '#f8fafc',
              border: violationStatusFilter === 'Reviewed' ? '2px solid #f59e0b' : '1px solid #e2e8f0',
              borderRadius: 12,
              padding: '12px 16px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              transition: 'all 0.2s',
            }}
          >
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#d97706' }}>Under Review</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: '#d97706', marginTop: 2 }}>
                {violationStats.reviewed} In Progress
              </div>
            </div>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: '#fef3c7', color: '#d97706', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Clock style={{ width: 16, height: 16 }} />
            </div>
          </div>

          <div
            onClick={() => setViolationStatusFilter('Resolved')}
            style={{
              background: violationStatusFilter === 'Resolved' ? '#ecfdf5' : '#f8fafc',
              border: violationStatusFilter === 'Resolved' ? '2px solid #10b981' : '1px solid #e2e8f0',
              borderRadius: 12,
              padding: '12px 16px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              transition: 'all 0.2s',
            }}
          >
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#059669' }}>Resolved</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: '#059669', marginTop: 2 }}>
                {violationStats.resolved} Cleared
              </div>
            </div>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: '#d1fae5', color: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <CheckCheck style={{ width: 16, height: 16 }} />
            </div>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div
          style={{
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: 12,
            padding: '12px 16px',
            marginBottom: 20,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          {/* Search Box */}
          <div style={{ position: 'relative', flex: '1 1 260px' }}>
            <Search
              style={{
                position: 'absolute',
                left: 10,
                top: '50%',
                transform: 'translateY(-50%)',
                width: 14,
                height: 14,
                color: '#94a3b8',
              }}
            />
            <input
              type="text"
              placeholder="Search by violation type, location, department..."
              value={violationSearch}
              onChange={(e) => setViolationSearch(e.target.value)}
              style={{
                width: '100%',
                padding: '7px 10px 7px 32px',
                borderRadius: 8,
                border: '1px solid #cbd5e1',
                fontSize: 12,
                outline: 'none',
                background: '#ffffff',
              }}
            />
          </div>

          {/* Status Tabs */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#64748b' }}>Status:</span>
            {[
              { id: 'all', label: 'All' },
              { id: 'Pending', label: 'Pending', color: '#dc2626' },
              { id: 'Reviewed', label: 'Reviewed', color: '#d97706' },
              { id: 'Resolved', label: 'Resolved', color: '#059669' },
            ].map((st) => (
              <button
                key={st.id}
                onClick={() => setViolationStatusFilter(st.id)}
                style={{
                  border: 'none',
                  background:
                    violationStatusFilter === st.id ? (st.color || '#0f172a') : '#ffffff',
                  color: violationStatusFilter === st.id ? '#ffffff' : '#475569',
                  border: violationStatusFilter === st.id ? 'none' : '1px solid #cbd5e1',
                  padding: '4px 10px',
                  borderRadius: 6,
                  fontSize: 11,
                  fontWeight: 700,
                  cursor: 'pointer',
                  transition: 'all 0.15s',
                }}
              >
                {st.label}
              </button>
            ))}
          </div>

          {/* Type Dropdown Filter */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#64748b' }}>Type:</span>
            <select
              value={violationTypeFilter}
              onChange={(e) => setViolationTypeFilter(e.target.value)}
              style={{
                fontSize: 11,
                fontWeight: 600,
                color: '#334155',
                padding: '5px 8px',
                borderRadius: 6,
                border: '1px solid #cbd5e1',
                background: '#ffffff',
                cursor: 'pointer',
                outline: 'none',
              }}
            >
              <option value="all">All Violation Types</option>
              <option value="helmet">Missing Helmet / Hard Hat</option>
              <option value="vest">Missing Safety Vest</option>
              <option value="boot">Missing Safety Boots</option>
              <option value="glove">Missing Gloves</option>
              <option value="mask">Missing Mask / Face Shield</option>
              <option value="breach">Perimeter Hazard Breach</option>
            </select>
          </div>

          {(violationStatusFilter !== 'all' || violationTypeFilter !== 'all' || violationSearch) && (
            <button
              onClick={() => {
                setViolationStatusFilter('all');
                setViolationTypeFilter('all');
                setViolationSearch('');
              }}
              style={{
                border: 'none',
                background: '#e2e8f0',
                color: '#475569',
                padding: '4px 8px',
                borderRadius: 6,
                fontSize: 11,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Reset ↺
            </button>
          )}
        </div>

        {/* ── Detected Violation Records Cards Grid ──────────────────────── */}
        {filteredViolationRecords.length === 0 ? (
          <div
            style={{
              padding: '36px 20px',
              textAlign: 'center',
              background: '#f8fafc',
              borderRadius: 12,
              border: '1px dashed #cbd5e1',
              color: '#64748b',
              fontSize: 13,
            }}
          >
            No violation records match the active search or filter criteria.
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
              gap: 16,
            }}
          >
            {filteredViolationRecords.map((v) => {
              const isPending = v.status === 'Pending';
              const isResolved = v.status === 'Resolved';
              return (
                <div
                  key={v.id}
                  style={{
                    background: '#ffffff',
                    border: isPending
                      ? '1.5px solid #fecaca'
                      : isResolved
                      ? '1px solid #d1fae5'
                      : '1px solid #e2e8f0',
                    borderTop: isPending
                      ? '4px solid #ef4444'
                      : isResolved
                      ? '4px solid #10b981'
                      : '4px solid #f59e0b',
                    borderRadius: 14,
                    overflow: 'hidden',
                    boxShadow: isPending
                      ? '0 4px 14px rgba(239, 68, 68, 0.08)'
                      : '0 2px 6px rgba(0, 0, 0, 0.04)',
                    display: 'flex',
                    flexDirection: 'column',
                    transition: 'all 0.2s',
                  }}
                >
                  {/* Top Image Preview & Badges */}
                  <div
                    style={{
                      position: 'relative',
                      height: 180,
                      background: '#0f172a',
                      overflow: 'hidden',
                      cursor: 'pointer',
                    }}
                    onClick={() => setSelectedViolationModal(v)}
                    title="Click to inspect evidence"
                  >
                    {v.hasImage && v.image ? (
                      <img
                        src={v.image}
                        alt={v.violationType}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          transition: 'transform 0.3s ease',
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.04)')}
                        onMouseLeave={(e) => (e.currentTarget.style.transform = 'none')}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = '/samples/construction_crew_cam1.jpg';
                        }}
                      />
                    ) : (
                      <div
                        style={{
                          width: '100%',
                          height: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#94a3b8',
                          flexDirection: 'column',
                        }}
                      >
                        <Camera style={{ width: 32, height: 32 }} />
                        <span style={{ fontSize: 11, marginTop: 6 }}>Camera Frame Snapshot</span>
                      </div>
                    )}

                    {/* Top Overlay: Violation Type Pills */}
                    <div
                      style={{
                        position: 'absolute',
                        top: 10,
                        left: 10,
                        right: 88,
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: 4,
                        zIndex: 2,
                      }}
                    >
                      {(v.violations || [v.violationType]).map((viol, idx) => (
                        <div
                          key={idx}
                          style={{
                            background: 'rgba(15, 23, 42, 0.88)',
                            backdropFilter: 'blur(4px)',
                            color: '#ffffff',
                            padding: '3px 8px',
                            borderRadius: 14,
                            fontSize: 10,
                            fontWeight: 700,
                            display: 'flex',
                            alignItems: 'center',
                            gap: 4,
                            border: '1px solid rgba(239, 68, 68, 0.45)',
                            boxShadow: '0 2px 4px rgba(0,0,0,0.3)',
                          }}
                        >
                          <span>{getViolationTypeIcon(viol)}</span>
                          <span>{viol}</span>
                        </div>
                      ))}
                    </div>

                    {/* Top Right Overlay: Status Badge */}
                    <div style={{ position: 'absolute', top: 10, right: 10 }}>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                          fontSize: 10,
                          fontWeight: 800,
                          padding: '3px 8px',
                          borderRadius: 12,
                          textTransform: 'uppercase',
                          letterSpacing: '0.4px',
                          background:
                            v.status === 'Pending'
                              ? '#fef2f2'
                              : v.status === 'Reviewed'
                              ? '#fffbeb'
                              : '#ecfdf5',
                          color:
                            v.status === 'Pending'
                              ? '#dc2626'
                              : v.status === 'Reviewed'
                              ? '#d97706'
                              : '#059669',
                          border: `1px solid ${
                            v.status === 'Pending'
                              ? '#fecaca'
                              : v.status === 'Reviewed'
                              ? '#fde68a'
                              : '#a7f3d0'
                          }`,
                        }}
                      >
                        <span
                          style={{
                            width: 6,
                            height: 6,
                            borderRadius: '50%',
                            background:
                              v.status === 'Pending'
                                ? '#dc2626'
                                : v.status === 'Reviewed'
                                ? '#d97706'
                                : '#059669',
                          }}
                        />
                        {v.status}
                      </span>
                    </div>

                    {/* Bottom Overlay: Camera & AI Confidence */}
                    <div
                      style={{
                        position: 'absolute',
                        bottom: 0,
                        left: 0,
                        right: 0,
                        background: 'linear-gradient(to top, rgba(15, 23, 42, 0.85) 0%, transparent 100%)',
                        padding: '12px 10px 8px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        color: '#ffffff',
                        fontSize: 11,
                      }}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: '#e2e8f0' }}>
                        <Camera style={{ width: 12, height: 12 }} />
                        <span>{v.camera}</span>
                      </span>
                      <span
                        style={{
                          background: 'rgba(255, 255, 255, 0.22)',
                          padding: '1px 6px',
                          borderRadius: 10,
                          fontSize: 10,
                          fontWeight: 700,
                        }}
                      >
                        {v.confidence}% AI Confidence
                      </span>
                    </div>
                  </div>

                  {/* Card Content Body */}
                  <div style={{ padding: 14, flex: 1, display: 'flex', flexDirection: 'column' }}>
                    {/* Record ID & Date/Time */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                      <span style={{ fontSize: 11, fontWeight: 800, color: '#0284c7' }}>{v.id}</span>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                          fontSize: 11,
                          color: '#64748b',
                          fontWeight: 600,
                        }}
                      >
                        <Clock style={{ width: 11, height: 11, color: '#94a3b8' }} />
                        <span>{v.dateTime}</span>
                      </span>
                    </div>

                    {/* Violation Type Title */}
                    <h4 style={{ fontSize: 15, fontWeight: 800, color: '#0f172a', margin: '2px 0 6px' }}>
                      {v.violationType}
                    </h4>

                    {/* Detected PPE Status Badges (Accurate Check per Image) */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 5, margin: '4px 0 10px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap' }}>
                        <span style={{ fontSize: 9, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.4px', background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca', padding: '1px 5px', borderRadius: 4 }}>
                          Missing:
                        </span>
                        {(v.violations || [v.violationType]).map((item, idx) => (
                          <span
                            key={idx}
                            style={{
                              background: '#fff1f2',
                              color: '#e11d48',
                              border: '1px solid #fecdd3',
                              padding: '2px 7px',
                              borderRadius: 6,
                              fontSize: 10,
                              fontWeight: 700,
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 3,
                            }}
                          >
                            <span>{getViolationTypeIcon(item)}</span>
                            <span>{item}</span>
                          </span>
                        ))}
                      </div>

                      {v.compliantGear && v.compliantGear.length > 0 && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap' }}>
                          <span style={{ fontSize: 9, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.4px', background: '#ecfdf5', color: '#059669', border: '1px solid #a7f3d0', padding: '1px 5px', borderRadius: 4 }}>
                            Compliant:
                          </span>
                          {v.compliantGear.map((item, idx) => (
                            <span
                              key={idx}
                              style={{
                                background: '#f0fdf4',
                                color: '#16a34a',
                                border: '1px solid #bbf7d0',
                                padding: '2px 7px',
                                borderRadius: 6,
                                fontSize: 10,
                                fontWeight: 600,
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 3,
                              }}
                            >
                              <span>✓</span>
                              <span>{item}</span>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Location or Department */}
                    <div style={{ marginBottom: 10, display: 'flex', flexDirection: 'column', gap: 3 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, fontWeight: 700, color: '#1e293b' }}>
                        <MapPin style={{ width: 13, height: 13, color: '#dc2626', flexShrink: 0 }} />
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {v.location}
                        </span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: '#64748b', paddingLeft: 18 }}>
                        <Building style={{ width: 11, height: 11, color: '#64748b' }} />
                        <span>Dept: {v.department}</span>
                      </div>
                    </div>

                    {/* Description excerpt */}
                    <p style={{ fontSize: 11, color: '#475569', lineHeight: 1.45, margin: 0, marginBottom: 10, flex: 1 }}>
                      {v.description}
                    </p>

                    {/* Bottom Status Lifecycle Updater & Action */}
                    <div
                      style={{
                        paddingTop: 10,
                        borderTop: '1px solid #f1f5f9',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 8,
                      }}
                    >
                      {/* Interactive Status Dropdown Selector */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                        <span style={{ fontSize: 11, fontWeight: 700, color: '#64748b' }}>Status:</span>
                        <select
                          value={v.status}
                          onChange={(e) => handleUpdateViolationStatus(v.id, e.target.value)}
                          style={{
                            fontSize: 11,
                            fontWeight: 700,
                            padding: '3px 8px',
                            borderRadius: 6,
                            border: '1px solid #cbd5e1',
                            background:
                              v.status === 'Pending'
                                ? '#fef2f2'
                                : v.status === 'Reviewed'
                                ? '#fffbeb'
                                : '#ecfdf5',
                            color:
                              v.status === 'Pending'
                                ? '#dc2626'
                                : v.status === 'Reviewed'
                                ? '#d97706'
                                : '#059669',
                            cursor: 'pointer',
                            outline: 'none',
                          }}
                        >
                          <option value="Pending">Pending</option>
                          <option value="Reviewed">Reviewed</option>
                          <option value="Resolved">Resolved</option>
                        </select>
                      </div>

                      {/* Inspect Evidence Button */}
                      <button
                        onClick={() => setSelectedViolationModal(v)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                          background: '#f8fafc',
                          border: '1px solid #e2e8f0',
                          color: '#0284c7',
                          padding: '4px 9px',
                          borderRadius: 6,
                          fontSize: 11,
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        <Eye style={{ width: 12, height: 12 }} />
                        <span>Inspect Evidence</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ── Visual Analytics Graphs (At the End of Violation Monitoring) ── */}
        <div style={{ marginTop: 28, paddingTop: 20, borderTop: '1px solid #f1f5f9' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, flexWrap: 'wrap', gap: 8 }}>
            <h4 style={{ fontSize: 14, fontWeight: 800, color: '#0f172a', margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
              <BarChart3 style={{ width: 17, height: 17, color: '#dc2626' }} />
              <span>Violation Trends & Safety Analytics</span>
            </h4>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#64748b', background: '#f8fafc', border: '1px solid #e2e8f0', padding: '3px 8px', borderRadius: 6 }}>
              Telemetry Visuals • Real-time AI Distribution
            </span>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))',
              gap: 16,
            }}
          >
            {/* Graph 1: Violation Types Distribution (Bar Chart) */}
            <div
              style={{
                background: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: 14,
                padding: '16px 18px',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.03)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 28, height: 28, borderRadius: 8, background: '#fef2f2', color: '#ef4444', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <HardHat style={{ width: 15, height: 15 }} />
                  </div>
                  <div>
                    <h4 style={{ fontSize: 13, fontWeight: 800, color: '#0f172a', margin: 0 }}>
                      Violations by PPE Category
                    </h4>
                    <span style={{ fontSize: 10, color: '#64748b' }}>Frequency by safety gear classification</span>
                  </div>
                </div>
                <span style={{ fontSize: 10, fontWeight: 700, color: '#ef4444', background: '#fef2f2', border: '1px solid #fecaca', padding: '2px 7px', borderRadius: 6 }}>
                  {violationStats.total} Total
                </span>
              </div>

              <div style={{ width: '100%', height: 165 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={violationAnalyticsData.typeChartData} margin={{ top: 8, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="shortName" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                    <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} allowDecimals={false} />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const d = payload[0].payload;
                          return (
                            <div style={{ background: '#ffffff', border: `1px solid ${d.color}`, borderRadius: 8, padding: '6px 10px', fontSize: 11, boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}>
                              <div style={{ fontWeight: 800, color: d.color }}>{d.name}</div>
                              <div style={{ color: '#0f172a', fontWeight: 700 }}>Breaches: {d.count}</div>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Bar dataKey="count" radius={[5, 5, 0, 0]}>
                      {violationAnalyticsData.typeChartData.map((entry, index) => (
                        <Cell key={`bar-type-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid #f8fafc', paddingTop: 8, marginTop: 4, fontSize: 10, color: '#64748b' }}>
                <span>Top Breach: {violationAnalyticsData.typeChartData.reduce((p, c) => (c.count > p.count ? c : p), violationAnalyticsData.typeChartData[0]).name}</span>
                <span style={{ color: '#ef4444', fontWeight: 700 }}>🚨 OSHA Flagged</span>
              </div>
            </div>

            {/* Graph 2: Zone Violation Donut Chart */}
            <div
              style={{
                background: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: 14,
                padding: '16px 18px',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.03)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 28, height: 28, borderRadius: 8, background: '#fffbeb', color: '#f59e0b', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <PieChartIcon style={{ width: 15, height: 15 }} />
                  </div>
                  <div>
                    <h4 style={{ fontSize: 13, fontWeight: 800, color: '#0f172a', margin: 0 }}>
                      Violations by Jobsite Zone
                    </h4>
                    <span style={{ fontSize: 10, color: '#64748b' }}>Spatial risk concentration</span>
                  </div>
                </div>
                <span style={{ fontSize: 10, fontWeight: 700, color: '#f59e0b', background: '#fffbeb', border: '1px solid #fde68a', padding: '2px 7px', borderRadius: 6 }}>
                  4 Zones
                </span>
              </div>

              <div style={{ width: '100%', height: 165, position: 'relative' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={violationAnalyticsData.zoneChartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={66}
                      paddingAngle={4}
                      dataKey="count"
                    >
                      {violationAnalyticsData.zoneChartData.map((entry, index) => (
                        <Cell key={`zone-pie-${index}`} fill={entry.color} stroke="#ffffff" strokeWidth={2} />
                      ))}
                    </Pie>
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const d = payload[0].payload;
                          return (
                            <div style={{ background: '#ffffff', border: `1px solid ${d.color}`, borderRadius: 8, padding: '6px 10px', fontSize: 11, boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}>
                              <div style={{ fontWeight: 800, color: d.color }}>{d.name}</div>
                              <div style={{ color: '#0f172a', fontWeight: 700 }}>Breaches: {d.count} ({d.value}%)</div>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>

                {/* Donut Center Count */}
                <div
                  style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    textAlign: 'center',
                    pointerEvents: 'none',
                  }}
                >
                  <div style={{ fontSize: 18, fontWeight: 900, color: '#0f172a' }}>{violationStats.total}</div>
                  <div style={{ fontSize: 8, color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Breaches</div>
                </div>
              </div>

              {/* Mini Legend */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, borderTop: '1px solid #f8fafc', paddingTop: 8, marginTop: 4 }}>
                {violationAnalyticsData.zoneChartData.map((z, idx) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 10, color: '#475569', fontWeight: 600 }}>
                    <span style={{ width: 8, height: 8, borderRadius: 2, background: z.color, flexShrink: 0 }} />
                    <span className="truncate">{z.shortName}: {z.count}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Graph 3: Detection vs Resolution Velocity (Area Chart) */}
            <div
              style={{
                background: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: 14,
                padding: '16px 18px',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.03)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 28, height: 28, borderRadius: 8, background: '#ecfdf5', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <TrendingUp style={{ width: 15, height: 15 }} />
                  </div>
                  <div>
                    <h4 style={{ fontSize: 13, fontWeight: 800, color: '#0f172a', margin: 0 }}>
                      Incident Resolution Velocity
                    </h4>
                    <span style={{ fontSize: 10, color: '#64748b' }}>Detected vs Cleared lifecycle</span>
                  </div>
                </div>
                <span style={{ fontSize: 10, fontWeight: 700, color: '#10b981', background: '#ecfdf5', border: '1px solid #a7f3d0', padding: '2px 7px', borderRadius: 6 }}>
                  {violationStats.resolved} Cleared
                </span>
              </div>

              <div style={{ width: '100%', height: 165 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={violationAnalyticsData.timelineData} margin={{ top: 8, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="vioDetectedGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#ef4444" stopOpacity={0.35} />
                        <stop offset="100%" stopColor="#ef4444" stopOpacity={0.0} />
                      </linearGradient>
                      <linearGradient id="vioResolvedGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#10b981" stopOpacity={0.35} />
                        <stop offset="100%" stopColor="#10b981" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="time" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                    <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} allowDecimals={false} />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const d = payload[0].payload;
                          return (
                            <div style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: 8, padding: '6px 10px', fontSize: 11, boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}>
                              <div style={{ fontWeight: 800, color: '#0f172a', marginBottom: 2 }}>Time: {d.time}</div>
                              <div style={{ color: '#ef4444', fontWeight: 700 }}>Total Breaches: {d.detected}</div>
                              <div style={{ color: '#10b981', fontWeight: 700 }}>Resolved: {d.resolved}</div>
                              <div style={{ color: '#f59e0b' }}>Pending: {d.pending}</div>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Area type="monotone" dataKey="detected" stroke="#ef4444" strokeWidth={2} fillOpacity={1} fill="url(#vioDetectedGrad)" dot={{ r: 3, fill: '#ef4444' }} />
                    <Area type="monotone" dataKey="resolved" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#vioResolvedGrad)" dot={{ r: 3, fill: '#10b981' }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid #f8fafc', paddingTop: 8, marginTop: 4, fontSize: 10 }}>
                <span style={{ color: '#ef4444', display: 'flex', alignItems: 'center', gap: 4, fontWeight: 600 }}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#ef4444' }} />
                  Detected ({violationStats.total})
                </span>
                <span style={{ color: '#10b981', display: 'flex', alignItems: 'center', gap: 4, fontWeight: 600 }}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#10b981' }} />
                  Resolved ({Math.round((violationStats.resolved / (violationStats.total || 1)) * 100)}% Rate)
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── 6. Live Active Camera Streams Grid with Multi-Color Zones ────── */}
      <div
        style={{
          background: '#ffffff',
          border: '1px solid #e2e8f0',
          borderRadius: 16,
          padding: 20,
          boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
          <h4 style={{ fontSize: 15, fontWeight: 700, color: '#0f172a', margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Video style={{ width: 18, height: 18, color: '#0284c7' }} />
            <span>Active Live CCTV Camera Feeds (4 Streams)</span>
          </h4>
          <button
            onClick={() => onNavigate && onNavigate('video_detect')}
            style={{
              background: '#f0f9ff',
              border: '1px solid #bae6fd',
              color: '#0284c7',
              borderRadius: 8,
              padding: '6px 14px',
              fontSize: 12,
              fontWeight: 700,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = '#e0f2fe')}
            onMouseLeave={(e) => (e.currentTarget.style.background = '#f0f9ff')}
          >
            <span>Open Multi-Camera Wall</span>
            <ArrowRight style={{ width: 13, height: 13 }} />
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
          {[
            { id: 'CAM-01', name: 'Tower Crane 1', zone: 'Zone A', workers: 16, status: 'Online • 30 FPS', color: '#10b981', border: '#a7f3d0' },
            { id: 'CAM-02', name: 'Scaffolding West', zone: 'Zone B', workers: 11, status: 'Online • 30 FPS', color: '#06b6d4', border: '#a5f3fc' },
            { id: 'CAM-03', name: 'Excavation Pit', zone: 'Zone C', workers: 9, status: 'Online • 30 FPS', color: '#f59e0b', border: '#fde68a' },
            { id: 'CAM-04', name: 'Loading Bay', zone: 'Zone D', workers: 6, status: 'Online • 30 FPS', color: '#ec4899', border: '#fbcfe8' },
          ].map((cam, i) => (
            <div
              key={i}
              onClick={() => onNavigate && onNavigate('video_detect')}
              style={{
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderLeft: `4px solid ${cam.color}`,
                borderRadius: 12,
                padding: '12px 14px',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#ffffff';
                e.currentTarget.style.borderColor = cam.color;
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.06)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = '#f8fafc';
                e.currentTarget.style.borderColor = '#e2e8f0';
                e.currentTarget.style.borderLeft = `4px solid ${cam.color}`;
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ fontSize: 11, fontWeight: 800, color: cam.color, background: '#ffffff', border: `1px solid ${cam.border}`, padding: '1px 6px', borderRadius: 4 }}>
                  {cam.id}
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 10, color: cam.color, fontWeight: 700 }}>
                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: cam.color, display: 'inline-block' }} />
                  {cam.status}
                </span>
              </div>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#0f172a' }}>{cam.name}</div>
              <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>
                {cam.zone} • {cam.workers} Active Workers
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Inspection Evidence Modal for Violation Monitoring ──────────── */}
      {selectedViolationModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.7)',
            backdropFilter: 'blur(5px)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
          }}
          onClick={() => setSelectedViolationModal(null)}
        >
          <div
            style={{
              background: '#ffffff',
              borderRadius: 20,
              maxWidth: 820,
              width: '100%',
              maxHeight: '90vh',
              overflowY: 'auto',
              boxShadow: '0 20px 50px rgba(0, 0, 0, 0.3)',
              position: 'relative',
              animation: 'fadeIn 0.2s ease-out',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div
              style={{
                padding: '18px 24px',
                borderBottom: '1px solid #e2e8f0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 10,
                    background: '#fef2f2',
                    color: '#dc2626',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <ShieldAlert style={{ width: 22, height: 22 }} />
                </div>
                <div>
                  <h3 style={{ fontSize: 17, fontWeight: 800, color: '#0f172a', margin: 0 }}>
                    {selectedViolationModal.id} — {selectedViolationModal.violationType}
                  </h3>
                  <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
                    Captured by {selectedViolationModal.camera} • {selectedViolationModal.dateTime}
                  </div>
                </div>
              </div>

              <button
                onClick={() => setSelectedViolationModal(null)}
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  background: '#f1f5f9',
                  border: 'none',
                  color: '#64748b',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <X style={{ width: 18, height: 18 }} />
              </button>
            </div>

            {/* Modal Body */}
            <div style={{ padding: 22 }}>
              {/* Detected Image View with Bounding Boxes */}
              <div
                style={{
                  position: 'relative',
                  width: '100%',
                  height: 340,
                  background: '#020617',
                  borderRadius: 14,
                  overflow: 'hidden',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 18,
                }}
              >
                {selectedViolationModal.hasImage && selectedViolationModal.image ? (
                  <img
                    src={selectedViolationModal.image}
                    alt={selectedViolationModal.violationType}
                    style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                  />
                ) : (
                  <div style={{ color: '#94a3b8', textAlign: 'center' }}>
                    <Camera style={{ width: 44, height: 44, margin: '0 auto 8px' }} />
                    <p style={{ margin: 0 }}>No Snapshot Available</p>
                  </div>
                )}

                {/* Simulated Bounding Box Overlays */}
                {selectedViolationModal.boxes &&
                  selectedViolationModal.boxes.map((b, i) => (
                    <div
                      key={i}
                      style={{
                        position: 'absolute',
                        top: b.top,
                        left: b.left,
                        width: b.width,
                        height: b.height,
                        border: b.pass ? '2px solid #10b981' : '2px dashed #ef4444',
                        background: b.pass ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.25)',
                        borderRadius: 4,
                        pointerEvents: 'none',
                      }}
                    >
                      <span
                        style={{
                          position: 'absolute',
                          top: -18,
                          left: 0,
                          background: b.pass ? '#10b981' : '#ef4444',
                          color: '#ffffff',
                          fontSize: 10,
                          fontWeight: 800,
                          padding: '1px 5px',
                          borderRadius: 3,
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {b.label}
                      </span>
                    </div>
                  ))}
              </div>

              {/* Comprehensive PPE Audit Findings */}
              <div
                style={{
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: 14,
                  padding: 16,
                  marginBottom: 16,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10, flexWrap: 'wrap', gap: 6 }}>
                  <div style={{ fontSize: 12, fontWeight: 800, color: '#0f172a', textTransform: 'uppercase', letterSpacing: '0.4px', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <ShieldAlert style={{ width: 16, height: 16, color: '#dc2626' }} />
                    <span>Neural AI PPE Detection Audit</span>
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 700, color: '#64748b', background: '#ffffff', border: '1px solid #cbd5e1', padding: '2px 8px', borderRadius: 6 }}>
                    {selectedViolationModal.confidence}% Model Precision
                  </span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 }}>
                  {/* Missing Violations List */}
                  <div style={{ background: '#fff1f2', border: '1px solid #fecdd3', borderRadius: 10, padding: 12 }}>
                    <div style={{ fontSize: 11, fontWeight: 800, color: '#dc2626', textTransform: 'uppercase', letterSpacing: '0.3px', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 5 }}>
                      <span>⚠️ Detected Missing PPE ({selectedViolationModal.violations?.length || 1})</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      {(selectedViolationModal.violations || [selectedViolationModal.violationType]).map((item, idx) => (
                        <div key={idx} style={{ fontSize: 12, fontWeight: 700, color: '#9f1239', display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span style={{ fontSize: 14 }}>{getViolationTypeIcon(item)}</span>
                          <span>{item} (NON-COMPLIANT)</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Compliant Gear List */}
                  <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 10, padding: 12 }}>
                    <div style={{ fontSize: 11, fontWeight: 800, color: '#059669', textTransform: 'uppercase', letterSpacing: '0.3px', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 5 }}>
                      <span>✓ Verified Compliant Gear ({selectedViolationModal.compliantGear?.length || 0})</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      {selectedViolationModal.compliantGear && selectedViolationModal.compliantGear.length > 0 ? (
                        selectedViolationModal.compliantGear.map((item, idx) => (
                          <div key={idx} style={{ fontSize: 12, fontWeight: 600, color: '#166534', display: 'flex', alignItems: 'center', gap: 6 }}>
                            <span style={{ fontWeight: 800, color: '#10b981' }}>✓</span>
                            <span>{item}</span>
                          </div>
                        ))
                      ) : (
                        <div style={{ fontSize: 12, color: '#dc2626', fontWeight: 700 }}>
                          No compliant gear detected — Critical site evacuation required!
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Description */}
                <div style={{ marginTop: 12, paddingTop: 10, borderTop: '1px solid #e2e8f0', fontSize: 12, color: '#334155', lineHeight: 1.5 }}>
                  <strong style={{ color: '#0f172a' }}>Incident Log:</strong> {selectedViolationModal.description}
                </div>
              </div>

              {/* Two Column Inspection Details */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 14, marginBottom: 14 }}>
                <div style={{ background: '#f8fafc', padding: 14, borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', marginBottom: 8 }}>
                    Detection Metadata
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <div><strong style={{ color: '#0f172a' }}>Violation Type:</strong> {selectedViolationModal.violationType}</div>
                    <div><strong style={{ color: '#0f172a' }}>Detection Time:</strong> {selectedViolationModal.dateTime}</div>
                    <div><strong style={{ color: '#0f172a' }}>Location:</strong> {selectedViolationModal.location}</div>
                    <div><strong style={{ color: '#0f172a' }}>Department:</strong> {selectedViolationModal.department}</div>
                  </div>
                </div>

                <div style={{ background: '#f8fafc', padding: 14, borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', marginBottom: 8 }}>
                    AI Telemetry & Compliance
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <div><strong style={{ color: '#0f172a' }}>Neural Confidence:</strong> {selectedViolationModal.confidence}%</div>
                    <div><strong style={{ color: '#0f172a' }}>Monitored Personnel:</strong> {selectedViolationModal.worker}</div>
                    <div><strong style={{ color: '#0f172a' }}>Standard Rule:</strong> {selectedViolationModal.oshaRule}</div>
                    <div>
                      <strong style={{ color: '#0f172a' }}>Current Status:</strong>{' '}
                      <span
                        style={{
                          fontWeight: 800,
                          color:
                            selectedViolationModal.status === 'Pending'
                              ? '#dc2626'
                              : selectedViolationModal.status === 'Reviewed'
                              ? '#d97706'
                              : '#059669',
                        }}
                      >
                        {selectedViolationModal.status}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Status Update Buttons inside modal */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, paddingTop: 12, borderTop: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: '#475569' }}>Change Status:</span>
                  <button
                    onClick={() => handleUpdateViolationStatus(selectedViolationModal.id, 'Pending')}
                    style={{
                      background: selectedViolationModal.status === 'Pending' ? '#dc2626' : '#f1f5f9',
                      color: selectedViolationModal.status === 'Pending' ? '#ffffff' : '#475569',
                      border: 'none',
                      padding: '6px 12px',
                      borderRadius: 8,
                      fontSize: 12,
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    Pending
                  </button>
                  <button
                    onClick={() => handleUpdateViolationStatus(selectedViolationModal.id, 'Reviewed')}
                    style={{
                      background: selectedViolationModal.status === 'Reviewed' ? '#d97706' : '#f1f5f9',
                      color: selectedViolationModal.status === 'Reviewed' ? '#ffffff' : '#475569',
                      border: 'none',
                      padding: '6px 12px',
                      borderRadius: 8,
                      fontSize: 12,
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    Reviewed
                  </button>
                  <button
                    onClick={() => handleUpdateViolationStatus(selectedViolationModal.id, 'Resolved')}
                    style={{
                      background: selectedViolationModal.status === 'Resolved' ? '#059669' : '#f1f5f9',
                      color: selectedViolationModal.status === 'Resolved' ? '#ffffff' : '#475569',
                      border: 'none',
                      padding: '6px 12px',
                      borderRadius: 8,
                      fontSize: 12,
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    Resolved ✓
                  </button>
                </div>

                <button
                  onClick={() => setSelectedViolationModal(null)}
                  style={{
                    background: '#0f172a',
                    color: '#ffffff',
                    border: 'none',
                    padding: '8px 18px',
                    borderRadius: 8,
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  Close Inspection
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
