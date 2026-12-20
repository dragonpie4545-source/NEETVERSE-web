import { useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  BookOpen,
  BrainCircuit,
  ChevronLeft,
  ChevronRight,
  Crown,
  Eraser,
  FileUp,
  Highlighter,
  Lock,
  Maximize2,
  Minimize2,
  PenTool,
  Search,
  StickyNote,
  Trash2,
  Undo2,
  Volume2,
  VolumeX,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type {
  AnnotationStyle,
  BookAnnotation,
  BookResource,
  DrawingStroke,
  HighlightColor,
  PlanId,
  Subject,
} from '../types';
import { canAccessBookTier } from '../utils/neetLogic';

interface BookPassViewProps {
  books: BookResource[];
  planId: PlanId;
  bookmarks: Record<string, number[]>;
  lastPageMap: Record<string, number>;
  annotations: BookAnnotation[];
  drawings: Record<string, DrawingStroke[]>;
  readingMinutes: number;
  onTogglePageBookmark: (bookId: string, pageNumber: number) => void;
  onSetLastPage: (bookId: string, pageNumber: number) => void;
  onAddAnnotation: (ann: BookAnnotation) => void;
  onDeleteAnnotation: (id: string) => void;
  onSaveDrawings: (key: string, strokes: DrawingStroke[]) => void;
  onAskAiWithContext: (prompt: string, context: string, subject: Subject) => void;
  onRequestUpgrade: (featureName: string, requiredPlan: 'plus' | 'pro') => void;
}

const HIGHLIGHT_CLASSES: Record<HighlightColor, string> = {
  yellow: 'bg-yellow-300/45 border-yellow-400/60',
  green: 'bg-emerald-300/40 border-emerald-400/60',
  pink: 'bg-pink-300/40 border-pink-400/60',
  blue: 'bg-sky-300/40 border-sky-400/60',
  orange: 'bg-orange-300/40 border-orange-400/60',
};

export function BookPassView({
  books,
  planId,
  bookmarks,
  lastPageMap,
  annotations,
  drawings,
  readingMinutes,
  onTogglePageBookmark,
  onSetLastPage,
  onAddAnnotation,
  onDeleteAnnotation,
  onSaveDrawings,
  onAskAiWithContext,
  onRequestUpgrade,
}: BookPassViewProps) {
  const [subView, setSubView] = useState<'library' | 'highlights' | 'notes'>('library');
  const [subjectFilter, setSubjectFilter] = useState<'All' | 'Biology' | 'Physics' | 'Chemistry'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeBook, setActiveBook] = useState<BookResource | null>(null);
  const [pageNum, setPageNum] = useState(1);
  const [zoom, setZoom] = useState(100);
  const [fontSize, setFontSize] = useState(15);
  const [readerTheme, setReaderTheme] = useState<'dark' | 'light' | 'sepia'>('dark');
  const [fullscreen, setFullscreen] = useState(false);
  const [bookSearch, setBookSearch] = useState('');

  // Annotation controls
  const [selectedColor, setSelectedColor] = useState<HighlightColor>('yellow');
  const [selectedStyle, setSelectedStyle] = useState<AnnotationStyle>('highlight');
  const [selectedSnippet, setSelectedSnippet] = useState('');
  const [noteInput, setNoteInput] = useState('');

  // Canvas drawing controls
  const [drawMode, setDrawMode] = useState(false);
  const [eraserMode, setEraserMode] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingNowRef = useRef(false);
  const currentStrokeRef = useRef<DrawingStroke | null>(null);

  // Local PDF upload viewer
  const [localPdfUrl, setLocalPdfUrl] = useState<string | null>(null);
  const [localPdfName, setLocalPdfName] = useState<string>('');
  const pdfInputRef = useRef<HTMLInputElement>(null);

  // Text-to-Speech
  const [speaking, setSpeaking] = useState(false);

  const openBook = (book: BookResource) => {
    if (!canAccessBookTier(planId, book.tier)) {
      onRequestUpgrade(`Smart Book Pass: ${book.title}`, book.tier === 'pro' ? 'pro' : 'plus');
      return;
    }
    const resume = lastPageMap[book.id] || 1;
    setActiveBook(book);
    setPageNum(Math.min(resume, book.pages.length));
    setLocalPdfUrl(null);
  };

  const handlePageChange = (next: number) => {
    if (!activeBook) return;
    const clamped = Math.max(1, Math.min(activeBook.pages.length, next));
    setPageNum(clamped);
    onSetLastPage(activeBook.id, clamped);
    window.speechSynthesis?.cancel();
    setSpeaking(false);
  };

  const drawKey = activeBook ? `${activeBook.id}_p${pageNum}` : '';
  const pageStrokes = drawKey ? drawings[drawKey] || [] : [];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !activeBook) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const s of pageStrokes) {
      if (s.points.length < 2) continue;
      ctx.beginPath();
      ctx.lineWidth = s.width;
      ctx.lineCap = 'round';
      ctx.strokeStyle = s.color;
      ctx.globalCompositeOperation = s.eraser ? 'destination-out' : 'source-over';
      ctx.moveTo(s.points[0].x, s.points[0].y);
      s.points.slice(1).forEach((p) => ctx.lineTo(p.x, p.y));
      ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';
  }, [activeBook, pageNum, pageStrokes]);

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawMode || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * canvasRef.current.width;
    const y = ((e.clientY - rect.top) / rect.height) * canvasRef.current.height;
    drawingNowRef.current = true;
    currentStrokeRef.current = {
      color: eraserMode ? '#000' : '#38bdf8',
      width: eraserMode ? 18 : 2.5,
      eraser: eraserMode,
      points: [{ x, y }],
    };
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawMode || !drawingNowRef.current || !currentStrokeRef.current || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * canvasRef.current.width;
    const y = ((e.clientY - rect.top) / rect.height) * canvasRef.current.height;
    currentStrokeRef.current.points.push({ x, y });
    const ctx = canvasRef.current.getContext('2d');
    if (ctx) {
      const pts = currentStrokeRef.current.points;
      ctx.beginPath();
      ctx.lineWidth = currentStrokeRef.current.width;
      ctx.lineCap = 'round';
      ctx.strokeStyle = currentStrokeRef.current.color;
      ctx.globalCompositeOperation = currentStrokeRef.current.eraser ? 'destination-out' : 'source-over';
      ctx.moveTo(pts[pts.length - 2].x, pts[pts.length - 2].y);
      ctx.lineTo(x, y);
      ctx.stroke();
      ctx.globalCompositeOperation = 'source-over';
    }
  };

  const handleCanvasPointerUp = () => {
    if (!drawingNowRef.current || !currentStrokeRef.current || !drawKey) return;
    drawingNowRef.current = false;
    onSaveDrawings(drawKey, [...pageStrokes, currentStrokeRef.current]);
    currentStrokeRef.current = null;
  };

  const handleUndoStroke = () => {
    if (!drawKey || pageStrokes.length === 0) return;
    onSaveDrawings(drawKey, pageStrokes.slice(0, -1));
  };

  const handleSaveHighlight = () => {
    if (!activeBook) return;
    const text = selectedSnippet.trim() || window.getSelection()?.toString().trim() || '';
    if (!text) return;
    onAddAnnotation({
      id: `ann-${Date.now()}`,
      bookId: activeBook.id,
      bookTitle: activeBook.title,
      subject: activeBook.subject,
      pageNumber: pageNum,
      selectedText: text.slice(0, 320),
      color: selectedColor,
      style: selectedStyle,
      note: noteInput.trim(),
      createdAt: new Date().toISOString(),
    });
    setSelectedSnippet('');
    setNoteInput('');
  };

  const handleTtsToggle = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 1;
    utter.onend = () => setSpeaking(false);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utter);
    setSpeaking(true);
  };

  const handleLocalPdfUpload = (file: File | null) => {
    if (!file) return;
    if (localPdfUrl) URL.revokeObjectURL(localPdfUrl);
    const url = URL.createObjectURL(file);
    setLocalPdfUrl(url);
    setLocalPdfName(file.name);
    setActiveBook(null);
  };

  const filteredBooks = books.filter((b) => {
    if (subjectFilter === 'Biology' && b.subject !== 'Botany' && b.subject !== 'Zoology') return false;
    if (subjectFilter === 'Physics' && b.subject !== 'Physics') return false;
    if (subjectFilter === 'Chemistry' && b.subject !== 'Chemistry') return false;
    if (searchQuery && !`${b.title} ${b.category} ${b.subject}`.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  // ---- Active Smart Reader Screen ----
  if (localPdfUrl) {
    return (
      <div className="space-y-4">
        <div className="glass-panel rounded-xl px-4 py-3 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              URL.revokeObjectURL(localPdfUrl);
              setLocalPdfUrl(null);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-sky-400 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" /> Back to Library
          </button>
          <span className="text-xs font-medium truncate text-slate-700 dark:text-slate-200">{localPdfName}</span>
          <span className="text-[11px] font-mono text-slate-500">Local Device PDF</span>
        </div>
        <iframe
          src={localPdfUrl}
          title={localPdfName}
          className="w-full h-[78vh] rounded-2xl border border-slate-300 dark:border-slate-700 bg-white"
        />
      </div>
    );
  }

  if (activeBook) {
    const page = activeBook.pages[pageNum - 1];
    const isBookmarked = (bookmarks[activeBook.id] || []).includes(pageNum);
    const pageAnns = annotations.filter((a) => a.bookId === activeBook.id && a.pageNumber === pageNum);
    const themeCls =
      readerTheme === 'sepia'
        ? 'bg-[#f4ecd8] text-[#3a2f1e] border-[#d6c7a1]'
        : readerTheme === 'light'
          ? 'bg-white text-slate-900 border-slate-300'
          : 'bg-[#0b1222] text-slate-100 border-sky-500/20';

    const pagePlainText = `${page.heading}. ${page.paragraphs.join(' ')} ${page.keyLines.join(' ')}`;

    return (
      <div className={`${fullscreen ? 'fixed inset-0 z-50 p-4 overflow-y-auto bg-[#050811]' : 'space-y-4'}`}>
        {/* Reader Toolbar */}
        <div className="glass-panel rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              window.speechSynthesis?.cancel();
              setSpeaking(false);
              setFullscreen(false);
              setActiveBook(null);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-sky-400 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" /> Library
          </button>

          <div className="flex flex-wrap items-center gap-1.5">
            {(['dark', 'light', 'sepia'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setReaderTheme(t)}
                className={`px-2 py-1 rounded text-[11px] capitalize border cursor-pointer ${
                  readerTheme === t ? 'border-blue-500 bg-blue-500/15 text-blue-600 dark:text-sky-300' : 'border-slate-300 dark:border-slate-700 text-slate-500'
                }`}
              >
                {t}
              </button>
            ))}
            <button type="button" onClick={() => setZoom((z) => Math.max(85, z - 10))} className="p-1.5 rounded border border-slate-300 dark:border-slate-700 cursor-pointer" aria-label="Zoom out"><ZoomOut className="w-3.5 h-3.5" /></button>
            <button type="button" onClick={() => setZoom((z) => Math.min(130, z + 10))} className="p-1.5 rounded border border-slate-300 dark:border-slate-700 cursor-pointer" aria-label="Zoom in"><ZoomIn className="w-3.5 h-3.5" /></button>
            <button type="button" onClick={() => setFontSize((f) => (f >= 20 ? 14 : f + 2))} className="px-2 py-1 rounded border border-slate-300 dark:border-slate-700 text-[11px] font-mono cursor-pointer">A+</button>
            <button type="button" onClick={() => handleTtsToggle(pagePlainText)} className="p-1.5 rounded border border-slate-300 dark:border-slate-700 cursor-pointer" aria-label="Read aloud">
              {speaking ? <VolumeX className="w-3.5 h-3.5 text-rose-400" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={() => {
                setDrawMode((d) => !d);
                setEraserMode(false);
              }}
              className={`p-1.5 rounded border cursor-pointer ${drawMode && !eraserMode ? 'border-sky-500 bg-sky-500/20 text-sky-400' : 'border-slate-300 dark:border-slate-700'}`}
              aria-label="Toggle draw"
            >
              <PenTool className="w-3.5 h-3.5" />
            </button>
            {drawMode && (
              <>
                <button type="button" onClick={() => setEraserMode((e) => !e)} className={`p-1.5 rounded border cursor-pointer ${eraserMode ? 'border-amber-500 bg-amber-500/20 text-amber-400' : 'border-slate-300 dark:border-slate-700'}`} aria-label="Eraser"><Eraser className="w-3.5 h-3.5" /></button>
                <button type="button" onClick={handleUndoStroke} className="p-1.5 rounded border border-slate-300 dark:border-slate-700 cursor-pointer" aria-label="Undo stroke"><Undo2 className="w-3.5 h-3.5" /></button>
              </>
            )}
            <button type="button" onClick={() => onTogglePageBookmark(activeBook.id, pageNum)} className="p-1.5 rounded border border-slate-300 dark:border-slate-700 cursor-pointer" aria-label="Bookmark page">
              {isBookmarked ? <BookmarkCheck className="w-3.5 h-3.5 text-amber-400" /> : <Bookmark className="w-3.5 h-3.5" />}
            </button>
            <button type="button" onClick={() => setFullscreen((f) => !f)} className="p-1.5 rounded border border-slate-300 dark:border-slate-700 cursor-pointer" aria-label="Toggle fullscreen">
              {fullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-5 mt-4">
          {/* Reader Page + Freehand Canvas Overlay */}
          <div className="lg:col-span-8 space-y-3">
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={bookSearch}
                  onChange={(e) => setBookSearch(e.target.value)}
                  placeholder="Search text inside this guide..."
                  className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs"
                />
              </div>
              <div className="text-xs font-mono tabular-nums text-slate-500">
                Page {pageNum}/{activeBook.pages.length}
              </div>
            </div>

            <div className={`relative rounded-2xl border p-6 sm:p-10 shadow-xl overflow-hidden ${themeCls}`} style={{ fontSize: `${(fontSize * zoom) / 100}px` }}>
              <div className="text-[11px] font-mono uppercase tracking-wider opacity-70 mb-2">
                {activeBook.subject} · {page.chapter}
              </div>
              <h3 className="font-display font-bold text-xl sm:text-2xl mb-5">{page.heading}</h3>

              <div className="space-y-4 leading-relaxed select-text">
                {page.paragraphs.map((p) => {
                  const matched = bookSearch.trim() && p.toLowerCase().includes(bookSearch.trim().toLowerCase());
                  return (
                    <p
                      key={p}
                      onMouseUp={() => {
                        const sel = window.getSelection()?.toString().trim();
                        if (sel) setSelectedSnippet(sel);
                      }}
                      className={matched ? 'bg-yellow-300/30 rounded px-1' : ''}
                    >
                      {p}
                    </p>
                  );
                })}
              </div>

              {page.formulaBox && (
                <div className="mt-6 p-4 rounded-xl bg-blue-600/10 border border-blue-500/30 font-mono text-xs">
                  {page.formulaBox}
                </div>
              )}

              <div className="mt-6 pt-4 border-t border-current/15 space-y-2">
                <div className="text-[11px] font-mono uppercase tracking-wider opacity-75">High-Yield NCERT Lines</div>
                {page.keyLines.map((line) => (
                  <button
                    key={line}
                    type="button"
                    onClick={() => setSelectedSnippet(line)}
                    className="block w-full text-left text-xs p-2.5 rounded-lg bg-current/5 hover:bg-blue-500/15 transition-colors cursor-pointer"
                  >
                    • {line}
                  </button>
                ))}
              </div>

              {/* Freehand Annotation Canvas */}
              <canvas
                ref={canvasRef}
                width={800}
                height={700}
                onPointerDown={handleCanvasPointerDown}
                onPointerMove={handleCanvasPointerMove}
                onPointerUp={handleCanvasPointerUp}
                onPointerLeave={handleCanvasPointerUp}
                className={`absolute inset-0 w-full h-full ${drawMode ? 'pointer-events-auto cursor-crosshair' : 'pointer-events-none'}`}
              />
            </div>

            <div className="flex items-center justify-between">
              <button
                type="button"
                disabled={pageNum <= 1}
                onClick={() => handlePageChange(pageNum - 1)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" /> Previous Page
              </button>
              <button
                type="button"
                disabled={pageNum >= activeBook.pages.length}
                onClick={() => handlePageChange(pageNum + 1)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold disabled:opacity-40 cursor-pointer"
              >
                Next Page <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Highlight / AI / Sticky Note Inspector */}
          <aside className="lg:col-span-4 space-y-4">
            <div className="glass-panel rounded-2xl p-4 space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Highlighter className="w-3.5 h-3.5" /> Highlight &amp; Sticky Note
              </h4>
              <textarea
                rows={2}
                value={selectedSnippet}
                onChange={(e) => setSelectedSnippet(e.target.value)}
                placeholder="Select text in the page or click a key line above..."
                className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs"
              />
              <div className="flex items-center justify-between">
                <div className="flex gap-1.5">
                  {(['yellow', 'green', 'pink', 'blue', 'orange'] as HighlightColor[]).map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setSelectedColor(c)}
                      className={`w-5 h-5 rounded-full border-2 cursor-pointer ${
                        c === 'yellow' ? 'bg-yellow-300' : c === 'green' ? 'bg-emerald-400' : c === 'pink' ? 'bg-pink-400' : c === 'blue' ? 'bg-sky-400' : 'bg-orange-400'
                      } ${selectedColor === c ? 'border-slate-900 dark:border-white scale-110' : 'border-transparent'}`}
                      aria-label={`Color ${c}`}
                    />
                  ))}
                </div>
                <select
                  value={selectedStyle}
                  onChange={(e) => setSelectedStyle(e.target.value as AnnotationStyle)}
                  className="px-2 py-1 rounded bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-[11px]"
                >
                  <option value="highlight">Highlight</option>
                  <option value="underline">Underline</option>
                  <option value="strikethrough">Strikethrough</option>
                  <option value="sticky">Sticky Note</option>
                </select>
              </div>
              <input
                type="text"
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                placeholder="Optional note..."
                className="w-full px-3 py-1.5 rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs"
              />
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleSaveHighlight}
                  className="py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold cursor-pointer"
                >
                  Save Highlight
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onAskAiWithContext(
                      selectedSnippet
                        ? `Explain this in simple Hinglish and give 1 NEET exam trap: "${selectedSnippet}"`
                        : `Summarize page ${pageNum} (${page.heading}) in simple bullet points.`,
                      `${activeBook.title}, Page ${pageNum}: ${page.heading}\n${page.paragraphs.join(' ')}`,
                      activeBook.subject,
                    )
                  }
                  className="inline-flex items-center justify-center gap-1 py-2 rounded-lg bg-violet-600 text-white text-xs font-semibold cursor-pointer"
                >
                  <BrainCircuit className="w-3.5 h-3.5" /> Ask AI
                </button>
              </div>
            </div>

            <div className="glass-panel rounded-2xl p-4 space-y-2.5 max-h-72 overflow-y-auto">
              <div className="text-xs font-semibold text-slate-500">Page Annotations ({pageAnns.length})</div>
              {pageAnns.map((ann) => (
                <div key={ann.id} className={`p-2.5 rounded-lg border text-xs space-y-1 ${HIGHLIGHT_CLASSES[ann.color]}`}>
                  <div className="flex justify-between gap-2">
                    <span className={ann.style === 'underline' ? 'underline' : ann.style === 'strikethrough' ? 'line-through' : ''}>
                      {ann.selectedText}
                    </span>
                    <button type="button" onClick={() => onDeleteAnnotation(ann.id)} className="opacity-60 hover:opacity-100 cursor-pointer shrink-0">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {ann.note && <div className="text-[11px] opacity-85">Note: {ann.note}</div>}
                </div>
              ))}
            </div>
          </aside>
        </div>
      </div>
    );
  }

  // ---- Library / Highlights / Notes Dashboards ----
  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-mono uppercase text-blue-600 dark:text-sky-400">
            <Crown className="w-4 h-4 text-amber-400" />
            <span>Book Pass Status: {planId === 'free' ? 'Inactive (Free Guides Only)' : `Active (${planId.toUpperCase()})`}</span>
          </div>
          <h2 className="text-xl font-display font-bold text-slate-900 dark:text-white">
            NEETVERSE Smart Book Pass
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Original NCERT-aligned guides with highlights, freehand drawing, TTS, and AI page context. Zero copyrighted pirated PDFs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center">
            <div className="text-base font-bold tabular-nums text-slate-900 dark:text-white">{readingMinutes}m</div>
            <div className="text-[10px] font-mono uppercase text-slate-500">Reading Time</div>
          </div>
          <input
            ref={pdfInputRef}
            type="file"
            accept="application/pdf"
            className="hidden"
            onChange={(e) => handleLocalPdfUpload(e.target.files?.[0] || null)}
          />
          <button
            type="button"
            onClick={() => pdfInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            <FileUp className="w-4 h-4" /> Open Local PDF
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'library', label: 'Book Library', icon: BookOpen },
          { id: 'highlights', label: `My Highlights (${annotations.length})`, icon: Highlighter },
          { id: 'notes', label: `My Book Notes (${annotations.filter((a) => a.note).length})`, icon: StickyNote },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubView(t.id as typeof subView)}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
              subView === t.id ? 'bg-gradient-to-r from-blue-600 to-violet-600 text-white' : 'glass-panel text-slate-600 dark:text-slate-300'
            }`}
          >
            <t.icon className="w-3.5 h-3.5" /> {t.label}
          </button>
        ))}
      </div>

      {subView === 'library' && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-2">
              {(['All', 'Biology', 'Physics', 'Chemistry'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSubjectFilter(s)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                    subjectFilter === s ? 'bg-blue-600 text-white' : 'glass-panel text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search study guides..."
              className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs"
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {filteredBooks.map((book) => {
              const unlocked = canAccessBookTier(planId, book.tier);
              const lastPage = lastPageMap[book.id];
              return (
                <div key={book.id} className="glass-panel rounded-2xl p-6 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="text-blue-600 dark:text-sky-400 font-semibold">
                        {book.subject} · Class {book.classLevel}
                      </span>
                      <span className={book.tier === 'free' ? 'text-emerald-500' : 'text-amber-400'}>
                        {book.tier.toUpperCase()}
                      </span>
                    </div>
                    <h3 className="text-lg font-display font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      {!unlocked && <Lock className="w-4 h-4 text-amber-400 shrink-0" />}
                      {book.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{book.description}</p>
                    <p className="text-[11px] text-slate-400">{book.licenseNote}</p>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-slate-800">
                    <span className="text-xs text-slate-500 tabular-nums">
                      {book.pages.length} interactive pages {lastPage ? `· Last p.${lastPage}` : ''}
                    </span>
                    <button
                      type="button"
                      onClick={() => openBook(book)}
                      className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                        unlocked
                          ? 'bg-gradient-to-r from-blue-600 to-violet-600 text-white'
                          : 'border border-amber-500/50 text-amber-600 dark:text-amber-300'
                      }`}
                    >
                      {unlocked ? (lastPage ? 'Continue Reading' : 'Open Reader') : `Upgrade (${book.tier.toUpperCase()})`}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {subView !== 'library' && (
        <div className="space-y-3">
          {(subView === 'highlights' ? annotations : annotations.filter((a) => a.note)).map((ann) => (
            <div key={ann.id} className={`glass-panel rounded-xl p-4 border-l-2 space-y-1.5 ${HIGHLIGHT_CLASSES[ann.color]}`}>
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-600 dark:text-slate-300">
                <span>{ann.bookTitle} · Page {ann.pageNumber} ({ann.subject})</span>
                <button type="button" onClick={() => onDeleteAnnotation(ann.id)} className="text-rose-500 cursor-pointer">Delete</button>
              </div>
              <p className="text-sm font-medium text-slate-900 dark:text-white">{ann.selectedText}</p>
              {ann.note && <p className="text-xs text-slate-700 dark:text-slate-300">Note: {ann.note}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
