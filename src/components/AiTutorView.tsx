import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  BookmarkPlus,
  BrainCircuit,
  History,
  ImagePlus,
  Loader2,
  Send,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type { DoubtEntry, Flashcard, PreferredLanguage, Subject } from '../types';

interface AiTutorViewProps {
  preferredLanguage: PreferredLanguage;
  doubtHistory: DoubtEntry[];
  prefill?: { prompt?: string; context?: string; subject?: Subject } | null;
  onClearPrefill?: () => void;
  onAddDoubt: (entry: DoubtEntry) => void;
  onAddFlashcards: (cards: Omit<Flashcard, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>[]) => void;
  onSaveNote: (subject: Subject, title: string, content: string) => void;
}

const TUTOR_MODES = [
  { id: 'doubt', label: 'Ask Doubt' },
  { id: 'numerical', label: 'Solve Numerical' },
  { id: 'notes', label: 'Revision Notes' },
  { id: 'eli5', label: 'ELI5 Simple' },
  { id: 'ncert_line', label: 'NCERT Line Scanner' },
  { id: 'concept_map', label: 'Concept Map' },
  { id: 'diagram', label: 'Diagram Explainer' },
  { id: 'incorrect', label: 'Explain Mistake' },
];

export function AiTutorView({
  preferredLanguage,
  doubtHistory,
  prefill,
  onClearPrefill,
  onAddDoubt,
  onAddFlashcards,
  onSaveNote,
}: AiTutorViewProps) {
  const [prompt, setPrompt] = useState('');
  const [context, setContext] = useState('');
  const [language, setLanguage] = useState<PreferredLanguage>(preferredLanguage);
  const [mode, setMode] = useState('doubt');
  const [imageData, setImageData] = useState<{ base64: string; mime: string; name: string; preview: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [flashLoading, setFlashLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [latestAnswer, setLatestAnswer] = useState<DoubtEntry | null>(doubtHistory[0] || null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (prefill?.prompt) {
      setPrompt(prefill.prompt);
      if (prefill.context) setContext(prefill.context);
      onClearPrefill?.();
    }
  }, [prefill, onClearPrefill]);

  const handleImagePick = (file: File | null) => {
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setError('Upload a PNG, JPEG, or WebP image of your question.');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setError('Please choose an image smaller than 4 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      setImageData({ base64: result, mime: file.type, name: file.name, preview: result });
      setError(null);
    };
    reader.readAsDataURL(file);
  };

  const handleAsk = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const clean = prompt.trim();
    if (!clean) {
      setError('Type your NEET doubt or upload a question image with a prompt.');
      return;
    }
    setLoading(true);
    setError(null);
    setNotice(null);

    try {
      const res = await fetch('/api/gemini/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: clean,
          language,
          mode,
          context: context.trim() || undefined,
          imageBase64: imageData?.base64,
          imageMimeType: imageData?.mime,
        }),
      });
      const data = (await res.json()) as { answer?: string; error?: string };
      if (!res.ok) {
        setError(data.error || 'AI Tutor service is currently unavailable.');
        return;
      }
      if (!data.answer) {
        setError('Empty response received from AI Tutor.');
        return;
      }

      const entry: DoubtEntry = {
        id: `d-${Date.now()}`,
        prompt: clean,
        answer: data.answer,
        language,
        mode,
        context: context.trim() || undefined,
        hasImage: Boolean(imageData),
        createdAt: new Date().toISOString(),
      };
      setLatestAnswer(entry);
      onAddDoubt(entry);
      setPrompt('');
      setImageData(null);
    } catch {
      setError('Could not connect to the backend AI Tutor route.');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateFlashcards = async () => {
    const topic = latestAnswer?.prompt.slice(0, 80) || prompt.trim() || 'Mitosis vs Meiosis';
    setFlashLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/gemini/generate-flashcards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic,
          subject: prefill?.subject || 'Botany',
          context: latestAnswer?.answer.slice(0, 1200) || '',
        }),
      });
      const data = (await res.json()) as {
        flashcards?: Array<{ topic: string; front: string; back: string }>;
        error?: string;
      };
      if (!res.ok) {
        setError(data.error || 'Could not generate flashcards right now.');
        return;
      }
      const cards = (data.flashcards || []).map((c) => ({
        subject: (prefill?.subject || 'Botany') as Subject,
        topic: c.topic,
        front: c.front,
        back: c.back,
        mastery: 'new' as const,
        reviewCount: 0,
        intervalDays: 1,
      }));
      if (cards.length > 0) {
        onAddFlashcards(cards);
        setNotice(`Saved ${cards.length} AI-generated flashcards to Smart Revision.`);
      }
    } catch {
      setError('Network error while generating flashcards.');
    } finally {
      setFlashLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <BrainCircuit className="w-5 h-5 text-sky-500" />
            AI NEET Tutor
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Powered securely via backend Gemini API — ask doubts in Hinglish or English, solve numericals, scan NCERT lines, or upload question images.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-slate-300 dark:border-slate-700 p-1 bg-slate-100 dark:bg-slate-900 shrink-0">
          {(['english', 'hinglish'] as const).map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => setLanguage(lang)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors cursor-pointer ${
                language === lang
                  ? 'bg-gradient-to-r from-blue-600 to-violet-600 text-white'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {lang}
            </button>
          ))}
        </div>
      </div>

      {/* Mode chips */}
      <div className="flex flex-wrap gap-2">
        {TUTOR_MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setMode(m.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
              mode === m.id
                ? 'border-blue-500 bg-blue-600/15 text-blue-700 dark:text-sky-300'
                : 'border-slate-300 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 text-slate-600 dark:text-slate-300'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-4">
          <form onSubmit={handleAsk} className="glass-panel rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap gap-2">
              {[
                'Explain the difference between mitosis and meiosis in simple Hinglish with a comparison table.',
                'Solve step-by-step: A capacitor 10μF charged to 100V is connected to an uncharged 10μF capacitor. Find energy loss.',
                'Give high-yield NCERT traps from Lac Operon.',
              ].map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => {
                    setPrompt(sample);
                    if (sample.includes('Hinglish')) setLanguage('hinglish');
                  }}
                  className="text-left text-[11px] px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-blue-500/40 cursor-pointer"
                >
                  {sample.slice(0, 58)}...
                </button>
              ))}
            </div>

            {context && (
              <div className="p-3 rounded-lg bg-sky-500/10 border border-sky-500/30 text-xs flex items-start justify-between gap-2">
                <span className="text-slate-700 dark:text-sky-200">
                  <strong>Attached Context:</strong> {context.slice(0, 180)}{context.length > 180 ? '...' : ''}
                </span>
                <button type="button" onClick={() => setContext('')} className="text-slate-400 hover:text-white cursor-pointer">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <textarea
              rows={4}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={`Ask any Physics, Chemistry, Botany, or Zoology doubt in ${language === 'hinglish' ? 'Hinglish' : 'English'}...`}
              className="w-full px-4 py-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm focus:outline-none focus:border-blue-500"
            />

            {imageData && (
              <div className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <img src={imageData.preview} alt="Uploaded question preview" className="w-14 h-14 object-cover rounded-lg" />
                <div className="flex-1 min-w-0 text-xs">
                  <div className="font-semibold truncate text-slate-900 dark:text-white">{imageData.name}</div>
                  <div className="text-slate-500">Ready for visual explanation</div>
                </div>
                <button
                  type="button"
                  onClick={() => setImageData(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 cursor-pointer"
                  aria-label="Remove image"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={(e) => handleImagePick(e.target.files?.[0] || null)}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-blue-500 cursor-pointer"
                >
                  <ImagePlus className="w-4 h-4" /> Upload Question Image
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                <span>{loading ? 'Thinking...' : 'Ask AI Tutor'}</span>
              </button>
            </div>
          </form>

          {error && (
            <div className="p-4 rounded-xl border border-amber-500/40 bg-amber-500/10 text-xs sm:text-sm text-amber-800 dark:text-amber-200 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {notice && (
            <div className="p-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-xs text-emerald-700 dark:text-emerald-300">
              {notice}
            </div>
          )}

          {latestAnswer && (
            <div className="glass-panel rounded-2xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
                <div className="text-xs font-mono uppercase text-sky-500">
                  {latestAnswer.mode} · {latestAnswer.language}
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onSaveNote(
                        prefill?.subject || 'Botany',
                        latestAnswer.prompt.slice(0, 70),
                        latestAnswer.answer.slice(0, 1100),
                      );
                      setNotice('Saved answer to Revision Notes.');
                    }}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-slate-300 dark:border-slate-700 text-xs cursor-pointer"
                  >
                    <BookmarkPlus className="w-3.5 h-3.5" /> Save Note
                  </button>
                  <button
                    type="button"
                    onClick={handleGenerateFlashcards}
                    disabled={flashLoading}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-violet-600/15 text-violet-700 dark:text-violet-300 text-xs font-semibold cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    {flashLoading ? 'Creating...' : 'Make Flashcards'}
                  </button>
                </div>
              </div>
              <div className="text-xs text-slate-500 font-medium">Q: {latestAnswer.prompt}</div>
              <div className="text-sm leading-relaxed text-slate-800 dark:text-slate-100 whitespace-pre-wrap">
                {latestAnswer.answer}
              </div>
            </div>
          )}
        </div>

        <aside className="lg:col-span-4 glass-panel rounded-2xl p-5 space-y-3 h-fit">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <History className="w-4 h-4 text-slate-400" />
            Doubt History ({doubtHistory.length})
          </h3>
          {doubtHistory.length === 0 ? (
            <p className="text-xs text-slate-500 py-4">Your resolved AI doubts will be saved here for offline review.</p>
          ) : (
            <div className="space-y-2 max-h-[500px] overflow-y-auto">
              {doubtHistory.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLatestAnswer(item)}
                  className="w-full text-left p-3 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 hover:border-blue-500/40 cursor-pointer"
                >
                  <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">{item.prompt}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">{item.language} · {item.mode}</div>
                </button>
              ))}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
