import { Loader2, Mic, MicOff, Send, Volume2, X } from 'lucide-react';
import { type FormEvent, useRef, useState } from 'react';
import { api } from '../api';
import { type CatalogItem, type PolicyItem, formatInr } from '../types';

interface AssistantDrawerProps {
  open: boolean;
  onClose: () => void;
  catalog: CatalogItem[];
  policies: PolicyItem[];
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

interface BrowserSpeechRecognition {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

const QUICK_PROMPTS = [
  'What activities are in Tier A vs Tier B?',
  'How much are balloon and flower decor?',
  'What is the cancellation & refund policy?',
  'How much advance payment is needed?',
];

export function AssistantDrawer({ open, onClose, catalog, policies }: AssistantDrawerProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Ask me about Rainbow Events packages, INR pricing tiers, setup requirements, or cancellation rules. You can type or tap the microphone to speak.',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceNote, setVoiceNote] = useState<string | null>(null);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);

  if (!open) return null;

  function buildCatalogLookupAnswer(question: string): string {
    const q = question.toLowerCase();
    if (q.includes('cancel') || q.includes('refund')) {
      const pol = policies.find((p) => p.id === 'pol-cancellation');
      return pol ? `${pol.title}: ${pol.details.join(' ')}` : 'See our Policies tab for refund tiers.';
    }
    if (q.includes('advance') || q.includes('payment') || q.includes('pay')) {
      const pol = policies.find((p) => p.id === 'pol-advance');
      return pol ? `${pol.title}: ${pol.details.join(' ')}` : '30% advance locks your date.';
    }
    if (q.includes('resched')) {
      const pol = policies.find((p) => p.id === 'pol-reschedule');
      return pol ? `${pol.title}: ${pol.details.join(' ')}` : 'One free reschedule 7+ days out.';
    }
    if (q.includes('balloon') || q.includes('flower') || q.includes('decor')) {
      const decor = catalog.filter((c) => c.category === 'decoration');
      return `Decorations range from ${formatInr(8000)} to ${formatInr(25000)} across ${decor.length} style collections: ${decor.map((d) => d.name).join(', ')}.`;
    }
    if (q.includes('tier a') || q.includes('tier b') || q.includes('activit') || q.includes('price')) {
      const tierA = catalog.filter((c) => c.tier === 'Tier A').map((c) => c.name).join(', ');
      const tierB = catalog.filter((c) => c.tier === 'Tier B').map((c) => c.name).join(', ');
      return `Tier A (${formatInr(6000)}–${formatInr(8000)}): ${tierA}. Tier B (${formatInr(3000)}–${formatInr(6000)}): ${tierB}.`;
    }
    return `You can explore ${catalog.filter((c) => c.category === 'activity').length} activity packages (${formatInr(3000)}–${formatInr(8000)}) and ${catalog.filter((c) => c.category === 'decoration').length} decor setups (${formatInr(8000)}–${formatInr(25000)}). Use the Policies tab for refund, rescheduling, and setup rules.`;
  }

  function speak(text: string) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-IN';
    utterance.rate = 1.0;
    window.speechSynthesis.speak(utterance);
  }

  async function submitQuestion(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;
    setVoiceNote(null);
    setInput('');

    const userMsg: ChatMessage = { id: `u-${Date.now()}`, role: 'user', text: trimmed };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    try {
      const res = await api.askAssistant(trimmed);
      setMessages((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, role: 'assistant', text: res.answer },
      ]);
    } catch {
      const fallback = buildCatalogLookupAnswer(trimmed);
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: `${fallback}`,
        },
      ]);
      setVoiceNote('Showing direct catalog & policy lookup while live assistant is offline.');
    } finally {
      setLoading(false);
    }
  }

  function handleFormSubmit(e: FormEvent) {
    e.preventDefault();
    void submitQuestion(input);
  }

  function toggleVoiceInput() {
    const win = window as unknown as {
      SpeechRecognition?: new () => BrowserSpeechRecognition;
      webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      setVoiceNote('Voice input is not supported in this browser. Please type your question.');
      return;
    }

    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    try {
      const recognition = new SpeechRec();
      recognition.lang = 'en-IN';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript;
        if (transcript) {
          setInput(transcript);
          void submitQuestion(transcript);
        }
      };
      recognition.onerror = () => {
        setListening(false);
        setVoiceNote('Microphone could not capture speech. Try typing instead.');
      };
      recognition.onend = () => setListening(false);
      recognitionRef.current = recognition;
      setListening(true);
      setVoiceNote('Listening… speak your question.');
      recognition.start();
    } catch {
      setListening(false);
      setVoiceNote('Unable to start microphone access.');
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="absolute inset-0 bg-zinc-950/35 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        role="dialog"
        aria-label="Event Assistant"
        className="relative flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
      >
        <div className="rainbow-hairline h-1 w-full shrink-0" aria-hidden="true" />
        <div className="flex items-center justify-between border-b border-stone-200 px-5 py-4">
          <div>
            <h2 className="font-display text-lg font-bold text-zinc-900">Event Assistant</h2>
            <p className="text-xs text-zinc-500">Ask about packages, pricing, or policies</p>
          </div>
          <button
            type="button"
            aria-label="Close assistant"
            onClick={onClose}
            className="rounded-lg p-2 text-zinc-500 hover:bg-stone-100 hover:text-zinc-900 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[88%] rounded-xl px-4 py-3 text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-zinc-900 text-white'
                    : 'bg-stone-100 text-zinc-800'
                }`}
              >
                {msg.text}
              </div>
              {msg.role === 'assistant' && (
                <button
                  type="button"
                  onClick={() => speak(msg.text)}
                  className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-zinc-500 hover:text-zinc-800 cursor-pointer"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>Read aloud</span>
                </button>
              )}
            </div>
          ))}
          {loading && (
            <div className="flex items-center gap-2 text-xs text-zinc-500">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              <span>Finding details…</span>
            </div>
          )}
        </div>

        <div className="border-t border-stone-200 px-5 py-3 space-y-3 bg-stone-50/70">
          <div className="flex flex-wrap gap-1.5">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => void submitQuestion(prompt)}
                className="rounded-md border border-stone-200 bg-white px-2.5 py-1.5 text-left text-xs text-zinc-700 hover:border-rose-300 hover:text-rose-700 transition cursor-pointer"
              >
                {prompt}
              </button>
            ))}
          </div>

          {voiceNote && (
            <p className="text-[11px] text-zinc-500">{voiceNote}</p>
          )}

          <form onSubmit={handleFormSubmit} className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleVoiceInput}
              aria-label={listening ? 'Stop voice input' : 'Start voice input'}
              className={`rounded-lg border p-2.5 transition cursor-pointer shrink-0 ${
                listening
                  ? 'border-rose-600 bg-rose-600 text-white'
                  : 'border-stone-300 bg-white text-zinc-700 hover:bg-stone-100'
              }`}
            >
              {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            </button>

            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about a package or policy..."
              className="flex-1 rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none focus:border-rose-600 focus:ring-2 focus:ring-rose-600/15"
            />

            <button
              type="submit"
              disabled={!input.trim() || loading}
              aria-label="Send question"
              className="rounded-lg bg-rose-600 p-2.5 text-white transition hover:bg-rose-700 disabled:opacity-50 cursor-pointer shrink-0"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </aside>
    </div>
  );
}
