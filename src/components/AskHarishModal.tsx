import { useEffect, useRef, useState } from 'react';
import { Send, Sparkles, X } from 'lucide-react';
import { queryPortfolioKnowledge } from '../data/knowledgeBase';

interface AskHarishModalProps {
  open: boolean;
  onClose: () => void;
}

interface ChatTurn {
  role: 'user' | 'assistant';
  text: string;
  links?: { label: string; target: string }[];
}

const SUGGESTED_PROMPTS = [
  'What projects has Harish developed?',
  'Explain the Min-Sakthi project.',
  'What is his experience with robotics?',
  'What hackathons has he won?',
  'What technologies does he use?',
  'How can I contact him?',
];

export function AskHarishModal({ open, onClose }: AskHarishModalProps) {
  const [input, setInput] = useState('');
  const [cooldown, setCooldown] = useState(false);
  const [rateNotice, setRateNotice] = useState<string | null>(null);
  const [turns, setTurns] = useState<ChatTurn[]>([
    {
      role: 'assistant',
      text: 'Welcome to ASK HARISH — a curated public portfolio knowledge assistant inspired by Open JARVIS. Ask about verified engineering work, Min-Sakthi, ROS 2 robotics, SIH26172, or skills.',
    },
  ]);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [turns]);

  if (!open) return null;

  const submitQuery = (question: string) => {
    const trimmed = question.trim();
    if (!trimmed) return;

    if (cooldown) {
      setRateNotice('Please wait a moment before sending another query.');
      return;
    }
    setRateNotice(null);
    setCooldown(true);
    window.setTimeout(() => setCooldown(false), 500);

    const res = queryPortfolioKnowledge(trimmed);
    setTurns((prev) => [
      ...prev,
      { role: 'user', text: trimmed },
      {
        role: 'assistant',
        text: res.reply,
        links: res.matchedDocs.flatMap((d) => d.links ?? []),
      },
    ]);
    setInput('');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ask-harish-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="flex h-[82vh] max-h-[680px] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#0a0a0d] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-white" />
              <h2 id="ask-harish-title" className="font-display text-lg font-bold text-white">
                ASK HARISH
              </h2>
              <span className="rounded-full border border-white/20 px-2.5 py-0.5 font-mono text-[10px] text-[#a8adb5]">
                Local Verified Search (No Live LLM)
              </span>
            </div>
            <p className="mt-0.5 font-mono text-[10px] text-[#a8adb5]">
              Queries curated public facts only · Private company code &amp; keys excluded
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Ask Harish assistant"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-white hover:bg-white hover:text-black"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Suggested Prompts */}
        <div className="flex flex-wrap gap-1.5 border-b border-white/10 bg-black/40 px-5 py-3">
          {SUGGESTED_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => submitQuery(prompt)}
              className="rounded-full border border-white/12 bg-white/5 px-3 py-1 font-mono text-[10px] text-[#e5e7eb] transition hover:border-white/40 hover:bg-white/10"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Transcript */}
        <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
          {turns.map((turn, idx) => (
            <div
              key={idx}
              className={`flex flex-col ${turn.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                  turn.role === 'user'
                    ? 'bg-white text-black'
                    : 'border border-white/12 bg-[#121216] text-[#e5e7eb]'
                }`}
              >
                {turn.text}
                {turn.links && turn.links.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2 border-t border-white/10 pt-2">
                    {turn.links.map((lk) => {
                      const external = lk.target.startsWith('http');
                      return (
                        <a
                          key={lk.label}
                          href={lk.target}
                          target={external ? '_blank' : undefined}
                          rel={external ? 'noreferrer' : undefined}
                          onClick={() => {
                            if (!external) onClose();
                          }}
                          className="rounded-full border border-white/25 px-3 py-1 font-mono text-[10px] text-white hover:bg-white hover:text-black"
                        >
                          {lk.label} ↗
                        </a>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          ))}
          <div ref={endRef} />
        </div>

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitQuery(input);
          }}
          className="border-t border-white/10 bg-black/70 px-5 py-3.5"
        >
          {rateNotice && (
            <p className="mb-2 font-mono text-[10px] text-amber-300">{rateNotice}</p>
          )}
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              aria-label="Ask a question about Harish"
              placeholder="Ask about Min-Sakthi, ROS 2, NEXORA XR, or hackathons..."
              className="flex-1 rounded-full border border-white/15 bg-[#111115] px-4 py-2.5 text-sm text-white placeholder:text-[#a8adb5] focus:border-white focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Submit question"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-black transition hover:bg-[#e5e7eb]"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
