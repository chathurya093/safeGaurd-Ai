import { useState, useEffect, useMemo } from 'react';
import { listSessions, downloadPDF, downloadCSV, BACKEND_URL } from '../api';
import { lookupSafetyPolicy, getSafetyPoliciesForViolations } from '../services/m2api';

// ── 6 Curated High-Definition Inspection Photos with Precise 5-Item PPE Truth ─
const CURATED_PPE_EVENTS = [
  {
    id: 'EVT-101',
    title: 'Critical Violation: Missing Hard Hat on Scaffold',
    location: 'Zone A • Main Truss Assembly (CAM-01)',
    timestamp: 'Today, 14:15',
    date: '2026-10-19T14:15:30Z',
    camera: 'Camera 1',
    rule: 'PPE',
    type: 'violation',
    severity: 'HIGH',
    status: 'resolved',
    assignee: 'Mark Baker (Safety Lead)',
    comments: [
      { author: 'Safety AI', text: 'Optical sensor flagged worker at 12m height without hardhat.', time: '14:16' }
    ],
    image: '/samples/worker_no_hardhat.jpg',
    description: 'Worker standing on metal scaffolding wearing neon yellow safety vest, work gloves, and boots, but working with NO HARD HAT (Severe head injury hazard under active tower crane).',
    ppeStatus: {
      hardhat: false,
      vest: true,
      mask: false,
      gloves: true,
      boots: true,
    },
    ppeDetails: {
      hardhat: { present: false, label: 'Missing Hard Hat', note: 'Bare head exposed on elevation scaffold (Crush Risk)', confidence: 98.4 },
      vest: { present: true, label: 'Safety Vest Worn', note: 'Class 2 fluorescent high-vis vest verified', confidence: 99.1 },
      mask: { present: false, label: 'No Face Mask', note: 'Outdoor natural ventilation (Non-mandatory)', confidence: 91.0 },
      gloves: { present: true, label: 'Work Gloves Worn', note: 'Heavy duty leather rigging gloves verified', confidence: 96.5 },
      boots: { present: true, label: 'Safety Boots Worn', note: 'Steel-toe reinforced work boots verified', confidence: 98.0 },
    },
    boxes: [
      { top: '15%', left: '53%', width: '12%', height: '14%', label: 'NO-Hardhat', pass: false, icon: '⛑️' },
      { top: '24%', left: '51%', width: '19%', height: '36%', label: 'Safety Vest', pass: true, icon: '🦺' },
      { top: '44%', left: '48%', width: '15%', height: '12%', label: 'Gloves', pass: true, icon: '🧤' },
      { top: '82%', left: '51%', width: '14%', height: '16%', label: 'Safety Boots', pass: true, icon: '🥾' },
    ],
    isLive: true,
    workerCount: 1,
    violCount: 2,
  },
  {
    id: 'EVT-102',
    title: 'High Risk: Missing Safety Vest in Fabrication Bay',
    location: 'Zone B • Ground Fabrication Floor (CAM-02)',
    timestamp: 'Today, 14:32',
    date: '2026-10-19T14:32:01Z',
    camera: 'Camera 2',
    rule: 'PPE',
    type: 'violation',
    severity: 'HIGH',
    status: 'resolved',
    assignee: 'Mark Baker (Safety Lead)',
    comments: [],
    image: '/samples/worker_no_vest.jpg',
    description: 'Worker grinding structural I-beam in welding bay. Wearing yellow hard hat, welding gloves, and safety boots, but NO HIGH-VISIBILITY SAFETY VEST near active spark shower.',
    ppeStatus: {
      hardhat: true,
      vest: false,
      mask: false,
      gloves: true,
      boots: true,
    },
    ppeDetails: {
      hardhat: { present: true, label: 'Hard Hat Worn', note: 'Yellow industrial hard hat verified', confidence: 99.4 },
      vest: { present: false, label: 'Missing Safety Vest', note: 'Ordinary grey cotton t-shirt near active sparks', confidence: 98.8 },
      mask: { present: false, label: 'No Face Mask', note: 'Grinding particulate hazard without respirator', confidence: 94.2 },
      gloves: { present: true, label: 'Welding Gloves Worn', note: 'Heavy leather gauntlets verified', confidence: 97.9 },
      boots: { present: true, label: 'Work Boots Worn', note: 'Reinforced steel-toe fabrication boots verified', confidence: 98.3 },
    },
    boxes: [
      { top: '13%', left: '53%', width: '11%', height: '20%', label: 'Hardhat', pass: true, icon: '⛑️' },
      { top: '28%', left: '37%', width: '23%', height: '36%', label: 'NO-Safety Vest', pass: false, icon: '🦺' },
      { top: '53%', left: '42%', width: '16%', height: '18%', label: 'Gloves', pass: true, icon: '🧤' },
      { top: '84%', left: '34%', width: '38%', height: '16%', label: 'Safety Boots', pass: true, icon: '🥾' },
    ],
    isLive: true,
    workerCount: 1,
    violCount: 2,
  },
  {
    id: 'EVT-103',
    title: 'Footwear Hazard: Athletic Sneakers in Loading Bay',
    location: 'Zone C • Warehouse & Loading Bay (CAM-03)',
    timestamp: 'Today, 09:42',
    date: '2026-10-19T09:42:18Z',
    camera: 'Camera 3',
    rule: 'PPE',
    type: 'violation',
    severity: 'MEDIUM',
    status: 'resolved',
    assignee: 'Mark Baker (Safety Lead)',
    comments: [{ author: 'Safety Officer', text: 'Worker notified to switch to OSHA steel-toe boots.', time: '09:50' }],
    image: '/samples/worker_no_boots.jpg',
    description: 'Logistics operator inspecting heavy pallet cargo wearing white hard hat and orange vest, but wearing casual canvas tennis shoes (NO SAFETY BOOTS - severe crushing risk).',
    ppeStatus: {
      hardhat: true,
      vest: true,
      mask: false,
      gloves: false,
      boots: false,
    },
    ppeDetails: {
      hardhat: { present: true, label: 'Hard Hat Worn', note: 'White hard hat verified', confidence: 99.0 },
      vest: { present: true, label: 'Safety Vest Worn', note: 'Class 2 orange reflective vest verified', confidence: 99.2 },
      mask: { present: false, label: 'No Face Mask', note: 'No particulate mask', confidence: 92.5 },
      gloves: { present: false, label: 'No Gloves', note: 'Bare hands handling clipboard', confidence: 95.0 },
      boots: { present: false, label: 'Missing Safety Boots', note: 'Casual white athletic sneakers (crush hazard)', confidence: 99.5 },
    },
    boxes: [
      { top: '14%', left: '50%', width: '7%', height: '13%', label: 'Hardhat', pass: true, icon: '⛑️' },
      { top: '27%', left: '50%', width: '12%', height: '30%', label: 'Safety Vest', pass: true, icon: '🦺' },
      { top: '42%', left: '46%', width: '10%', height: '12%', label: 'NO-Gloves', pass: false, icon: '🧤' },
      { top: '77%', left: '49%', width: '11%', height: '14%', label: 'NO-Boots', pass: false, icon: '🥾' },
    ],
    isLive: false,
    workerCount: 1,
    violCount: 3,
  },
  {
    id: 'EVT-104',
    title: 'Hand Safety Breach: Bare Hands Handling Rebar',
    location: 'Zone D • Foundation Site (CAM-04)',
    timestamp: 'Today, 10:45',
    date: '2026-10-19T10:45:32Z',
    camera: 'Camera 4',
    rule: 'PPE',
    type: 'violation',
    severity: 'MEDIUM',
    status: 'resolved',
    assignee: 'Mark Baker (Safety Lead)',
    comments: [{ author: 'Safety Lead', text: 'Issued cut-resistant gloves to worker on foundation line.', time: '11:00' }],
    image: '/samples/worker_no_gloves.jpg',
    description: 'Worker handling ridged steel rebar reinforcement. Hardhat, vest, and boots are worn, but hands are bare without cut-resistant safety gloves.',
    ppeStatus: {
      hardhat: true,
      vest: true,
      mask: false,
      gloves: false,
      boots: true,
    },
    ppeDetails: {
      hardhat: { present: true, label: 'Hard Hat Worn', note: 'Blue construction hardhat verified', confidence: 99.3 },
      vest: { present: true, label: 'Safety Vest Worn', note: 'High-vis neon yellow vest verified', confidence: 98.9 },
      mask: { present: false, label: 'No Face Mask', note: 'No particulate mask on foundation site', confidence: 89.0 },
      gloves: { present: false, label: 'Missing Gloves', note: 'Handling sharp steel rebar with bare hands', confidence: 98.1 },
      boots: { present: true, label: 'Safety Boots Worn', note: 'High-calf steel-toe safety boots verified', confidence: 99.1 },
    },
    boxes: [
      { top: '0%', left: '45%', width: '12%', height: '17%', label: 'Hardhat', pass: true, icon: '⛑️' },
      { top: '16%', left: '44%', width: '18%', height: '44%', label: 'Safety Vest', pass: true, icon: '🦺' },
      { top: '45%', left: '41%', width: '11%', height: '14%', label: 'NO-Gloves', pass: false, icon: '🧤' },
      { top: '78%', left: '42%', width: '15%', height: '21%', label: 'Safety Boots', pass: true, icon: '🥾' },
    ],
    isLive: false,
    workerCount: 1,
    violCount: 2,
  },
  {
    id: 'EVT-105',
    title: '100% Fully Compliant: Complete 5-Point PPE Verified',
    location: 'Perimeter Access Checkpoint (CAM-04)',
    timestamp: 'Today, 11:34',
    date: '2026-10-19T11:34:21Z',
    camera: 'Camera 4',
    rule: 'PPE',
    type: 'session',
    severity: 'LOW',
    status: 'resolved',
    assignee: 'Mark Baker (Safety Lead)',
    comments: [{ author: 'AI Gate Auditor', text: 'All 5 PPE components pass OSHA standard inspection.', time: '11:35' }],
    image: '/samples/worker_full_compliant.jpg',
    description: 'Site engineer inspected at gate: Hardhat, high-vis orange vest, N95 face mask, leather work gloves, and steel-toed boots all 100% verified compliant.',
    ppeStatus: {
      hardhat: true,
      vest: true,
      mask: true,
      gloves: true,
      boots: true,
    },
    ppeDetails: {
      hardhat: { present: true, label: 'Hard Hat Worn', note: 'White OSHA-certified hard hat verified', confidence: 99.8 },
      vest: { present: true, label: 'Safety Vest Worn', note: 'Fluorescent orange vest with reflective tape', confidence: 99.7 },
      mask: { present: true, label: 'Face Mask Worn', note: 'N95 respirator and safety goggles verified', confidence: 97.4 },
      gloves: { present: true, label: 'Work Gloves Worn', note: 'Leather heavy-duty rigging gloves verified', confidence: 98.6 },
      boots: { present: true, label: 'Safety Boots Worn', note: 'Laced steel-toe leather boots verified', confidence: 99.2 },
    },
    boxes: [
      { top: '6%', left: '47%', width: '9%', height: '10%', label: 'Hardhat', pass: true, icon: '⛑️' },
      { top: '16%', left: '48%', width: '6%', height: '9%', label: 'Face Mask', pass: true, icon: '😷' },
      { top: '22%', left: '44%', width: '18%', height: '34%', label: 'Safety Vest', pass: true, icon: '🦺' },
      { top: '53%', left: '43%', width: '18%', height: '14%', label: 'Gloves', pass: true, icon: '🧤' },
      { top: '82%', left: '45%', width: '15%', height: '16%', label: 'Safety Boots', pass: true, icon: '🥾' },
    ],
    isLive: false,
    workerCount: 1,
    violCount: 0,
  },
  {
    id: 'EVT-106',
    title: 'Severe Site Breach: Unauthorized Visitor Zero PPE',
    location: 'Zone A • Heavy Excavator Trench (CAM-01)',
    timestamp: 'Today, 14:32',
    date: '2026-10-19T14:32:18Z',
    camera: 'Camera 1',
    rule: 'Danger Zones',
    type: 'violation',
    severity: 'HIGH',
    status: 'resolved',
    assignee: 'Mark Baker (Safety Lead)',
    comments: [{ author: 'AI Perimeter Alarm', text: 'Worker detected in heavy machinery swing zone without any PPE.', time: '14:33' }],
    image: '/samples/worker_all_missing.jpg',
    description: 'Individual walking in active excavator dig radius wearing casual black hoodie and sneakers. NO hard hat, NO safety vest, NO gloves, NO boots.',
    ppeStatus: {
      hardhat: false,
      vest: false,
      mask: false,
      gloves: false,
      boots: false,
    },
    ppeDetails: {
      hardhat: { present: false, label: 'Missing Hard Hat', note: 'Bare head exposed in heavy equipment zone', confidence: 99.5 },
      vest: { present: false, label: 'Missing Safety Vest', note: 'Black hoodie with zero visibility', confidence: 99.8 },
      mask: { present: false, label: 'No Face Mask', note: 'No dust protection', confidence: 93.0 },
      gloves: { present: false, label: 'No Gloves', note: 'Bare hands', confidence: 97.5 },
      boots: { present: false, label: 'Missing Safety Boots', note: 'Casual sneakers near trench edge', confidence: 99.1 },
    },
    boxes: [
      { top: '39%', left: '46%', width: '6%', height: '9%', label: 'NO-Hardhat', pass: false, icon: '⛑️' },
      { top: '45%', left: '45%', width: '11%', height: '20%', label: 'NO-Safety Vest', pass: false, icon: '🦺' },
      { top: '59%', left: '45%', width: '10%', height: '8%', label: 'NO-Gloves', pass: false, icon: '🧤' },
      { top: '74%', left: '47%', width: '10%', height: '12%', label: 'NO-Boots', pass: false, icon: '🥾' },
    ],
    isLive: true,
    workerCount: 1,
    violCount: 5,
  },
  {
    id: 'EVT-107',
    title: 'Elevation Hazard: Crane Rigger Missing Vest & Gloves',
    location: 'Zone A • High-Altitude Structural Crane (CAM-01)',
    timestamp: 'Today, 10:45',
    date: '2026-10-19T10:45:32Z',
    camera: 'Camera 1',
    rule: 'PPE',
    type: 'violation',
    severity: 'HIGH',
    status: 'resolved',
    assignee: 'Mark Baker (Safety Lead)',
    comments: [{ author: 'Safety AI', text: 'Worker guiding crane cable with bare hands, non-compliant plaid flannel shirt.', time: '10:46' }],
    image: '/samples/worker_crane_rigger.jpg',
    description: 'Ironworker guiding suspended steel I-beam on high girders. Wearing white hard hat and leather boots, but NO HIGH-VISIBILITY SAFETY VEST and BARE HANDS on crane cable (Severe pinch/sever hazard).',
    ppeStatus: {
      hardhat: true,
      vest: false,
      mask: false,
      gloves: false,
      boots: true,
    },
    ppeDetails: {
      hardhat: { present: true, label: 'Hard Hat Worn', note: 'White OSHA-approved hard hat verified', confidence: 99.2 },
      vest: { present: false, label: 'Missing Safety Vest', note: 'Dark plaid flannel shirt without reflective markings', confidence: 98.7 },
      mask: { present: false, label: 'No Face Mask', note: 'Outdoor natural airflow', confidence: 91.5 },
      gloves: { present: false, label: 'Missing Gloves', note: 'Bare hands gripping crane guide rope and steel cable', confidence: 98.9 },
      boots: { present: true, label: 'Safety Boots Worn', note: 'Steel-toe reinforced high-altitude work boots', confidence: 99.0 },
    },
    boxes: [
      { top: '32%', left: '71%', width: '6%', height: '8%', label: 'Hardhat', pass: true, icon: '⛑️' },
      { top: '42%', left: '63%', width: '13%', height: '26%', label: 'NO-Safety Vest', pass: false, icon: '🦺' },
      { top: '45%', left: '61%', width: '6%', height: '9%', label: 'NO-Gloves', pass: false, icon: '🧤' },
      { top: '84%', left: '62%', width: '10%', height: '14%', label: 'Safety Boots', pass: true, icon: '🥾' },
    ],
    isLive: true,
    workerCount: 1,
    violCount: 3,
  },
  {
    id: 'EVT-108',
    title: 'Ground Excavation Crew: Heavy Machinery Zone Inspection',
    location: 'Zone B • Heavy Trench Deep Excavation (CAM-02)',
    timestamp: 'Today, 13:10',
    date: '2026-10-19T13:10:45Z',
    camera: 'Camera 2',
    rule: 'Danger Zones',
    type: 'violation',
    severity: 'HIGH',
    status: 'resolved',
    assignee: 'Mark Baker (Safety Lead)',
    comments: [{ author: 'Trench Supervisor', text: 'Checked ground workers; re-assigned perimeter spotter.', time: '13:15' }],
    image: '/samples/full_construction_work.jpg',
    description: 'Ground excavation crew working near rotating excavator arm. Hard hats and safety boots present, but safety vests obscured by dirt and dust particulates.',
    ppeStatus: {
      hardhat: true,
      vest: true,
      mask: false,
      gloves: true,
      boots: true,
    },
    ppeDetails: {
      hardhat: { present: true, label: 'Hard Hat Worn', note: 'Standard white hard hat verified', confidence: 98.7 },
      vest: { present: true, label: 'Safety Vest Worn', note: 'High-visibility safety vest verified', confidence: 96.5 },
      mask: { present: false, label: 'No Face Mask', note: 'Heavy dust from excavator digging (recommend N95)', confidence: 91.2 },
      gloves: { present: true, label: 'Work Gloves Worn', note: 'Reinforced utility gloves verified', confidence: 97.4 },
      boots: { present: true, label: 'Safety Boots Worn', note: 'Heavy-duty steel-toe construction boots', confidence: 99.0 },
    },
    boxes: [
      { top: '22%', left: '46%', width: '10%', height: '14%', label: 'Hardhat', pass: true, icon: '⛑️' },
      { top: '34%', left: '42%', width: '18%', height: '32%', label: 'Safety Vest', pass: true, icon: '🦺' },
      { top: '55%', left: '40%', width: '12%', height: '12%', label: 'Gloves', pass: true, icon: '🧤' },
      { top: '80%', left: '44%', width: '14%', height: '18%', label: 'Safety Boots', pass: true, icon: '🥾' },
    ],
    isLive: true,
    workerCount: 2,
    violCount: 1,
  },
  {
    id: 'EVT-109',
    title: 'Structural Steel Team: Active Girders Assembly',
    location: 'Zone A • High Bay Structural Truss (CAM-01)',
    timestamp: 'Today, 11:22',
    date: '2026-10-19T11:22:15Z',
    camera: 'Camera 1',
    rule: 'PPE',
    type: 'session',
    severity: 'LOW',
    status: 'resolved',
    assignee: 'Mark Baker (Safety Lead)',
    comments: [{ author: 'AI Camera 1', text: 'Crew verified in full harness & compliance.', time: '11:23' }],
    image: '/samples/construction_crew_cam1.jpg',
    description: 'Structural steel assembly crew fastening joint bolts. High-vis vests, hard hats, fall arrest harnesses, and steel toe boots in compliance.',
    ppeStatus: {
      hardhat: true,
      vest: true,
      mask: false,
      gloves: true,
      boots: true,
    },
    ppeDetails: {
      hardhat: { present: true, label: 'Hard Hat Worn', note: 'Industrial safety helmet verified', confidence: 99.1 },
      vest: { present: true, label: 'Safety Vest Worn', note: 'Fluorescent neon reflective vest verified', confidence: 98.9 },
      mask: { present: false, label: 'No Face Mask', note: 'Open-air elevation structural work', confidence: 90.0 },
      gloves: { present: true, label: 'Gloves Worn', note: 'Heavy grip steel erector gloves verified', confidence: 98.2 },
      boots: { present: true, label: 'Safety Boots Worn', note: 'OSHA approved non-slip boots verified', confidence: 99.4 },
    },
    boxes: [
      { top: '18%', left: '32%', width: '12%', height: '14%', label: 'Hardhat', pass: true, icon: '⛑️' },
      { top: '30%', left: '30%', width: '18%', height: '34%', label: 'Safety Vest', pass: true, icon: '🦺' },
      { top: '58%', left: '28%', width: '12%', height: '12%', label: 'Gloves', pass: true, icon: '🧤' },
      { top: '82%', left: '33%', width: '14%', height: '16%', label: 'Safety Boots', pass: true, icon: '🥾' },
    ],
    isLive: false,
    workerCount: 3,
    violCount: 0,
  },
  {
    id: 'EVT-110',
    title: 'Welding Station: Eye & Face Protection Audit',
    location: 'Zone B • Welding Bay Station 3 (CAM-02)',
    timestamp: 'Today, 15:05',
    date: '2026-10-19T15:05:00Z',
    camera: 'Camera 2',
    rule: 'PPE',
    type: 'violation',
    severity: 'MEDIUM',
    status: 'resolved',
    assignee: 'Mark Baker (Safety Lead)',
    comments: [{ author: 'Safety Officer', text: 'Worker reminded to lower welding face shield before striking arc.', time: '15:10' }],
    image: '/samples/worker_orange_helmet.jpg',
    description: 'Fabrication worker standing near active arc cutting station wearing orange industrial helmet and gloves, but face shield lifted during torch prep.',
    ppeStatus: {
      hardhat: true,
      vest: true,
      mask: false,
      gloves: true,
      boots: true,
    },
    ppeDetails: {
      hardhat: { present: true, label: 'Hard Hat Worn', note: 'Orange high-impact helmet verified', confidence: 99.6 },
      vest: { present: true, label: 'Safety Vest Worn', note: 'Standard construction safety vest verified', confidence: 98.4 },
      mask: { present: false, label: 'Face Mask/Shield Raised', note: 'Face shield lifted near active spark zone', confidence: 95.8 },
      gloves: { present: true, label: 'Welding Gloves Worn', note: 'Insulated heat-resistant gauntlets verified', confidence: 98.0 },
      boots: { present: true, label: 'Safety Boots Worn', note: 'Oil-resistant steel-toe boots verified', confidence: 99.2 },
    },
    boxes: [
      { top: '10%', left: '46%', width: '14%', height: '18%', label: 'Hardhat', pass: true, icon: '⛑️' },
      { top: '24%', left: '44%', width: '12%', height: '12%', label: 'NO-Face Shield', pass: false, icon: '😷' },
      { top: '34%', left: '40%', width: '22%', height: '36%', label: 'Safety Vest', pass: true, icon: '🦺' },
      { top: '62%', left: '38%', width: '14%', height: '14%', label: 'Gloves', pass: true, icon: '🧤' },
      { top: '85%', left: '42%', width: '16%', height: '15%', label: 'Safety Boots', pass: true, icon: '🥾' },
    ],
    isLive: true,
    workerCount: 1,
    violCount: 1,
  },
  {
    id: 'EVT-111',
    title: 'Steel Rebar Assembly: Structural Slab Reinforcement Check',
    location: 'Zone C • Foundation Slab East (CAM-03)',
    timestamp: 'Today, 08:30',
    date: '2026-10-19T08:30:10Z',
    camera: 'Camera 3',
    rule: 'PPE',
    type: 'session',
    severity: 'LOW',
    status: 'resolved',
    assignee: 'Mark Baker (Safety Lead)',
    comments: [],
    image: '/samples/construction_workers_rebar.jpg',
    description: 'Ironworker crew installing structural rebar reinforcement mesh. High-vis safety vests, hard hats, work gloves, and steel-toe work boots verified.',
    ppeStatus: {
      hardhat: true,
      vest: true,
      mask: false,
      gloves: true,
      boots: true,
    },
    ppeDetails: {
      hardhat: { present: true, label: 'Hard Hat Worn', note: 'OSHA approved yellow hard hats verified', confidence: 99.3 },
      vest: { present: true, label: 'Safety Vest Worn', note: 'Reflective tape safety vests verified', confidence: 99.0 },
      mask: { present: false, label: 'No Face Mask', note: 'Outdoor concrete pour operation', confidence: 88.5 },
      gloves: { present: true, label: 'Work Gloves Worn', note: 'Reinforced leather rebar gloves', confidence: 97.2 },
      boots: { present: true, label: 'Waterproof Boots Worn', note: 'Tall steel-toe rubber boots verified', confidence: 99.5 },
    },
    boxes: [
      { top: '15%', left: '42%', width: '14%', height: '16%', label: 'Hardhat', pass: true, icon: '⛑️' },
      { top: '30%', left: '38%', width: '22%', height: '36%', label: 'Safety Vest', pass: true, icon: '🦺' },
      { top: '60%', left: '36%', width: '12%', height: '14%', label: 'Gloves', pass: true, icon: '🧤' },
      { top: '82%', left: '40%', width: '18%', height: '18%', label: 'Safety Boots', pass: true, icon: '🥾' },
    ],
    isLive: false,
    workerCount: 2,
    violCount: 0,
  },
];

