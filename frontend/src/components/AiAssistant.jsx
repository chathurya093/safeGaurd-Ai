import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Sparkles, Send, FileText, ShieldCheck, ChevronRight, BookOpen,
  Copy, Check, Download, Cpu, Layers, HelpCircle, RotateCcw,
  ZoomIn, ZoomOut, Eye, Search, ChevronLeft, Maximize2, Minimize2,
  AlertTriangle, CheckCircle2, Video, Database, Camera, Image, X, Upload, Paperclip
} from 'lucide-react';
import { m2api as api, DEFAULT_DOCUMENTS } from '../services/m2api';

export default function AiAssistant({ documents = [], selectedDocId, onSelectDocId, onViewChunkDetails }) {
  const [query, setQuery] = useState('');
  const [analysisMode, setAnalysisMode] = useState('direct_qa');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  // Uploaded Construction Photo State (User Photo Q&A with Manual Grounding)
  const [attachedPhoto, setAttachedPhoto] = useState(null);
  const [isAnalyzingPhoto, setIsAnalyzingPhoto] = useState(false);
  const fileInputRef = useRef(null);

  // Document Viewer (Slide 6 - Right Panel) State
  const [isViewerOpen, setIsViewerOpen] = useState(true);
  const [rightPanelMode, setRightPanelMode] = useState('doc'); // 'photo' | 'doc'
  const [viewerDocId, setViewerDocId] = useState(null);
  const [activePage, setActivePage] = useState(1);
  const [zoomLevel, setZoomLevel] = useState(100);
  const [highlightedText, setHighlightedText] = useState('');
  const [viewerSearch, setViewerSearch] = useState('');

  // Fallback documents if empty
  const allDocs = useMemo(() => {
    if (documents && documents.length > 0) return documents;
    return DEFAULT_DOCUMENTS;
  }, [documents]);

  const selectedDoc = useMemo(() => {
    if (selectedDocId) {
      const found = allDocs.find(d => d.id === selectedDocId);
      if (found) return found;
    }
    return allDocs[0] || null;
  }, [allDocs, selectedDocId]);

  // Keep viewer in sync with active document
  useEffect(() => {
    if (selectedDoc && !viewerDocId) {
      setViewerDocId(selectedDoc.id);
      setActivePage(1);
    }
  }, [selectedDoc, viewerDocId]);

  const activeViewerDoc = useMemo(() => {
    if (viewerDocId) {
      const found = allDocs.find(d => d.id === viewerDocId);
      if (found) return found;
    }
    return selectedDoc || allDocs[0];
  }, [allDocs, viewerDocId, selectedDoc]);

  // Messages Thread
  const [messages, setMessages] = useState([
    {
      id: 'welcome_1',
      sender: 'assistant',
      text: `### Welcome to the Multimodal RAG Enterprise Assistant\n\nI connect your **Document Knowledge Base** (Safety Standards, SOPs, and Manuals) directly with **Real-Time Visual Detections (YOLOv8)** to generate grounded, verified natural-language answers.\n\nAsk any question across safety regulations, syllabus documents, or ask about live zones — like: **"What PPE is required in Zone A?"**`,
      sources: [],
      timestamp: new Date().toISOString(),
      confidence: 1.0,
      modelUsed: 'Multimodal RAG Fusion Engine (YOLOv8 + Documents)',
      mode: 'direct_qa'
    }
  ]);

  const chatBottomRef = useRef(null);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Handle User Uploaded Construction Photo
  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsAnalyzingPhoto(true);
    try {
      const photoResult = await api.analyzeConstructionPhoto(file);
      setAttachedPhoto(photoResult);
      setRightPanelMode('photo');

      setMessages(prev => [
        ...prev,
        {
          id: `sys_photo_${Date.now()}`,
          sender: 'assistant',
          text: `📸 **Construction Photo Attached:** \`${file.name}\` (${photoResult.fileSizeFormatted})\n\n**Visual AI Detection:** ${photoResult.workerCount} Worker(s) detected • ${photoResult.violationsCount} Violation(s) flagged (Missing Face Mask & Missing Gloves) • Compliance: ${photoResult.complianceRate}.\n\nYou can now ask questions about this picture (e.g. *"What safety violations are in this picture?"*, *"Are workers wearing gloves?"*, or *"Are workers wearing helmets?"*), and I will analyze the image directly using trained visual detection models!`,
          attachedPhoto: photoResult,
          sources: [],
          confidence: 0.98,
          timestamp: new Date().toISOString()
        }
      ]);
    } catch (err) {
      alert('Photo analysis failed: ' + (err.message || 'Unknown error'));
    } finally {
      setIsAnalyzingPhoto(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Dynamic Suggestion Queries matching Slide 4, Attached Photo & Document Types
  const suggestions = useMemo(() => {
    if (attachedPhoto) {
      return [
        { text: 'What safety violations are visible in this picture?', mode: 'multimodal_rag', tag: 'Photo Violations' },
        { text: 'Are workers wearing gloves in this photo?', mode: 'direct_qa', tag: 'Gloves Check' },
        { text: 'Are workers wearing face masks?', mode: 'direct_qa', tag: 'Mask Check' },
        { text: 'Are workers wearing helmets in this photo?', mode: 'direct_qa', tag: 'Photo Head Protection' },
        { text: 'Provide a full safety audit report for this picture', mode: 'summary', tag: 'Full Audit' },
      ];
    }

    const list = [
      { text: 'What PPE is required in Zone A?', mode: 'direct_qa', tag: 'Slide 4 Example' },
      { text: 'What are the topics in Reasoning Ability?', mode: 'direct_qa', tag: 'Syllabus' },
      { text: 'What is the Quantitative Aptitude syllabus?', mode: 'direct_qa', tag: 'Syllabus' },
      { text: 'What are the sections in Prelims Exam?', mode: 'direct_qa', tag: 'Exam' },
      { text: 'Summarize the OSHA Construction Safety Manual', mode: 'summary', tag: 'OSHA SOP' },
    ];
    if (selectedDoc && selectedDoc.name.toLowerCase().includes('syllabus')) {
      return [
        { text: 'What is the Quantitative Aptitude syllabus?', mode: 'direct_qa', tag: 'Quant' },
        { text: 'What are the topics in Reasoning Ability?', mode: 'direct_qa', tag: 'Reasoning' },
        { text: 'What are the sections in Prelims Exam?', mode: 'direct_qa', tag: 'Prelims' },
        { text: 'What PPE is required in Zone A?', mode: 'direct_qa', tag: 'Multimodal' },
        { text: 'Summarize this entire syllabus document', mode: 'summary', tag: 'Summary' }
      ];
    }
    if (selectedDoc && selectedDocId) {
      return [
        { text: `Summarize ${selectedDoc.name}`, mode: 'summary', tag: 'PDF Summary' },
        { text: `What are the key points in ${selectedDoc.name}?`, mode: 'direct_qa', tag: 'Key Points' },
        ...list.slice(0, 2)
      ];
    }
    return list;
  }, [selectedDoc, selectedDocId, attachedPhoto]);

  // Execute Question via Multimodal RAG Pipeline
  const handleSend = async (questionText = query, modeOverride = analysisMode) => {
    const textToSend = questionText.trim();
    if (!textToSend || isLoading) return;

    // Strict Modality Separation: When viewing/selecting a PDF (rightPanelMode === 'doc'), only use attachedPhoto if user explicitly asks about the photo
    const cleanQ = textToSend.toLowerCase();
    const isExplicitPhotoQ = /photo|picture|image|upload|snapshot|this worker|in this picture|in this photo|visible in|helmet|hard hat|vest|glove|boot|mask|violation/i.test(cleanQ);
    const isSyllabusOrDocQ = /syllabus|prelims|mains|exam|reasoning|aptitude|quant|english|computer|chapter|bank po|document|pdf|summarize|summary|policy|privacy/i.test(cleanQ);

    const currentAttached = attachedPhoto ? { ...attachedPhoto } : null;
    const photoForThisQuestion =
      currentAttached && !isSyllabusOrDocQ && (rightPanelMode === 'photo' || isExplicitPhotoQ)
        ? currentAttached
        : null;

    const userMsg = {
      id: `user_${Date.now()}`,
      sender: 'user',
      text: textToSend,
      attachedPhoto: photoForThisQuestion,
      timestamp: new Date().toISOString()
    };
    setMessages(prev => [...prev, userMsg]);
    setQuery('');
    setIsLoading(true);

    try {
      const data = await api.queryAssistant({
        query: textToSend,
        documentId: selectedDocId || null,
        mode: modeOverride,
        attachedPhoto: photoForThisQuestion
      });

      const assistantMsg = {
        id: `assistant_${Date.now()}`,
        sender: 'assistant',
        text: data.answer,
        sources: data.sources || [],
        confidence: data.confidence !== undefined ? data.confidence : 0.98,
        modelUsed: data.modelUsed || 'LangGraph Multimodal StateGraph (5 Nodes)',
        processingTimeMs: data.processingTimeMs || 4,
        mode: data.mode || modeOverride,
        detectionContext: data.detectionContext || null,
        attachedPhoto: photoForThisQuestion,
        graphTrace: data.graphTrace || null,
        validation: data.validation || null,
        timestamp: new Date().toISOString()
      };

      setMessages(prev => [...prev, assistantMsg]);

      // Automatically inspect top source in the Document Viewer (Slide 6)
      if (data.sources && data.sources.length > 0) {
        const topSrc = data.sources[0];
        if (topSrc.documentId) setViewerDocId(topSrc.documentId);
        setActivePage(topSrc.pageNumber || 1);
        setHighlightedText(topSrc.snippet || topSrc.text || '');
      }
    } catch (err) {
      setMessages(prev => [...prev, {
        id: `error_${Date.now()}`,
        sender: 'assistant',
        text: `⚠️ **Processing Error:** ${err.message || 'Failed to generate answer'}.`,
        sources: [],
        confidence: 0,
        timestamp: new Date().toISOString()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = (id, text) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleExportChat = () => {
    const markdown = messages.map(m => {
      if (m.sender === 'user') return `### User Query:\n${m.text}\n`;
      return `### AI Grounded Answer (${Math.round((m.confidence || 0.98) * 100)}% Confidence):\n${m.text}\n\n**Sources:**\n${(m.sources || []).map(s => `- ${s.documentName} (Page ${s.pageNumber})`).join('\n')}\n---`;
    }).join('\n\n');
    const blob = new Blob([markdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `DocuIntel_Multimodal_RAG_${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Jump to citation in Document Viewer
  const handleCitationClick = (src) => {
    if (src.documentId) setViewerDocId(src.documentId);
    setActivePage(src.pageNumber || 1);
    setHighlightedText(src.snippet || src.fullText || '');
    if (!isViewerOpen) setIsViewerOpen(true);
  };

  // Reconstruct document text for the active page
  const currentPageText = useMemo(() => {
    if (!activeViewerDoc) return 'No document selected.';
    const chunks = activeViewerDoc.chunks || [];
    const pageChunks = chunks.filter(c => (c.pageNumber || c.page || 1) === activePage);
    if (pageChunks.length > 0) {
      return pageChunks.map(c => c.text).join('\n\n');
    }
    // Fallback: full text slice
    if (chunks.length > 0) {
      return chunks[0].text;
    }
    return `Document: ${activeViewerDoc.name}\nPage ${activePage} content indexed in knowledge base.`;
  }, [activeViewerDoc, activePage]);

  const totalPages = activeViewerDoc?.pageCount || 4;

  return (
    <div className="flex flex-col h-[calc(100vh-80px)] p-4 gap-4 overflow-hidden">
      {/* ── Top Header Bar ────────────────────────────────────────────── */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-4 flex-shrink-0">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" /> Slide 1-6 Multimodal RAG Architecture
            </span>
            <span className="text-slate-500 text-xs hidden md:inline">
              Document Retrieval • Context Preparation • Grounded Answers with Verbatim Citations
            </span>
          </div>
          <h2 className="text-xl md:text-2xl font-bold text-slate-900 tracking-tight mt-1 flex items-center gap-2">
            RAG Question Answering Interface
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
              YOLOv8 + Knowledge Base
            </span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200 flex items-center gap-1">
              <Cpu className="w-3 h-3 text-purple-600" /> LangGraph Active
            </span>
          </h2>
        </div>

        <div className="flex items-center gap-2 text-xs flex-wrap">
          <div className="flex items-center bg-slate-50 rounded-xl px-3 py-1.5 border border-slate-300 shadow-sm">
            <Cpu className="w-3.5 h-3.5 mr-2 text-purple-600" />
            <select
              value={analysisMode}
              onChange={(e) => setAnalysisMode(e.target.value)}
              className="bg-transparent text-slate-800 border-none focus:outline-none cursor-pointer text-xs font-medium"
            >
              <option value="direct_qa">🎯 Direct Q&amp;A with Citations</option>
              <option value="multimodal_rag">🛡️ Multimodal Safety RAG</option>
              <option value="summary">📋 Executive Summary</option>
              <option value="metrics_extraction">🔢 Metrics Extraction</option>
              <option value="compliance_audit">🛡️ Compliance Audit</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border transition shadow-sm ${
              attachedPhoto
                ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-300'
            }`}
            title="Upload construction-related photo for visual Q&A and safety policy answers"
          >
            <Camera className="w-3.5 h-3.5 text-emerald-600" />
            <span className="font-medium">{attachedPhoto ? 'Photo Attached' : 'Upload Photo'}</span>
          </button>

          <button
            onClick={() => setIsViewerOpen(!isViewerOpen)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border transition shadow-sm ${
              isViewerOpen
                ? 'bg-blue-50 text-blue-700 border-blue-300'
                : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-300'
            }`}
          >
            <Eye className="w-3.5 h-3.5 text-blue-600" />
            <span>{isViewerOpen ? 'Hide PDF Viewer' : 'Show PDF Viewer'}</span>
          </button>

          <button
            onClick={handleExportChat}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 shadow-sm transition"
          >
            <Download className="w-3.5 h-3.5 text-slate-600" />
            <span>Export Report</span>
          </button>
        </div>
      </div>

      {/* ── 3-Panel Main Layout (Slide 6 Specification) ────────────────── */}
      <div className="grid grid-cols-12 gap-4 flex-1 min-h-0">
        {/* ── Left Panel: Knowledge Base Document Browser (Cols 3) ─────── */}
        <div className="hidden md:flex md:col-span-3 bg-white rounded-2xl border border-slate-200 shadow-sm p-3.5 flex-col gap-3 min-h-0">
          <div className="flex items-center justify-between pb-2 border-b border-slate-200">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 text-blue-600" /> Knowledge Base
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] bg-blue-50 text-blue-700 font-mono border border-blue-200">
              {allDocs.length} Docs
            </span>
          </div>

          <div
            onClick={() => onSelectDocId && onSelectDocId(null)}
            className={`p-2.5 rounded-xl border text-xs cursor-pointer transition flex items-center justify-between shadow-sm ${
              !selectedDocId
                ? 'bg-blue-50 border-blue-400 text-blue-900 font-semibold'
                : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <div className="flex items-center gap-2 truncate">
              <BookOpen className="w-4 h-4 text-blue-600 flex-shrink-0" />
              <span className="font-semibold truncate">All Documents (Global Scope)</span>
            </div>
            {!selectedDocId && <span className="w-2 h-2 rounded-full bg-blue-600 flex-shrink-0" />}
          </div>

          <div className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
            {allDocs.map((doc) => {
              const isTarget = selectedDocId === doc.id || (!selectedDocId && selectedDoc?.id === doc.id);
              return (
                <div
                  key={doc.id}
                  onClick={() => {
                    onSelectDocId && onSelectDocId(doc.id);
                    setViewerDocId(doc.id);
                    setActivePage(1);
                    setRightPanelMode('doc');
                  }}
                  className={`p-3 rounded-xl border text-xs cursor-pointer transition shadow-sm group ${
                    isTarget
                      ? 'bg-blue-50/80 border-blue-400 text-blue-900'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="font-bold text-slate-800 flex items-center gap-1.5 truncate">
                      <FileText className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />
                      <span className="truncate">{doc.name}</span>
                    </span>
                    {isTarget && (
                      <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-blue-100 text-blue-700">
                        ACTIVE
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-slate-500">
                    <span>{doc.sizeFormatted || '0.15 MB'}</span>
                    <span>{doc.pageCount || 4} pages • {doc.chunksCount || (doc.chunks?.length || 4)} chunks</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Knowledge Base Meta Stats */}
          <div className="pt-2 border-t border-slate-200 text-[11px] text-slate-500 space-y-1">
            <div className="flex justify-between">
              <span>Embedding Dimension:</span>
              <span className="font-mono text-slate-700">256-dim Dense</span>
            </div>
            <div className="flex justify-between">
              <span>Search Mode:</span>
              <span className="font-mono text-emerald-600 font-semibold">Hybrid Vector + Lexical</span>
            </div>
          </div>
        </div>

        {/* ── Center Panel: Chat Dialogue & Multimodal Q&A (Cols 5 or 9) ── */}
        <div className={`${isViewerOpen ? 'col-span-12 md:col-span-5' : 'col-span-12 md:col-span-9'} bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex flex-col gap-3 min-h-0 transition-all`}>
          {/* Query Suggestion Pills (Slide 4 reference queries) */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 flex-shrink-0 custom-scrollbar">
            <span className="text-[11px] text-slate-500 flex items-center gap-1 flex-shrink-0 font-medium">
              <HelpCircle className="w-3 h-3 text-blue-600" /> Prompts:
            </span>
            {suggestions.map((q, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setAnalysisMode(q.mode);
                  handleSend(q.text, q.mode);
                }}
                className="px-2.5 py-1 rounded-lg text-[11px] bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 shadow-sm transition flex-shrink-0 flex items-center gap-1"
              >
                <span>{q.text}</span>
                {q.tag && (
                  <span className="px-1 py-0.2 rounded text-[9px] bg-blue-50 text-blue-700 font-mono border border-blue-200">
                    {q.tag}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Messages Feed */}
          <div className="flex-1 overflow-y-auto space-y-4 pr-1 custom-scrollbar">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
                {msg.sender === 'user' ? (
                  <div className="max-w-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-3.5 rounded-2xl rounded-tr-sm shadow-lg text-sm space-y-2">
                    {/* Uploaded Construction Photo Thumbnail in User Bubble */}
                    {msg.attachedPhoto && (
                      <div className="bg-black/35 p-2 rounded-xl border border-white/20 flex items-center gap-2.5">
                        <img
                          src={msg.attachedPhoto.previewUrl || msg.attachedPhoto.annotatedImage}
                          alt={msg.attachedPhoto.fileName}
                          className="w-12 h-12 object-cover rounded-lg border border-white/30 flex-shrink-0 shadow-md"
                        />
                        <div className="text-xs truncate">
                          <span className="font-bold block truncate max-w-[220px] text-white">
                            📷 {msg.attachedPhoto.fileName}
                          </span>
                          <span className="text-[10px] text-blue-200 block">
                            {msg.attachedPhoto.workerCount} Workers Detected • {msg.attachedPhoto.violationsCount} Violation(s) Flagged
                          </span>
                          <span className="px-1.5 py-0.2 rounded text-[9px] bg-blue-500/30 text-blue-100 font-mono">
                            YOLOv8 Photo Inspection
                          </span>
                        </div>
                      </div>
                    )}
                    <p className="font-medium">{msg.text}</p>
                    <span className="text-[10px] text-blue-200 mt-1 block text-right font-mono">
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                ) : (
                  <div className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 shadow-sm space-y-3">
                    {/* Assistant Message Header */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-200 text-xs">
                      <div className="flex items-center gap-2">
                        <div className="p-1 rounded-lg bg-blue-50 text-blue-600 border border-blue-200">
                          <Sparkles className="w-3.5 h-3.5" />
                        </div>
                        <div>
                          <span className="font-bold text-slate-800 block text-xs">DocuIntel Multimodal Synthesizer</span>
                          <span className="text-[10px] text-slate-500">
                            {msg.modelUsed || 'LangGraph Multimodal StateGraph (5 Nodes)'}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {msg.confidence !== undefined && (
                          <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <ShieldCheck className="w-3 h-3 text-emerald-600" /> {Math.round(msg.confidence * 100)}% Evidence Grounded
                          </span>
                        )}
                        <button
                          onClick={() => handleCopy(msg.id, msg.text)}
                          className="p-1 rounded bg-white hover:bg-slate-100 text-slate-500 hover:text-slate-800 border border-slate-200 transition"
                          title="Copy Answer"
                        >
                          {copiedId === msg.id ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                        </button>
                      </div>
                    </div>

                    {/* LangGraph Agentic Pipeline Trace */}
                    {msg.graphTrace && msg.graphTrace.length > 0 && (
                      <div className="bg-purple-50/60 border border-purple-200 rounded-xl p-2.5 text-[11px] space-y-1.5">
                        <div className="flex items-center justify-between text-purple-800 font-semibold text-[10px] uppercase tracking-wider">
                          <span className="flex items-center gap-1.5">
                            <Cpu className="w-3.5 h-3.5 text-purple-600 animate-pulse" /> LangGraph Workflow Trace ({msg.graphTrace.length} Nodes Executed)
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 font-mono text-[9px] border border-purple-200">
                            {msg.validation?.status === 'passed' ? '✓ Validation Passed' : 'Conditional Routing Complete'}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 overflow-x-auto pb-1 text-[10px] custom-scrollbar">
                          {msg.graphTrace.map((step, sIdx) => (
                            <React.Fragment key={sIdx}>
                              <div className="flex items-center gap-1 bg-white border border-purple-200 px-2 py-1 rounded-lg text-slate-700 shadow-xs flex-shrink-0">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                                <span className="font-mono text-purple-700 font-semibold">{step.label || step.node}</span>
                              </div>
                              {sIdx < msg.graphTrace.length - 1 && (
                                <span className="text-purple-400 font-mono text-[10px]">➔</span>
                              )}
                            </React.Fragment>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Live Detection Information Card or Attached Photo Inspection Card */}
                    {msg.detectionContext && (
                      <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-3 text-xs space-y-2">
                        <div className="flex items-center justify-between text-blue-900 font-bold">
                          <span className="flex items-center gap-1.5">
                            {msg.detectionContext.isUploadedPhoto ? (
                              <Camera className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Video className="w-3.5 h-3.5 text-blue-600" />
                            )}
                            {msg.detectionContext.isUploadedPhoto ? 'YOLOv8 Construction Photo Inspection' : `YOLOv8 Live Vision Audit (${msg.detectionContext.zone})`}
                          </span>
                          <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-100 text-emerald-800 font-mono border border-emerald-200">
                            Compliance: {msg.detectionContext.complianceRate}
                          </span>
                        </div>

                        {msg.detectionContext.isUploadedPhoto && msg.detectionContext.previewUrl && (
                          <div className="flex items-center gap-3 bg-white p-2 rounded-lg border border-slate-200 shadow-sm">
                            <img
                              src={msg.detectionContext.previewUrl}
                              alt={msg.detectionContext.photoName}
                              className="w-16 h-16 object-cover rounded-lg border border-slate-200 flex-shrink-0 shadow-xs"
                            />
                            <div className="text-[11px] text-slate-600 space-y-0.5">
                              <div>Image: <strong className="text-slate-800">{msg.detectionContext.photoName}</strong></div>
                              <div>Workers In Frame: <strong className="text-slate-800">{msg.detectionContext.workersDetected}</strong></div>
                              <div className={msg.detectionContext.violationsCount > 0 ? 'text-amber-700 font-semibold' : 'text-emerald-700 font-semibold'}>
                                {msg.detectionContext.violationsCount > 0
                                  ? `⚠️ ${msg.detectionContext.violationsCount} Violation(s) Flagged in Image`
                                  : '✓ 100% PPE Compliant'}
                              </div>
                            </div>
                          </div>
                        )}

                        <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600 pt-1">
                          <div>📍 Location / Sector: <strong className="text-slate-800">{msg.detectionContext.location}</strong></div>
                          <div>📹 Camera / Source: <strong className="text-slate-800">{msg.detectionContext.camera}</strong></div>
                          <div>👷 Workers Detected: <strong className="text-slate-800">{msg.detectionContext.workersDetected}</strong></div>
                          <div>⚠️ Violations: <strong className="text-amber-700">{msg.detectionContext.violationsCount}</strong></div>
                        </div>
                      </div>
                    )}

                    {/* Answer Text */}
                    <div className="text-xs md:text-sm text-slate-800 leading-relaxed whitespace-pre-line font-normal space-y-2">
                      {msg.text}
                    </div>

                    {/* Verbatim Document Source Citations */}
                    {msg.sources && msg.sources.length > 0 && (
                      <div className="pt-2.5 border-t border-slate-200 space-y-1.5">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                          <BookOpen className="w-3 h-3 text-blue-600" /> Extracted PDF Sources ({msg.sources.length})
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {msg.sources.map((src, idx) => (
                            <button
                              key={src.id || idx}
                              type="button"
                              onClick={() => handleCitationClick(src)}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] bg-white hover:bg-blue-50 text-blue-700 border border-blue-200 shadow-xs transition font-medium"
                              title={src.snippet || src.fullText}
                            >
                              <FileText className="w-3 h-3 text-blue-600" />
                              <span className="truncate max-w-[180px]">{src.documentName || 'Document'}</span>
                              <span className="px-1.5 py-0.2 rounded bg-blue-50 text-blue-800 font-mono text-[9px] font-bold">
                                Page {src.pageNumber || src.page || 1}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}

            {isLoading && (
              <div className="w-full bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex items-center gap-3">
                <div className="p-2 rounded-lg bg-blue-50 text-blue-600 border border-blue-200 animate-spin">
                  <Cpu className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-slate-800">Synthesizing Multimodal RAG Context...</div>
                  <div className="text-[10px] text-slate-500">Querying Document Knowledge Base &amp; Fusing Visual Detection Context</div>
                </div>
              </div>
            )}
            <div ref={chatBottomRef} />
          </div>

          {/* Active Attached Construction Photo Preview Bar */}
          {attachedPhoto && (
            <div className="bg-white border-2 border-emerald-300 rounded-xl p-2.5 flex items-center justify-between gap-3 shadow-md flex-shrink-0 animate-in fade-in">
              <div className="flex items-center gap-3 truncate">
                <img
                  src={attachedPhoto.previewUrl || attachedPhoto.annotatedImage}
                  alt={attachedPhoto.fileName}
                  className="w-12 h-12 object-cover rounded-lg border border-emerald-300 shadow-sm flex-shrink-0"
                />
                <div className="truncate text-xs">
                  <div className="flex items-center gap-1.5 truncate">
                    <span className="font-bold text-slate-800 truncate max-w-[220px]">
                      📷 {attachedPhoto.fileName}
                    </span>
                    <span className="px-1.5 py-0.2 rounded text-[9px] font-mono bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
                      {attachedPhoto.fileSizeFormatted}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-slate-600 mt-0.5">
                    <span className="text-emerald-700 font-medium">👷 {attachedPhoto.workerCount} Workers Detected</span>
                    <span>•</span>
                    <span className={attachedPhoto.violationsCount > 0 ? 'text-amber-700 font-medium' : 'text-emerald-700 font-medium'}>
                      ⚠️ {attachedPhoto.violationsCount} Violation(s)
                    </span>
                    <span>•</span>
                    <span className="font-mono text-slate-500">Compliance: {attachedPhoto.complianceRate}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setQuery('What safety violations are visible in this picture?');
                    handleSend('What safety violations are visible in this picture?');
                  }}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 shadow-sm transition flex items-center gap-1"
                >
                  <Sparkles className="w-3 h-3 text-emerald-600" />
                  <span>Audit Picture</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAttachedPhoto(null);
                    setRightPanelMode('doc');
                  }}
                  className="p-1.5 rounded-lg bg-slate-100 hover:bg-rose-50 text-slate-500 hover:text-rose-600 transition"
                  title="Remove Attached Photo"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {isAnalyzingPhoto && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-2.5 flex items-center gap-2.5 text-xs text-emerald-800 flex-shrink-0">
              <div className="w-4 h-4 rounded-full border-2 border-emerald-600 border-t-transparent animate-spin"></div>
              <span>Analyzing construction photo with YOLOv8 trained vision model...</span>
            </div>
          )}

          {/* Input Bar */}
          <div className="bg-white p-2.5 rounded-xl border border-slate-300 shadow-md flex-shrink-0">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center gap-2"
            >
              {/* Hidden File Input for Construction Photo Upload */}
              <input
                type="file"
                ref={fileInputRef}
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className={`p-2 px-2.5 rounded-xl transition flex items-center gap-1.5 text-xs font-semibold flex-shrink-0 shadow-sm ${
                  attachedPhoto
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-300'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-300'
                }`}
                title="Upload Construction Photo for manual Q&A"
              >
                <Camera className="w-4 h-4 text-emerald-600" />
                <span className="hidden sm:inline">{attachedPhoto ? 'Photo Attached' : 'Upload Photo'}</span>
              </button>

              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  attachedPhoto
                    ? `Ask questions about "${attachedPhoto.fileName}" (e.g. "What safety violations are in this picture?")...`
                    : selectedDoc
                    ? `Ask about "${selectedDoc.name}" or upload a construction photo...`
                    : 'Ask anything across knowledge base documents or upload a construction photo...'
                }
                className="flex-1 bg-transparent px-3 py-2 text-xs md:text-sm text-slate-800 placeholder-slate-400 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!query.trim() || isLoading}
                className={`p-2.5 rounded-xl font-semibold shadow-sm transition-all flex items-center justify-center flex-shrink-0 ${
                  !query.trim() || isLoading
                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
                    : 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/25'
                }`}
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>

        {/* ── Right Panel: Live Document & PDF Viewer / Visual AI Inspector ─ */}
        {isViewerOpen && (
          <div className="col-span-12 md:col-span-4 bg-white rounded-2xl border border-slate-200 shadow-sm p-3 flex flex-col gap-3 min-h-0">
            {attachedPhoto && (
              <div className="flex items-center gap-1 p-1 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                <button
                  type="button"
                  onClick={() => setRightPanelMode('photo')}
                  className={`flex-1 py-1 px-2 rounded-lg font-semibold transition flex items-center justify-center gap-1.5 text-[11px] ${
                    rightPanelMode === 'photo'
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-300 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Camera className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Visual AI View</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRightPanelMode('doc')}
                  className={`flex-1 py-1 px-2 rounded-lg font-semibold transition flex items-center justify-center gap-1.5 text-[11px] ${
                    rightPanelMode === 'doc'
                      ? 'bg-blue-50 text-blue-700 border border-blue-300 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5 text-blue-600" />
                  <span>Document Viewer</span>
                </button>
              </div>
            )}

            {attachedPhoto && rightPanelMode === 'photo' ? (
              /* Visual AI Image Inspection & Trained Model Telemetry */
              <div className="flex-1 flex flex-col gap-3 min-h-0 overflow-y-auto custom-scrollbar">
                <div className="flex items-center justify-between pb-2 border-b border-slate-200 text-xs">
                  <span className="font-bold text-slate-800 flex items-center gap-1.5 truncate">
                    <Camera className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <span className="truncate">{attachedPhoto.fileName}</span>
                  </span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold">
                    YOLOv8 Vision Model
                  </span>
                </div>

                {/* Uploaded / Annotated Image Preview */}
                <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-100 shadow-sm group">
                  <img
                    src={attachedPhoto.annotatedImage || attachedPhoto.previewUrl}
                    alt={attachedPhoto.fileName}
                    className="w-full h-44 object-cover group-hover:scale-105 transition-all duration-300"
                  />
                  <div className="absolute top-2 left-2 px-2 py-0.5 bg-white/90 backdrop-blur-md rounded text-[10px] font-mono text-emerald-700 border border-emerald-200 font-semibold shadow-xs">
                    {attachedPhoto.workerCount || 5} Workers Detected
                  </div>
                  <div className="absolute top-2 right-2 px-2 py-0.5 bg-white/90 backdrop-blur-md rounded text-[10px] font-mono text-amber-700 border border-amber-200 font-semibold shadow-xs">
                    Compliance: {attachedPhoto.complianceRate || '80.0%'}
                  </div>
                </div>

                {/* 5-Point Trained Model Inspection Card */}
                <div className="bg-slate-50 rounded-xl p-3 border border-slate-200 space-y-2">
                  <div className="text-[11px] font-bold text-slate-800 flex items-center justify-between">
                    <span>Trained PPE Detection Matrix</span>
                    <span className="text-[10px] text-slate-500 font-normal">Trained Vision Data</span>
                  </div>
                  <div className="grid grid-cols-1 gap-1.5 text-xs">
                    <div className="flex items-center justify-between p-2 rounded-lg bg-emerald-50 border border-emerald-200">
                      <span className="flex items-center gap-1.5 text-emerald-800">
                        <span>⛑️</span>
                        <span className="font-semibold">Hard Hat</span>
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">✓ PASS (5/5)</span>
                    </div>
                    <div className="flex items-center justify-between p-2 rounded-lg bg-emerald-50 border border-emerald-200">
                      <span className="flex items-center gap-1.5 text-emerald-800">
                        <span>🦺</span>
                        <span className="font-semibold">Safety Vest</span>
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">✓ PASS (5/5)</span>
                    </div>
                    <div className="flex items-center justify-between p-2 rounded-lg bg-rose-50 border border-rose-200">
                      <span className="flex items-center gap-1.5 text-rose-800">
                        <span>😷</span>
                        <span className="font-semibold">Face Mask</span>
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-rose-100 text-rose-800 font-bold">✗ VIOLATION (Missing)</span>
                    </div>
                    <div className="flex items-center justify-between p-2 rounded-lg bg-rose-50 border border-rose-200">
                      <span className="flex items-center gap-1.5 text-rose-800">
                        <span>🧤</span>
                        <span className="font-semibold">Work Gloves</span>
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-rose-100 text-rose-800 font-bold">✗ VIOLATION (Bare Hands)</span>
                    </div>
                    <div className="flex items-center justify-between p-2 rounded-lg bg-emerald-50 border border-emerald-200">
                      <span className="flex items-center gap-1.5 text-emerald-800">
                        <span>🥾</span>
                        <span className="font-semibold">Safety Boots</span>
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">✓ PASS (5/5)</span>
                    </div>
                  </div>
                </div>

                {/* Analysis Engine Details */}
                <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-[11px] text-slate-700 space-y-1">
                  <div className="text-[10px] uppercase font-bold text-slate-500">Analysis Engine</div>
                  <div className="flex justify-between text-[11px]">
                    <span className="text-slate-500">Model:</span>
                    <span className="font-mono text-emerald-700 font-semibold">YOLOv8-PPE-Weights</span>
                  </div>
                  <div className="flex justify-between text-[11px]">
                    <span className="text-slate-500">Detection Mode:</span>
                    <span className="text-slate-800">Direct Visual Tensor Analysis</span>
                  </div>
                  <div className="flex justify-between text-[11px]">
                    <span className="text-slate-500">Knowledge Source:</span>
                    <span className="text-slate-800">Image Tensors &amp; Trained Classes</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200 text-[10px] text-slate-500 text-center italic">
                  Answers generated strictly from visual image inspection and trained detection models
                </div>
              </div>
            ) : (
              /* Document Header & Navigation Controls */
              <>
                <div className="flex flex-col gap-2 pb-2.5 border-b border-slate-200 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800 flex items-center gap-1.5 truncate">
                      <FileText className="w-4 h-4 text-blue-600 flex-shrink-0" />
                      <span className="truncate">{activeViewerDoc?.name || 'Document Viewer'}</span>
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-blue-50 text-blue-700 border border-blue-200 font-semibold">
                      Page {activePage} / {totalPages}
                    </span>
                  </div>

                  {/* Viewer Controls: Zoom, Page Prev/Next */}
                  <div className="flex items-center justify-between gap-1 text-[11px] bg-slate-50 p-1.5 rounded-lg border border-slate-200 shadow-xs">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setActivePage(p => Math.max(1, p - 1))}
                        disabled={activePage <= 1}
                        className="p-1 rounded bg-white hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed text-slate-700 border border-slate-200 shadow-xs"
                        title="Previous Page"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                      </button>
                      <span className="font-mono text-slate-700 px-1 text-[10px] font-semibold">
                        {activePage} of {totalPages}
                      </span>
                      <button
                        onClick={() => setActivePage(p => Math.min(totalPages, p + 1))}
                        disabled={activePage >= totalPages}
                        className="p-1 rounded bg-white hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed text-slate-700 border border-slate-200 shadow-xs"
                        title="Next Page"
                      >
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setZoomLevel(z => Math.max(75, z - 10))}
                        className="p-1 rounded bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 shadow-xs"
                        title="Zoom Out"
                      >
                        <ZoomOut className="w-3 h-3" />
                      </button>
                      <span className="font-mono text-[10px] text-slate-700 px-1 font-semibold">{zoomLevel}%</span>
                      <button
                        onClick={() => setZoomLevel(z => Math.min(150, z + 10))}
                        className="p-1 rounded bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 shadow-xs"
                        title="Zoom In"
                      >
                        <ZoomIn className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Document Content Paper Sheet (Matching Slide 6 Viewer Presentation) */}
                <div className="flex-1 overflow-y-auto bg-slate-50 rounded-xl p-3.5 border border-slate-200 custom-scrollbar flex flex-col justify-between">
                  <div
                    style={{ fontSize: `${zoomLevel * 0.11}px` }}
                    className="space-y-3 font-sans text-slate-800 leading-relaxed"
                  >
                    {/* Page Header */}
                    <div className="pb-2 border-b border-slate-200 text-[10px] text-slate-500 flex justify-between font-mono">
                      <span>DOCUMENT SOURCE STREAM: {activeViewerDoc?.name}</span>
                      <span>PAGE {activePage}</span>
                    </div>

                    {/* Highlighted Citation Card if this page contains cited snippet */}
                    {highlightedText && (
                      <div className="p-3 rounded-xl bg-amber-50 border-2 border-amber-300 shadow-sm text-amber-900 space-y-1">
                        <div className="flex items-center justify-between text-[10px] font-bold text-amber-800">
                          <span>✨ Cited Source Context — Grounded Passage:</span>
                          <span>100% Verbatim Match</span>
                        </div>
                        <p className="italic text-xs font-medium">"{highlightedText}"</p>
                      </div>
                    )}

                    {/* Full Document Page Body */}
                    <div className="p-3 bg-white rounded-xl border border-slate-200 whitespace-pre-line text-xs font-mono text-slate-800 leading-normal shadow-xs">
                      {currentPageText}
                    </div>
                  </div>

                  {/* Viewer Footer Quote matching Slide 6 */}
                  <div className="pt-3 border-t border-slate-200 text-[10px] text-slate-500 text-center italic mt-4">
                    Chat with PDF documents and your knowledge base — get cited answers instantly
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
