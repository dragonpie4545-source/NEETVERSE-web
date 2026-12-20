import { useState } from 'react';
import { ChevronDown, ChevronUp, HelpCircle, MessageSquarePlus, Send, Shield, Star } from 'lucide-react';
import { HELP_CENTRE_FAQS } from '../data/seedData';
import type { SupportTicket, TicketCategory, UserProfile } from '../types';
import { ADMIN_EMAIL } from '../utils/neetLogic';

interface SupportHubViewProps {
  profile: UserProfile;
  isAuthenticated: boolean;
  tickets: SupportTicket[];
  onCreateTicket: (ticket: SupportTicket) => Promise<void>;
  onReplyTicket: (ticketId: string, replyText: string, isAdmin: boolean, newStatus?: SupportTicket['status']) => Promise<void>;
}

const CATEGORIES: TicketCategory[] = [
  'General',
  'Bug Report',
  'Payment Issue',
  'Content Error',
  'Book Pass',
  'Feature Suggestion',
  'Feedback',
];

export function SupportHubView({
  profile,
  isAuthenticated,
  tickets,
  onCreateTicket,
  onReplyTicket,
}: SupportHubViewProps) {
  const isAdmin = isAuthenticated && profile.email === ADMIN_EMAIL;
  const [tab, setTab] = useState<'faq' | 'new' | 'tickets' | 'admin'>('faq');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const [category, setCategory] = useState<TicketCategory>('General');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [rating, setRating] = useState<number>(0);
  const [attachmentName, setAttachmentName] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;
    setSubmitting(true);
    setNotice(null);
    const code = `NV-${Math.floor(100000 + Math.random() * 900000)}`;
    const now = new Date().toISOString();
    const ticket: SupportTicket = {
      id: `tkt_${Date.now()}`,
      ticketCode: code,
      ownerId: profile.ownerId,
      ownerEmail: profile.email || 'guest@local',
      ownerName: profile.displayName,
      category,
      subject: subject.trim(),
      message: message.trim(),
      status: 'Open',
      rating: rating > 0 ? rating : undefined,
      attachmentName: attachmentName || undefined,
      replies: [],
      createdAt: now,
      updatedAt: now,
    };
    await onCreateTicket(ticket);
    setSubject('');
    setMessage('');
    setRating(0);
    setAttachmentName('');
    setSubmitting(false);
    setNotice(`Support ticket ${code} submitted${isAuthenticated ? ' to NEETVERSE cloud support.' : ' locally. Sign in with Google to sync with live support.'}`);
    setTab('tickets');
  };

  const myTickets = isAdmin ? tickets : tickets.filter((t) => t.ownerId === profile.ownerId);

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-2xl p-6 space-y-1">
        <h2 className="text-xl font-display font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-sky-500" />
          NEETVERSE Support Hub
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Help Centre guides, ticket tracking, bug/payment reporting, and direct feedback.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'faq', label: 'Help Centre FAQs' },
          { id: 'new', label: 'Contact Support / Feedback' },
          { id: 'tickets', label: `My Tickets (${myTickets.length})` },
          ...(isAdmin ? [{ id: 'admin', label: 'Admin Support Console' }] : []),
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

      {notice && (
        <div className="p-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-xs text-emerald-700 dark:text-emerald-300">
          {notice}
        </div>
      )}

      {tab === 'faq' && (
        <div className="space-y-3">
          {HELP_CENTRE_FAQS.map((faq, idx) => (
            <div key={faq.q} className="glass-panel rounded-xl overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left font-semibold text-sm text-slate-900 dark:text-white cursor-pointer"
              >
                <span>{faq.q}</span>
                {openFaq === idx ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
              </button>
              {openFaq === idx && (
                <div className="px-5 pb-4 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === 'new' && (
        <form onSubmit={handleSubmit} className="glass-panel rounded-2xl p-6 space-y-4 max-w-2xl">
          <div className="text-sm font-semibold flex items-center gap-2 text-slate-900 dark:text-white">
            <MessageSquarePlus className="w-4 h-4 text-sky-500" /> Submit Support Ticket or Feedback
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-500 mb-1">Issue Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value as TicketCategory)} className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs">
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">Screenshot Attachment (Optional)</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setAttachmentName(e.target.files?.[0]?.name || '')}
                className="w-full text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:bg-blue-600/15 file:text-blue-600 dark:file:text-sky-300 file:text-xs"
              />
            </div>
          </div>

          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Brief subject (e.g. Payment check or Biology MCQ correction)"
            className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs"
            required
          />
          <textarea
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Describe the issue, question, or suggestion in detail..."
            className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs"
            required
          />

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500">Rate NEETVERSE (optional):</span>
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} type="button" onClick={() => setRating(n)} className="cursor-pointer" aria-label={`Rate ${n} stars`}>
                <Star className={`w-4 h-4 ${n <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-400'}`} />
              </button>
            ))}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
          >
            <Send className="w-3.5 h-3.5" /> {submitting ? 'Submitting...' : 'Submit Ticket'}
          </button>
        </form>
      )}

      {(tab === 'tickets' || tab === 'admin') && (
        <div className="space-y-4">
          {tab === 'admin' && (
            <div className="p-3 rounded-xl border border-violet-500/30 bg-violet-500/10 text-xs text-violet-700 dark:text-violet-300 flex items-center gap-2">
              <Shield className="w-4 h-4 shrink-0" />
              Admin Support Dashboard — restricted strictly to {ADMIN_EMAIL}.
            </div>
          )}
          {myTickets.length === 0 ? (
            <div className="glass-panel rounded-xl p-8 text-center text-sm text-slate-500">
              No support tickets submitted yet.
            </div>
          ) : (
            myTickets.map((t) => (
              <div key={t.id} className="glass-panel rounded-2xl p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-mono text-sky-500">
                      {t.ticketCode} · {t.category} · {t.ownerName}
                    </div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">{t.subject}</h4>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2.5 py-1 rounded text-[11px] font-semibold ${
                      t.status === 'Resolved' ? 'bg-emerald-500/15 text-emerald-500' : t.status === 'In Progress' ? 'bg-amber-500/15 text-amber-500' : 'bg-sky-500/15 text-sky-500'
                    }`}>
                      {t.status}
                    </span>
                    {tab === 'admin' && (
                      <select
                        value={t.status}
                        onChange={(e) => void onReplyTicket(t.id, '', true, e.target.value as SupportTicket['status'])}
                        className="px-2 py-1 rounded bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-[11px]"
                      >
                        <option value="Open">Open</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                      </select>
                    )}
                  </div>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300">{t.message}</p>
                {t.replies.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                    {t.replies.map((r, i) => (
                      <div key={i} className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 text-xs">
                        <span className="font-semibold text-blue-600 dark:text-sky-400">
                          {r.isAdmin ? 'Support Team' : r.author}:
                        </span>{' '}
                        <span className="text-slate-700 dark:text-slate-200">{r.message}</span>
                      </div>
                    ))}
                  </div>
                )}
                <div className="flex gap-2">
                  <input
                    value={replyDrafts[t.id] || ''}
                    onChange={(e) => setReplyDrafts((prev) => ({ ...prev, [t.id]: e.target.value }))}
                    placeholder="Write a reply..."
                    className="flex-1 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs"
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      const txt = (replyDrafts[t.id] || '').trim();
                      if (!txt) return;
                      await onReplyTicket(t.id, txt, tab === 'admin');
                      setReplyDrafts((prev) => ({ ...prev, [t.id]: '' }));
                    }}
                    className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold cursor-pointer"
                  >
                    Reply
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