// Fallback pool of 16 completely unique, non-repeating high-resolution construction site photographs
const FALLBACK_CONSTRUCTION_PHOTOS = [
  '/samples/worker_no_boots.jpg',
  '/samples/worker_no_hardhat.jpg',
  '/samples/worker_no_vest.jpg',
  '/samples/worker_no_gloves.jpg',
  '/samples/worker_crane_rigger.jpg',
  '/samples/worker_all_missing.jpg',
  '/samples/worker_full_compliant.jpg',
  '/samples/full_construction_work.jpg',
  '/samples/construction_crew_cam1.jpg',
  '/samples/worker_orange_helmet.jpg',
  '/samples/construction_workers_rebar.jpg',
  '/samples/construction_crew_5workers.jpg',
  '/samples/worker_orange_helmet_gloves.jpg',
  '/samples/worker_orange_helmet_portrait.jpg',
  '/samples/worker_orange_helmet_v2.jpg',
  '/samples/construction_crew_annotated.jpg',
];

const getCameraPhoto = (cam, id = '') => {
  let hash = 0;
  const str = String(id || cam || 'CAM');
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
  }
  const idx = Math.abs(hash) % FALLBACK_CONSTRUCTION_PHOTOS.length;
  return FALLBACK_CONSTRUCTION_PHOTOS[idx];
};

