import { useState } from 'react';
import { CheckCircle2, Circle, Layers, Plus, RotateCw } from 'lucide-react';
import bioAtlasImg from '../assets/images/neetverse_bio_atlas_1797750763175.jpg';
import { NCERT_IMPORTANT_LINES } from '../data/seedData';
import type { Flashcard, ReviewRating, Subject, SyllabusChapter } from '../types';
import { SUBJECTS } from '../utils/neetLogic';

interface RevisionViewProps {
  flashcards: Flashcard[];
  chapters: SyllabusChapter[];
  ncertLinesChecked: string[];
  onRateCard: (id: string, rating: ReviewRating) => void;
  onAddCard: (subject: Subject, topic: string, front: string, back: string) => void;
  onToggleNcertLine: (id: string) => void;
}

export function RevisionView({
  flashcards,
  chapters,
  ncertLinesChecked,
  onRateCard,
  onAddCard,
  onToggleNcertLine,
}: RevisionViewProps) {
  const [tab, setTab] = useState<'flashcards' | 'formulas' | 'diagrams' | 'ncert'>('flashcards');
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const [newSub, setNewSub] = useState<Subject>('Botany');
  const [newTopic, setNewTopic] = useState('');
  const [newFront, setNewFront] = useState('');
  const [newBack, setNewBack] = useState('');
  const [showAdd, setShowAdd] = useState(false);

  const current = flashcards[idx % Math.max(1, flashcards.length)];

  const handleRate = (rating: ReviewRating) => {
    if (!current) return;
    onRateCard(current.id, rating);
    setFlipped(false);
    setIdx((i) => (i + 1) % flashcards.length);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTopic.trim() || !newFront.trim() || !newBack.trim()) return;
    onAddCard(newSub, newTopic.trim(), newFront.trim(), newBack.trim());
    setNewTopic('');
    setNewFront('');
    setNewBack('');
    setShowAdd(false);
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-violet-500" />
            Smart Revision Centre
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Active recall flashcards with spaced repetition, Formula Vault, Biology visual atlas, and NCERT important lines.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" /> New Flashcard
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'flashcards', label: `Flashcards (${flashcards.length})` },
          { id: 'formulas', label: 'Formula Vault' },
          { id: 'diagrams', label: 'Biology Diagrams' },
          { id: 'ncert', label: `NCERT Lines (${ncertLinesChecked.length}/${NCERT_IMPORTANT_LINES.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as typeof tab)}
            className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
              tab === t.id ? 'bg-gradient-to-r from-blue-600 to-violet-600 text-white' : 'glass-panel text-slate-600 dark:text-slate-300'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {showAdd && (
        <form onSubmit={handleCreate} className="glass-panel rounded-xl p-5 space-y-3">
          <div className="grid sm:grid-cols-2 gap-3">
            <select value={newSub} onChange={(e) => setNewSub(e.target.value as Subject)} className="px-3 py-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs">
              {SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <input value={newTopic} onChange={(e) => setNewTopic(e.target.value)} placeholder="Topic" className="px-3 py-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs" />
          </div>
          <input value={newFront} onChange={(e) => setNewFront(e.target.value)} placeholder="Front prompt / question" className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs" />
          <textarea value={newBack} onChange={(e) => setNewBack(e.target.value)} rows={2} placeholder="Back answer / NCERT line" className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs" />
          <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold cursor-pointer">Save Card</button>
        </form>
      )}

      {tab === 'flashcards' && current && (
        <div className="max-w-2xl mx-auto space-y-4">
          <div className="perspective-1000">
            <button
              type="button"
              onClick={() => setFlipped((f) => !f)}
              className="w-full min-h-[250px] glass-panel rounded-2xl p-8 text-center flex flex-col items-center justify-center gap-4 hover:border-blue-500/40 transition-colors cursor-pointer"
            >
              <div className="text-[11px] font-mono uppercase tracking-wider text-sky-500">
                {current.subject} · {current.topic} · {current.mastery}
              </div>
              <div className="text-lg sm:text-xl font-display font-semibold text-slate-900 dark:text-white leading-relaxed">
                {flipped ? current.back : current.front}
              </div>
              <div className="text-xs text-slate-400 inline-flex items-center gap-1.5">
                <RotateCw className="w-3.5 h-3.5" />
                {flipped ? 'Rate your recall below' : 'Tap card to reveal answer'}
              </div>
            </button>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {[
              { id: 'again' as ReviewRating, label: 'Again', sub: '1d', cls: 'border-rose-500/40 text-rose-500' },
              { id: 'hard' as ReviewRating, label: 'Hard', sub: '1.2×', cls: 'border-amber-500/40 text-amber-500' },
              { id: 'good' as ReviewRating, label: 'Good', sub: '2×', cls: 'border-sky-500/40 text-sky-500' },
              { id: 'easy' as ReviewRating, label: 'Easy', sub: '3×', cls: 'border-emerald-500/40 text-emerald-500' },
            ].map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => handleRate(btn.id)}
                className={`py-3 rounded-xl border glass-panel text-xs font-semibold cursor-pointer ${btn.cls}`}
              >
                <div>{btn.label}</div>
                <div className="text-[10px] opacity-75 font-mono">{btn.sub}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {tab === 'formulas' && (
        <div className="grid md:grid-cols-2 gap-4">
          {chapters
            .filter((c) => c.formulas.length > 0)
            .slice(0, 12)
            .map((ch) => (
              <div key={ch.id} className="glass-panel rounded-xl p-5 space-y-2">
                <div className="text-[11px] font-mono text-sky-500">{ch.subject} · {ch.chapter}</div>
                <div className="space-y-1.5 font-mono text-xs text-slate-900 dark:text-white">
                  {ch.formulas.map((f) => (
                    <div key={f} className="p-2 rounded bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                      {f}
                    </div>
                  ))}
                </div>
              </div>
            ))}
        </div>
      )}

      {tab === 'diagrams' && (
        <div className="grid md:grid-cols-2 gap-6 items-start">
          <div className="glass-panel rounded-2xl overflow-hidden">
            <img src={bioAtlasImg} alt="Biology cellular organelles and DNA double helix reference diagram" className="w-full h-72 object-cover" />
            <div className="p-5 space-y-1">
              <div className="text-xs font-mono text-emerald-500">Botany &amp; Genetics Reference</div>
              <h3 className="font-display font-bold text-slate-900 dark:text-white">Eukaryotic Cell &amp; DNA Helix Atlas</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Key labels: Chloroplast stroma/thylakoid, Mitochondria cristae, Endomembrane network (ER–Golgi–Lysosome), and antiparallel 5′→3′ DNA strands.
              </p>
            </div>
          </div>

          <div className="glass-panel rounded-2xl p-6 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">High-Yield Diagram Checkpoints</h3>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
              <li>• <strong>Human ECG:</strong> P (atrial depol), QRS (ventricular depol), T (ventricular repol).</li>
              <li>• <strong>pBR322 Vector:</strong> Check EcoRI, BamHI, HindIII, SalI, PvuI, PstI restriction sites.</li>
              <li>• <strong>Embryo Sac:</strong> 3 antipodals (chalazal), 2 synergids + 1 egg (micropylar), 2 polar nuclei.</li>
              <li>• <strong>O₂ Dissociation Curve:</strong> Right shift = high CO₂, H⁺, temperature (tissues).</li>
            </ul>
          </div>
        </div>
      )}

      {tab === 'ncert' && (
        <div className="space-y-3">
          {NCERT_IMPORTANT_LINES.map((item) => {
            const done = ncertLinesChecked.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onToggleNcertLine(item.id)}
                className="w-full glass-panel rounded-xl p-4 flex items-start gap-3 text-left cursor-pointer"
              >
                {done ? <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" /> : <Circle className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />}
                <div>
                  <div className="text-[11px] font-mono text-sky-500">{item.subject} · {item.chapter}</div>
                  <div className={`text-sm mt-0.5 ${done ? 'line-through text-slate-400' : 'text-slate-900 dark:text-white'}`}>
                    {item.line}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