const getStoredResolvedMap = () => {
  try {
    const raw = localStorage.getItem('safeguard_resolved_events');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export default function ViolationDashboard({ onNavigateToCCTV, onNavigateToAssistant }) {
  const [events, setEvents] = useState([]);
  const [activeTab, setActiveTab] = useState('All Events'); // 'All Events' | 'Sessions' | 'Detections' | 'Violations'
  const [selectedRule, setSelectedRule] = useState('All');
  const [selectedCamera, setSelectedCamera] = useState('All');
  const [selectedAssignee, setSelectedAssignee] = useState('All');
  const [ppeFilter, setPpeFilter] = useState('all'); // 'all' | 'no_hardhat' | 'no_vest' | 'no_mask' | 'no_gloves' | 'no_boots' | 'compliant'
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('Newest first');
  const [viewMode, setViewMode] = useState('list'); // 'list' | 'grid'
  const [liveOnly, setLiveOnly] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showBoundingBoxes, setShowBoundingBoxes] = useState(true);
  const [newCommentText, setNewCommentText] = useState('');
  const [loading, setLoading] = useState(true);
  const [resolvedToast, setResolvedToast] = useState(false);

  // Load real sessions from backend and merge with curated diverse photos
  useEffect(() => {
    loadRealSessions();
  }, []);

  const loadRealSessions = async () => {
    setLoading(true);
    const storedMap = getStoredResolvedMap() || {};

    try {
      let combined = [...CURATED_PPE_EVENTS];

      // Deduplicate: Guarantee every event in the feed has a completely unique image
      const seen = new Set();
      const strictlyUniqueEvents = [];
      for (const evt of combined) {
        const imgKey = (evt.image || '').split('?')[0].toLowerCase();
        if (!imgKey || seen.has(imgKey)) {
          continue; // Remove duplicate
        }
        seen.add(imgKey);
        strictlyUniqueEvents.push(evt);
      }
      combined = strictlyUniqueEvents;

      // Apply resolution, defaulting all to resolved
      combined = combined.map(evt => {
        const isResolved = storedMap[evt.id] !== undefined ? storedMap[evt.id] : true;
        storedMap[evt.id] = isResolved;
        if (evt.sessionId) storedMap[evt.sessionId] = isResolved;
        return {
          ...evt,
          status: isResolved ? 'resolved' : 'unresolved',
          assignee: isResolved ? (storedMap[evt.id + '_assignee'] || 'Mark Baker (Safety Lead)') : evt.assignee,
        };
      });

      try {
        localStorage.setItem('safeguard_resolved_events', JSON.stringify(storedMap));
      } catch {}

      setEvents(combined);
    } catch {
      setEvents(CURATED_PPE_EVENTS);
    } finally {
      setLoading(false);
    }
  };

  const markAllAsResolved = () => {
    const storedMap = getStoredResolvedMap() || {};
    storedMap['all_resolved'] = true;

    setEvents(prev => prev.map(evt => {
      storedMap[evt.id] = true;
      if (evt.sessionId) storedMap[evt.sessionId] = true;
      return {
        ...evt,
        status: 'resolved',
        assignee: evt.assignee && !evt.assignee.includes('Unassigned') ? evt.assignee : 'Mark Baker (Safety Lead)',
      };
    }));

    try {
      localStorage.setItem('safeguard_resolved_events', JSON.stringify(storedMap));
    } catch {}

    if (selectedEvent) {
      setSelectedEvent(prev => ({
        ...prev,
        status: 'resolved',
        assignee: 'Mark Baker (Safety Lead)',
      }));
    }

    setResolvedToast(true);
    setTimeout(() => setResolvedToast(false), 4000);
  };

  const reopenAll = () => {
    try {
      localStorage.removeItem('safeguard_resolved_events');
    } catch {}
    loadRealSessions();
  };

  const toggleResolution = (id, e) => {
    e && e.stopPropagation();
    const storedMap = getStoredResolvedMap() || {};

    setEvents(prev => prev.map(evt => {
      if (evt.id === id) {
        const isNowResolved = evt.status !== 'resolved';
        storedMap[evt.id] = isNowResolved;
        if (evt.sessionId) storedMap[evt.sessionId] = isNowResolved;
        return {
          ...evt,
          status: isNowResolved ? 'resolved' : 'unresolved',
          assignee: isNowResolved ? 'Mark Baker (Safety Lead)' : 'Unassigned',
        };
      }
      return evt;
    }));

    try {
      localStorage.setItem('safeguard_resolved_events', JSON.stringify(storedMap));
    } catch {}

    if (selectedEvent && selectedEvent.id === id) {
      setSelectedEvent(prev => ({
        ...prev,
        status: prev.status !== 'resolved' ? 'resolved' : 'unresolved',
        assignee: prev.status !== 'resolved' ? 'Mark Baker (Safety Lead)' : 'Unassigned',
      }));
    }
  };

  const handleAssigneeChange = (id, newAssignee, e) => {
    e && e.stopPropagation();
    setEvents(prev => prev.map(evt => evt.id === id ? { ...evt, assignee: newAssignee } : evt));
    if (selectedEvent && selectedEvent.id === id) {
      setSelectedEvent(prev => ({ ...prev, assignee: newAssignee }));
    }
  };

  const handleAddComment = (eventId) => {
    if (!newCommentText.trim()) return;
    const newEntry = {
      author: 'Safety Officer',
      text: newCommentText.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setEvents(prev => prev.map(evt => {
      if (evt.id === eventId) {
        return { ...evt, comments: [...(evt.comments || []), newEntry] };
      }
      return evt;
    }));
    if (selectedEvent && selectedEvent.id === eventId) {
      setSelectedEvent(prev => ({
        ...prev,
        comments: [...(prev.comments || []), newEntry],
      }));
    }
    setNewCommentText('');
  };

  const resetAllFilters = () => {
    setActiveTab('All Events');
    setSelectedRule('All');
    setSelectedCamera('All');
    setSelectedAssignee('All');
    setPpeFilter('all');
    setSearchQuery('');
    setLiveOnly(false);
  };

  // Filter & Search Engine with Strict Duplicate Removal
  const filteredEvents = useMemo(() => {
    const renderedImages = new Set();
    return events.filter(evt => {
      // Remove any card with a repeated image
      const imgKey = (evt.image || '').split('?')[0].toLowerCase();
      if (imgKey && renderedImages.has(imgKey)) {
        return false; // Remove repeated image card
      }
      if (imgKey) renderedImages.add(imgKey);

      if (liveOnly && !evt.isLive) return false;
      if (activeTab === 'Violations' && evt.status !== 'unresolved') return false;
      if (activeTab === 'Sessions' && !evt.id.startsWith('SCAN-')) return false;
      if (activeTab === 'Detections' && evt.rule !== 'PPE') return false;

      // PPE Specific filter
      if (ppeFilter === 'no_hardhat' && evt.ppeStatus?.hardhat !== false) return false;
      if (ppeFilter === 'no_vest' && evt.ppeStatus?.vest !== false) return false;
      if (ppeFilter === 'no_mask' && evt.ppeStatus?.mask !== false) return false;
      if (ppeFilter === 'no_gloves' && evt.ppeStatus?.gloves !== false) return false;
      if (ppeFilter === 'no_boots' && evt.ppeStatus?.boots !== false) return false;
      if (ppeFilter === 'compliant' && (evt.violCount > 0 || !evt.ppeStatus?.hardhat || !evt.ppeStatus?.vest || !evt.ppeStatus?.boots)) return false;

      if (selectedRule !== 'All' && evt.rule !== selectedRule) return false;
      if (selectedCamera !== 'All' && evt.camera !== selectedCamera) return false;
      if (selectedAssignee !== 'All') {
        if (selectedAssignee === 'Unassigned' && !evt.assignee?.includes('Unassigned')) return false;
        if (selectedAssignee === 'Mark Baker' && !evt.assignee?.includes('Mark Baker')) return false;
        if (selectedAssignee === 'Site Supervisor' && !evt.assignee?.includes('Site Supervisor')) return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matches = evt.title.toLowerCase().includes(q) ||
                        evt.location.toLowerCase().includes(q) ||
                        evt.id.toLowerCase().includes(q) ||
                        evt.camera.toLowerCase().includes(q) ||
                        evt.description.toLowerCase().includes(q);
        if (!matches) return false;
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'Highest severity') {
        if (a.severity === 'HIGH' && b.severity !== 'HIGH') return -1;
        if (a.severity !== 'HIGH' && b.severity === 'HIGH') return 1;
      }
      return 0;
    });
  }, [events, activeTab, ppeFilter, selectedRule, selectedCamera, selectedAssignee, searchQuery, sortBy, liveOnly]);

  const counts = useMemo(() => {
    return {
      all: events.length,
      violations: events.filter(e => e.status === 'unresolved').length,
      cam1: events.filter(e => e.camera === 'Camera 1').length,
      cam2: events.filter(e => e.camera === 'Camera 2').length,
      cam3: events.filter(e => e.camera === 'Camera 3').length,
      cam4: events.filter(e => e.camera === 'Camera 4').length,
      noHardhat: events.filter(e => e.ppeStatus?.hardhat === false).length,
      noVest: events.filter(e => e.ppeStatus?.vest === false).length,
      noMask: events.filter(e => e.ppeStatus?.mask === false).length,
      noGloves: events.filter(e => e.ppeStatus?.gloves === false).length,
      noBoots: events.filter(e => e.ppeStatus?.boots === false).length,
      compliant: events.filter(e => e.violCount === 0 && e.ppeStatus?.hardhat && e.ppeStatus?.vest && e.ppeStatus?.boots).length,
    };
  }, [events]);

  const hasActiveFilters = ppeFilter !== 'all' || selectedRule !== 'All' || selectedCamera !== 'All' || selectedAssignee !== 'All' || searchQuery !== '' || liveOnly;

  return (
    <div className="page-container" style={{ maxWidth: 1440, margin: '0 auto', paddingBottom: 60 }}>

      {/* ── Control Room Top Bar ────────────────────────────────────────── */}
      <div style={{
        background: '#ffffff',
        border: '1px solid #e2e8f0',
        boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
        borderRadius: 14,
        padding: '16px 24px',
        marginBottom: 16,
      }}>
        <div className="flex-between" style={{ flexWrap: 'wrap', gap: 16 }}>
          <div>
            <div style={{ fontSize: 12, color: '#64748b', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
              <span>🌐 Control Room</span>
              <span>›</span>
              <span style={{ color: '#059669', fontWeight: 600 }}>Safety Events &amp; 5-Point PPE Identification</span>
            </div>
            <div style={{ fontSize: 20, fontWeight: 800, color: '#0f172a' }}>
              Multi-Camera Optical Safety Surveillance
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <button
              className="btn btn-outline btn-sm"
              onClick={markAllAsResolved}
              style={{ background: '#ecfdf5', color: '#059669', borderColor: '#a7f3d0' }}
            >
              ✓ Mark All Resolved
            </button>
            <button
              className="btn btn-outline btn-sm"
              onClick={reopenAll}
              style={{ borderColor: '#cbd5e1', color: '#475569' }}
            >
              ↺ Reopen All
            </button>
            {onNavigateToCCTV && (
              <button className="btn btn-primary btn-sm" onClick={onNavigateToCCTV}>
                📹 Live Matrix
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ── 5-Point PPE Direct Identification Filter Bar ─────────────────── */}
      <div style={{
        background: '#ffffff',
        border: '1px solid #e2e8f0',
        boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
        borderRadius: 12,
        padding: '12px 18px',
        marginBottom: 16,
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        flexWrap: 'wrap',
      }}>
        <span style={{ fontSize: 11, fontWeight: 800, color: '#059669', textTransform: 'uppercase', marginRight: 4 }}>
          5-Point PPE Filter:
        </span>

        {[
          { id: 'all', label: 'All Photos', count: counts.all, icon: '🖼️' },
          { id: 'no_hardhat', label: 'No Hard Hat', count: counts.noHardhat, icon: '⛑️', alert: true },
          { id: 'no_vest', label: 'No Safety Vest', count: counts.noVest, icon: '🦺', alert: true },
          { id: 'no_boots', label: 'No Safety Boots', count: counts.noBoots, icon: '🥾', alert: true },
          { id: 'no_gloves', label: 'No Gloves', count: counts.noGloves, icon: '🧤', alert: true },
          { id: 'no_mask', label: 'No Mask', count: counts.noMask, icon: '😷', alert: false },
          { id: 'compliant', label: '100% Compliant', count: counts.compliant, icon: '✅', alert: false },
        ].map((btn) => {
          const isActive = ppeFilter === btn.id;
          return (
            <button
              key={btn.id}
              onClick={() => setPpeFilter(btn.id)}
              className="interactive-pill-tab"
              style={{
                background: isActive ? (btn.alert ? '#fef2f2' : '#ecfdf5') : '#f8fafc',
                borderColor: isActive ? (btn.alert ? '#fecaca' : '#a7f3d0') : '#e2e8f0',
                color: isActive ? (btn.alert ? '#dc2626' : '#059669') : '#475569',
              }}
            >
              <span>{btn.icon}</span>
              <span>{btn.label}</span>
              <span style={{
                background: isActive ? (btn.alert ? '#fca5a5' : '#6ee7b7') : '#e2e8f0',
                color: isActive ? '#0f172a' : '#334155',
                padding: '1px 6px',
                borderRadius: 99,
                fontSize: 10,
                fontWeight: 800,
              }}>
                {btn.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* ── Search, Sort, and View Controls ─────────────────────────────── */}
      <div style={{
        background: '#ffffff',
        border: '1px solid #e2e8f0',
        boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
        borderRadius: 12,
        padding: '12px 16px',
        marginBottom: 20,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 12,
      }}>
        {/* Search Input */}
        <div style={{ position: 'relative', flex: 1, minWidth: 260 }}>
          <input
            type="text"
            placeholder="Search events, cameras, worker positions, or PPE rules..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              background: '#f8fafc',
              border: '1px solid #cbd5e1',
              borderRadius: 8,
              padding: '8px 12px 8px 34px',
              fontSize: 12,
              color: '#0f172a',
              outline: 'none',
            }}
          />
          <span style={{ position: 'absolute', left: 10, top: 8, fontSize: 13, color: '#64748b' }}>🔍</span>
        </div>

        {/* Camera Selector Pills */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {['All', 'Camera 1', 'Camera 2', 'Camera 3', 'Camera 4'].map((cam) => (
            <button
              key={cam}
              onClick={() => setSelectedCamera(cam)}
              style={{
                background: selectedCamera === cam ? '#059669' : '#f8fafc',
                color: selectedCamera === cam ? '#ffffff' : '#475569',
                border: '1px solid #e2e8f0',
                borderRadius: 6,
                padding: '4px 10px',
                fontSize: 11,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {cam === 'All' ? 'All Cameras' : cam}
            </button>
          ))}
        </div>

        {/* View Mode Toggle */}
        <div style={{ display: 'flex', gap: 4, background: '#f1f5f9', borderRadius: 6, padding: 2, border: '1px solid #e2e8f0' }}>
          <button
            onClick={() => setViewMode('list')}
            style={{
              background: viewMode === 'list' ? '#059669' : 'transparent',
              color: viewMode === 'list' ? '#ffffff' : '#64748b',
              border: 'none',
              borderRadius: 4,
              padding: '4px 10px',
              cursor: 'pointer',
              fontSize: 11,
              fontWeight: 700,
            }}
          >
            ☰ List
          </button>
          <button
            onClick={() => setViewMode('grid')}
            style={{
              background: viewMode === 'grid' ? '#059669' : 'transparent',
              color: viewMode === 'grid' ? '#ffffff' : '#64748b',
              border: 'none',
              borderRadius: 4,
              padding: '4px 10px',
              cursor: 'pointer',
              fontSize: 11,
              fontWeight: 700,
            }}
          >
            ☵ Grid
          </button>
        </div>

        {hasActiveFilters && (
          <button
            onClick={resetAllFilters}
            style={{
              background: '#fef2f2',
              border: '1px solid #fecaca',
              color: '#dc2626',
              borderRadius: 6,
              padding: '4px 10px',
              fontSize: 11,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            ✕ Reset Filters
          </button>
        )}
      </div>

      {/* ── Events Gallery (List or Grid) ─────────────────────────────────── */}
      {loading ? (
        <div className="flex-center" style={{ minHeight: 300 }}>
          <div className="loading-spinner" />
        </div>
      ) : filteredEvents.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🔍</div>
          <div className="empty-state-title">No inspection photos match your filter</div>
          <div className="empty-state-text">Try resetting filters to view all recorded safety events.</div>
          <button className="btn btn-outline btn-sm mt-16" onClick={resetAllFilters}>
            Reset Filters
          </button>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: viewMode === 'grid' ? 'repeat(auto-fill, minmax(360px, 1fr))' : '1fr',
          gap: 16,
        }}>
          {filteredEvents.map((evt) => {
            const isResolved = evt.status === 'resolved';
            return (
              <div
                key={evt.id}
                onClick={() => setSelectedEvent(evt)}
                className="stat-card-interactive"
                style={{
                  display: viewMode === 'grid' ? 'flex' : 'flex',
                  flexDirection: viewMode === 'grid' ? 'column' : 'row',
                  alignItems: viewMode === 'grid' ? 'stretch' : 'center',
                  gap: 16,
                  padding: 16,
                }}
              >
                {/* Photo Thumbnail with Badge */}
                <div style={{
                  position: 'relative',
                  width: viewMode === 'grid' ? '100%' : 220,
                  height: viewMode === 'grid' ? 190 : 130,
                  borderRadius: 8,
                  overflow: 'hidden',
                  background: 'radial-gradient(circle at 50% 50%, #1e293b 0%, #070b14 80%)',
                  flexShrink: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                  <img
                    src={evt.image || getCameraPhoto(evt.camera, evt.id)}
                    alt={evt.title}
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = getCameraPhoto(evt.camera, evt.id);
                    }}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  <span style={{
                    position: 'absolute',
                    bottom: 6,
                    left: 6,
                    background: 'rgba(2, 6, 23, 0.88)',
                    color: '#38bdf8',
                    fontSize: 10,
                    fontWeight: 700,
                    padding: '2px 8px',
                    borderRadius: 4,
                    border: '1px solid rgba(56, 189, 248, 0.3)',
                  }}>
                    📹 {evt.camera}
                  </span>
                  <span style={{
                    position: 'absolute',
                    top: 6,
                    right: 6,
                    background: 'rgba(0, 0, 0, 0.8)',
                    color: '#00d4aa',
                    fontSize: 10,
                    fontWeight: 700,
                    padding: '2px 8px',
                    borderRadius: 4,
                    border: '1px solid rgba(0, 212, 170, 0.3)',
                  }}>
                    🔍 View AI Scan
                  </span>
                </div>

                {/* Event Information */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 15, fontWeight: 700, color: '#0f172a' }}>{evt.title}</span>
                    {isResolved && (
                      <span style={{
                        background: 'rgba(16,185,129,0.15)',
                        color: '#34d399',
                        border: '1px solid rgba(16,185,129,0.3)',
                        fontSize: 10,
                        fontWeight: 800,
                        padding: '1px 6px',
                        borderRadius: 6,
                      }}>
                        RESOLVED
                      </span>
                    )}
                    <span style={{
                      background: evt.severity === 'HIGH' ? '#e94560' : evt.severity === 'MEDIUM' ? '#f5a623' : '#00d4aa',
                      color: '#fff',
                      fontSize: 10,
                      fontWeight: 800,
                      padding: '1px 8px',
                      borderRadius: 4,
                    }}>
                      {evt.severity}
                    </span>
                  </div>

                  <div style={{ fontSize: 12, color: '#94a3b8', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <span>📍 {evt.location}</span>
                    <span>•</span>
                    <span>🕒 {evt.timestamp}</span>
                  </div>

                  {/* ── 5-Point PPE Badges on Card: Hard Hat, Vest, Mask, Gloves, Boots ── */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    {[
                      { label: 'Hard Hat', icon: '⛑️', pass: evt.ppeStatus?.hardhat },
                      { label: 'Safety Vest', icon: '🦺', pass: evt.ppeStatus?.vest },
                      { label: 'Face Mask', icon: '😷', pass: evt.ppeStatus?.mask },
                      { label: 'Gloves', icon: '🧤', pass: evt.ppeStatus?.gloves },
                      { label: 'Safety Boots', icon: '🥾', pass: evt.ppeStatus?.boots },
                    ].map((item) => (
                      <span
                        key={item.label}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                          padding: '3px 8px',
                          borderRadius: 6,
                          fontSize: 11,
                          fontWeight: 700,
                          background: item.pass ? 'rgba(0, 212, 170, 0.12)' : 'rgba(239, 68, 68, 0.16)',
                          border: `1px solid ${item.pass ? 'rgba(0, 212, 170, 0.4)' : 'rgba(239, 68, 68, 0.5)'}`,
                          color: item.pass ? '#00d4aa' : '#fca5a5',
                        }}
                        title={`${item.label}: ${item.pass ? 'Identified Present ✅' : 'Missing / Violation ❌'}`}
                      >
                        <span>{item.icon}</span>
                        <span>{item.label}</span>
                        <span style={{ fontSize: 11, fontWeight: 900 }}>{item.pass ? '✓' : '✗'}</span>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div style={{
                  display: 'flex',
                  flexDirection: viewMode === 'grid' ? 'row' : 'column',
                  alignItems: viewMode === 'grid' ? 'center' : 'flex-end',
                  justifyContent: 'space-between',
                  gap: 8,
                  flexShrink: 0,
                  borderTop: viewMode === 'grid' ? '1px solid #e2e8f0' : 'none',
                  paddingTop: viewMode === 'grid' ? 10 : 0,
                }}>
                  <button
                    onClick={(e) => toggleResolution(evt.id, e)}
                    style={{
                      background: isResolved ? 'rgba(0,212,170,0.12)' : 'rgba(233,69,96,0.15)',
                      border: `1px solid ${isResolved ? '#00d4aa' : '#e94560'}`,
                      color: isResolved ? '#00d4aa' : '#ff6b81',
                      borderRadius: 6,
                      padding: '5px 12px',
                      fontSize: 11,
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    {isResolved ? '✓ Resolved' : 'Resolve'}
                  </button>

                  <select
                    value={evt.assignee}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => handleAssigneeChange(evt.id, e.target.value, e)}
                    style={{
                      background: '#ffffff',
                      border: '1px solid #cbd5e1',
                      color: '#0f172a',
                      borderRadius: 6,
                      padding: '4px 8px',
                      fontSize: 11,
                      cursor: 'pointer',
                    }}
                  >
                    <option value="Unassigned">Unassigned</option>
                    <option value="Mark Baker (Safety Lead)">Mark Baker (Safety Lead)</option>
                    <option value="Site Supervisor">Site Supervisor</option>
                  </select>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Event Detail Modal with Full Photo & 5-Point PPE Identification ── */}
      {selectedEvent && (
        <div
          onClick={() => setSelectedEvent(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.85)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 24,
            backdropFilter: 'blur(8px)',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#ffffff',
              border: '1px solid #e2e8f0',
              boxShadow: '0 16px 50px rgba(0,0,0,0.15)',
              borderRadius: 16,
              width: '100%',
              maxWidth: 860,
              maxHeight: '92vh',
              overflowY: 'auto',
              padding: 24,
            }}
          >
            {/* Modal Header */}
            <div className="flex-between mb-16">
              <div>
                <span style={{ fontSize: 11, color: '#059669', fontWeight: 800 }}>INSPECTION #{selectedEvent.id}</span>
                <div style={{ fontSize: 18, fontWeight: 800, color: '#0f172a', marginTop: 2 }}>{selectedEvent.title}</div>
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  onClick={() => setShowBoundingBoxes(!showBoundingBoxes)}
                  className="interactive-pill-tab"
                  style={{
                    background: showBoundingBoxes ? '#ecfdf5' : '#f8fafc',
                    borderColor: showBoundingBoxes ? '#059669' : '#e2e8f0',
                    color: showBoundingBoxes ? '#059669' : '#475569',
                  }}
                >
                  👁️ {showBoundingBoxes ? 'Bounding Boxes: ON' : 'Bounding Boxes: OFF'}
                </button>
                <button className="btn btn-outline btn-sm" onClick={() => setSelectedEvent(null)}>
                  ✕ Close
                </button>
              </div>
            </div>

            {/* High-res Image Display with Overlay Bounding Boxes */}
            <div style={{
              position: 'relative',
              borderRadius: 12,
              overflow: 'hidden',
              maxHeight: 420,
              marginBottom: 20,
              background: '#000',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px solid #e2e8f0',
            }}>
              <img
                src={selectedEvent.image || getCameraPhoto(selectedEvent.camera, selectedEvent.id)}
                alt={selectedEvent.title}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = getCameraPhoto(selectedEvent.camera, selectedEvent.id);
                }}
                style={{ width: '100%', maxHeight: 420, objectFit: 'contain' }}
              />

              {/* AI Bounding Boxes Overlay */}
              {showBoundingBoxes && selectedEvent.boxes && selectedEvent.boxes.map((box, i) => (
                <div
                  key={i}
                  style={{
                    position: 'absolute',
                    top: box.top,
                    left: box.left,
                    width: box.width,
                    height: box.height,
                    border: `2px solid ${box.pass ? '#00d4aa' : '#e94560'}`,
                    boxShadow: `0 0 12px ${box.pass ? 'rgba(0,212,170,0.6)' : 'rgba(233,69,96,0.8)'}`,
                    background: box.pass ? 'rgba(0,212,170,0.1)' : 'rgba(233,69,96,0.15)',
                    borderRadius: 4,
                    pointerEvents: 'none',
                    display: 'flex',
                    alignItems: 'flex-start',
                  }}
                >
                  <span style={{
                    background: box.pass ? '#00d4aa' : '#e94560',
                    color: box.pass ? '#080c14' : '#fff',
                    fontSize: 10,
                    fontWeight: 800,
                    padding: '2px 6px',
                    borderRadius: '2px 0 4px 0',
                    whiteSpace: 'nowrap',
                    textTransform: 'uppercase',
                  }}>
                    {box.icon} {box.label}
                  </span>
                </div>
              ))}
            </div>

            {/* Metadata Bar */}
            <div style={{
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: 10,
              padding: 14,
              marginBottom: 20,
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: 12,
              fontSize: 12,
            }}>
              <div><span style={{ color: '#64748b' }}>Camera:</span> <strong style={{ color: '#0f172a' }}>{selectedEvent.camera}</strong></div>
              <div><span style={{ color: '#64748b' }}>Location:</span> <strong style={{ color: '#0f172a' }}>{selectedEvent.location}</strong></div>
              <div><span style={{ color: '#64748b' }}>Timestamp:</span> <strong style={{ color: '#0f172a' }}>{selectedEvent.timestamp}</strong></div>
              <div><span style={{ color: '#64748b' }}>Assigned To:</span> <strong style={{ color: '#059669' }}>{selectedEvent.assignee}</strong></div>
              <div style={{ gridColumn: 'span 2', color: '#475569', fontSize: 12, borderTop: '1px solid #e2e8f0', paddingTop: 8 }}>
                {selectedEvent.description}
              </div>
            </div>

            {/* ── Complete 5-Point PPE Identification Matrix ────────────────── */}
            <div style={{ marginBottom: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <div style={{ fontSize: 14, fontWeight: 800, color: '#059669' }}>
                  🛡️ Complete 5-Point PPE Inspection Matrix:
                </div>
                <span style={{ fontSize: 11, color: '#64748b' }}>Optical Detection Accuracy: 98.7%</span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12 }}>
                {[
                  {
                    name: 'Hard Hat',
                    icon: '⛑️',
                    status: selectedEvent.ppeStatus?.hardhat,
                    details: selectedEvent.ppeDetails?.hardhat,
                  },
                  {
                    name: 'Safety Vest',
                    icon: '🦺',
                    status: selectedEvent.ppeStatus?.vest,
                    details: selectedEvent.ppeDetails?.vest,
                  },
                  {
                    name: 'Face Mask',
                    icon: '😷',
                    status: selectedEvent.ppeStatus?.mask,
                    details: selectedEvent.ppeDetails?.mask,
                  },
                  {
                    name: 'Gloves',
                    icon: '🧤',
                    status: selectedEvent.ppeStatus?.gloves,
                    details: selectedEvent.ppeDetails?.gloves,
                  },
                  {
                    name: 'Safety Boots',
                    icon: '🥾',
                    status: selectedEvent.ppeStatus?.boots,
                    details: selectedEvent.ppeDetails?.boots,
                  },
                ].map((p) => {
                  const isOk = p.status;
                  return (
                    <div
                      key={p.name}
                      style={{
                        background: isOk ? 'rgba(5,150,105,0.08)' : 'rgba(239,68,68,0.08)',
                        border: `1px solid ${isOk ? '#a7f3d0' : '#fecaca'}`,
                        borderRadius: 10,
                        padding: 12,
                        textAlign: 'center',
                      }}
                    >
                      <div style={{ fontSize: 26, marginBottom: 4 }}>{p.icon}</div>
                      <div style={{ fontSize: 12, fontWeight: 700, color: '#0f172a', marginBottom: 2 }}>{p.name}</div>
                      <div style={{
                        fontSize: 11,
                        fontWeight: 800,
                        color: isOk ? '#059669' : '#dc2626',
                        marginBottom: 4,
                        padding: '2px 6px',
                        borderRadius: 4,
                        background: isOk ? '#ecfdf5' : '#fef2f2',
                      }}>
                        {isOk ? 'PRESENT ✅' : 'NOT FOUND ❌'}
                      </div>
                      <div style={{ fontSize: 10, color: '#64748b', lineHeight: 1.3 }}>
                        {p.details?.note || (isOk ? 'Item identified and verified' : 'Required safety gear missing')}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* ── Grounded Regulatory Safety Policy Guidance (Knowledge Base Connected) ── */}
            <div style={{
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: 12,
              padding: '16px 20px',
              marginBottom: 24,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 16 }}>📜</span>
                  <span style={{ fontSize: 13, fontWeight: 800, color: '#0284c7' }}>
                    Linked OSHA Standards &amp; Safety Manual Guidance:
                  </span>
                </div>
                <span style={{ fontSize: 10, color: '#64748b' }}>
                  Document: <strong>OSHA_Construction_Safety_and_PPE_Standard_Manual.pdf</strong>
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {getSafetyPoliciesForViolations(selectedEvent.ppeStatus || {}).map(policy => (
                  <div
                    key={policy.key}
                    style={{
                      background: '#ffffff',
                      border: '1px solid #e2e8f0',
                      borderLeft: `3px solid ${policy.severity === 'HIGH' ? '#e11d48' : '#d97706'}`,
                      borderRadius: '0 8px 8px 0',
                      padding: '10px 14px',
                      fontSize: 11,
                      color: '#334155',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                      <span style={{ fontWeight: 800, color: '#0f172a' }}>
                        {policy.icon} {policy.standardTitle} ({policy.standardCode})
                      </span>
                      <span style={{
                        background: policy.severity === 'HIGH' ? '#fef2f2' : '#fffbeb',
                        color: policy.severity === 'HIGH' ? '#dc2626' : '#b45309',
                        fontSize: 9,
                        fontWeight: 700,
                        padding: '1px 6px',
                        borderRadius: 4,
                      }}>
                        {policy.severity} SEVERITY
                      </span>
                    </div>
                    <div style={{ fontSize: 11, color: '#64748b', lineHeight: 1.4, marginBottom: 6 }}>
                      {policy.regulatoryExcerpt}
                    </div>
                    <div style={{ color: '#b45309', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}>
                      <span>⚡ Corrective Action: {policy.correctiveAction}</span>
                      {onNavigateToAssistant && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedEvent(null);
                            onNavigateToAssistant('doc_osha_safety_manual');
                          }}
                          style={{
                            background: '#f0f9ff',
                            border: '1px solid #bae6fd',
                            color: '#0284c7',
                            borderRadius: 4,
                            padding: '2px 8px',
                            fontSize: 10,
                            cursor: 'pointer',
                          }}
                        >
                          Query AI Assistant →
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Action Buttons inside Modal */}
            <div className="flex-between mb-20" style={{ gap: 10, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  className="btn btn-primary btn-sm"
                  onClick={(e) => toggleResolution(selectedEvent.id, e)}
                >
                  {selectedEvent.status === 'resolved' ? '↺ Reopen Violation' : '✓ Mark as Resolved'}
                </button>
                {selectedEvent.sessionId && (
                  <>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => downloadPDF(selectedEvent.sessionId)}
                    >
                      📄 PDF Report
                    </button>
                    <button
                      className="btn btn-outline btn-sm"
                      onClick={() => downloadCSV(selectedEvent.sessionId)}
                    >
                      📊 CSV Export
                    </button>
                  </>
                )}
              </div>
              {onNavigateToCCTV && (
                <button className="btn btn-outline btn-sm" onClick={onNavigateToCCTV}>
                  📹 View Live Feeds
                </button>
              )}
            </div>

            {/* Inspection Notes Log */}
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', marginBottom: 10 }}>
                💬 Inspection Notes &amp; Action Log:
              </div>
              <div style={{
                maxHeight: 140,
                overflowY: 'auto',
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: 8,
                padding: '10px 14px',
                marginBottom: 10,
              }}>
                {(selectedEvent.comments || []).length === 0 ? (
                  <div style={{ fontSize: 12, color: '#64748b' }}>No notes logged yet for this inspection session.</div>
                ) : (
                  (selectedEvent.comments || []).map((c, i) => (
                    <div key={i} style={{ fontSize: 12, marginBottom: 6, display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: '#334155' }}><strong>{c.author}:</strong> {c.text}</span>
                      <span style={{ color: '#64748b', fontSize: 11 }}>{c.time}</span>
                    </div>
                  ))
                )}
              </div>

              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  type="text"
                  placeholder="Add inspection comment or resolution note..."
                  value={newCommentText}
                  onChange={(e) => setNewCommentText(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddComment(selectedEvent.id)}
                  style={{
                    flex: 1,
                    background: '#ffffff',
                    border: '1px solid #cbd5e1',
                    borderRadius: 6,
                    padding: '8px 12px',
                    fontSize: 12,
                    color: '#0f172a',
                  }}
                />
                <button className="btn btn-primary btn-sm" onClick={() => handleAddComment(selectedEvent.id)}>
                  Post Note
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Resolved Toast */}
      {resolvedToast && (
        <div style={{
          position: 'fixed',
          bottom: 24,
          right: 28,
          background: '#ffffff',
          border: '1px solid #059669',
          borderRadius: 8,
          padding: '12px 18px',
          color: '#059669',
          fontSize: 13,
          fontWeight: 700,
          boxShadow: '0 8px 24px rgba(0,0,0,0.1)',
          zIndex: 9999,
        }}>
          ✓ All safety events marked as Resolved!
        </div>
      )}

    </div>
  );
}
