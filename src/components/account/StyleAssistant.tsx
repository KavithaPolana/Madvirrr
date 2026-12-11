import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Bell, RotateCcw, Send, Sparkles } from 'lucide-react';
import { PRODUCTS } from '../../data/products';
import type { StylistRecommendation } from '../../types/ai';
import { analyzeStylistQuery } from '../../services/aiStylist';
import { useCartStore } from '../../store/useCartStore';
import { useUiStore } from '../../store/useUiStore';
import { Button } from '../ui/Button';

interface ChatTurn {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  options?: string[];
  comingSoonCategory?: string;
  outOfCollection?: boolean;
  recommendations?: StylistRecommendation[];
}

const STEP_QUESTIONS: Array<{ key: string; question: string; options: string[] }> = [
  {
    key: 'occasion',
    question: 'Step 1 of 3 — What occasion are you dressing for?',
    options: ['Everyday Casual', 'Night Out', 'Travel / Daytime', 'Statement Streetwear'],
  },
  {
    key: 'color',
    question: 'Step 2 of 3 — Which color tone do you prefer?',
    options: ['Black', 'Off-White', 'Red', 'Light Grey', 'Surprise Me'],
  },
  {
    key: 'vibe',
    question: 'Step 3 of 3 — What graphic vibe fits you best?',
    options: ['Mythic & Bold', 'Wild & Nature', 'Clean Everyday'],
  },
];

const QUICK_CATEGORY_CHIPS = [
  'T-Shirts',
  'Gym Wear',
  'Shirts',
  'Polos',
  'Hoodies',
  'Jackets',
  'Sweatwear',
  'Cargos',
  'Jeans',
  'Tracks',
  'Regular Wear',
];

export function StyleAssistant() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [revealedAlternatives, setRevealedAlternatives] = useState<Record<string, boolean>>({});
  const chatScrollRef = useRef<HTMLDivElement>(null);
  const [turns, setTurns] = useState<ChatTurn[]>([
    {
      id: 'q-0',
      role: 'assistant',
      text: `Hi! I'm your MADVIRA Stylist Chatbot. ${STEP_QUESTIONS[0].question}`,
      options: STEP_QUESTIONS[0].options,
    },
  ]);

  useEffect(() => {
    const el = chatScrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [turns, loading, revealedAlternatives]);

  const addItem = useCartStore((s) => s.addItem);
  const pushToast = useUiStore((s) => s.pushToast);
  const openVton = useUiStore((s) => s.openVton);
  const openNotifyModal = useUiStore((s) => s.openNotifyModal);

  const resetChat = () => {
    setStep(0);
    setAnswers([]);
    setRevealedAlternatives({});
    setTurns([
      {
        id: `q-0-${Date.now()}`,
        role: 'assistant',
        text: `Let's start fresh! ${STEP_QUESTIONS[0].question}`,
        options: STEP_QUESTIONS[0].options,
      },
    ]);
  };

  const handleAnswer = async (text: string, isFreeText = false) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    setInput('');
    const userTurn: ChatTurn = { id: `u-${Date.now()}`, role: 'user', text: trimmed };

    if (isFreeText) {
      setTurns((prev) => [...prev, userTurn]);
      setLoading(true);
      try {
        const analysis = await analyzeStylistQuery(trimmed);
        setTurns((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            text: analysis.message,
            comingSoonCategory: analysis.comingSoonCategory,
            outOfCollection: analysis.outOfCollection,
            recommendations: analysis.recommendations,
          },
        ]);
      } finally {
        setLoading(false);
      }
      return;
    }

    const nextAnswers = [...answers, trimmed];
    setAnswers(nextAnswers);

    if (step < STEP_QUESTIONS.length - 1) {
      const nextStep = step + 1;
      setStep(nextStep);
      setTurns((prev) => [
        ...prev,
        userTurn,
        {
          id: `q-${nextStep}-${Date.now()}`,
          role: 'assistant',
          text: STEP_QUESTIONS[nextStep].question,
          options: STEP_QUESTIONS[nextStep].options,
        },
      ]);
      return;
    }

    // Final step -> generate catalog-grounded recommendations
    setTurns((prev) => [...prev, userTurn]);
    setLoading(true);
    try {
      const combinedPrompt = nextAnswers.join(' ');
      const analysis = await analyzeStylistQuery(combinedPrompt);
      setTurns((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: analysis.message,
          comingSoonCategory: analysis.comingSoonCategory,
          outOfCollection: analysis.outOfCollection,
          recommendations: analysis.recommendations,
        },
      ]);
      setStep(STEP_QUESTIONS.length);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    handleAnswer(input, true);
  };

  return (
    <div className="space-y-4">
      <div className="border border-[#163A34]/15 bg-[#F6F3EC] rounded-xl p-3.5 flex items-center justify-between gap-3 text-xs">
        <div className="flex items-start gap-2.5">
          <Sparkles className="h-4 w-4 text-[#C25E44] shrink-0 mt-0.5" />
          <div>
            <p className="font-bold uppercase text-[#163A34]">MADVIRA AI Stylist</p>
            <p className="text-[#4E5B56]">
              Checks live stock across all 10 collections and styles outfits available now.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={resetChat}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#163A34]/20 bg-white text-[#163A34] text-[10px] font-bold uppercase hover:border-[#163A34] shrink-0"
        >
          <RotateCcw className="h-3 w-3" /> Restart
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[10px] font-bold uppercase tracking-wider text-[#525252] mr-1">
          Check Category:
        </span>
        {QUICK_CATEGORY_CHIPS.map((chip) => (
          <button
            key={chip}
            type="button"
            disabled={loading}
            onClick={() => handleAnswer(chip, true)}
            className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider border border-[#163A34]/20 bg-[#F6F3EC] text-[#163A34] rounded-full hover:bg-[#163A34] hover:text-white transition-colors disabled:opacity-50"
          >
            {chip}
          </button>
        ))}
      </div>

      <div
        ref={chatScrollRef}
        className="border border-[#163A34]/15 rounded-xl bg-white p-4 space-y-4 h-[380px] overflow-y-auto scroll-smooth"
      >
        {turns.map((turn) => (
          <div
            key={turn.id}
            className={`space-y-2.5 ${turn.role === 'user' ? 'text-right' : 'text-left'}`}
          >
            {turn.comingSoonCategory || turn.outOfCollection ? (
              <div className="max-w-xl rounded-xl border-2 border-[#C25E44] bg-[#F6F3EC] p-4 space-y-3 text-left shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-block px-2.5 py-0.5 text-[10px] font-black uppercase tracking-widest bg-[#C25E44] text-white rounded-full">
                    {turn.comingSoonCategory ? 'Out of Stock · Coming Soon' : 'Not in Collection'}
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#163A34]">
                    Live Inventory Check
                  </span>
                </div>
                <h4 className="text-sm font-black uppercase tracking-wide text-[#163A34]">
                  {turn.comingSoonCategory
                    ? `${turn.comingSoonCategory} — Currently Unavailable`
                    : 'Outside Current MADVIRA Collection'}
                </h4>
                <p className="text-xs leading-relaxed text-[#163A34]/90 font-medium">
                  {turn.text}
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {turn.comingSoonCategory && (
                    <button
                      type="button"
                      onClick={() => openNotifyModal(turn.comingSoonCategory!)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[11px] font-bold uppercase tracking-wider bg-[#C25E44] text-white rounded-full hover:bg-[#163A34] transition-colors"
                    >
                      <Bell className="h-3.5 w-3.5" />
                      Notify Me · {turn.comingSoonCategory}
                    </button>
                  )}
                  {turn.recommendations && turn.recommendations.length > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        setRevealedAlternatives((prev) => ({
                          ...prev,
                          [turn.id]: !prev[turn.id],
                        }))
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[11px] font-bold uppercase tracking-wider border border-[#163A34] text-[#163A34] bg-white rounded-full hover:bg-[#163A34] hover:text-white transition-colors"
                    >
                      {revealedAlternatives[turn.id]
                        ? 'Hide Available Alternatives'
                        : 'Show Available Alternatives (T-Shirts)'}
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div
                className={`inline-block max-w-xl px-4 py-2.5 text-xs whitespace-pre-line ${
                  turn.role === 'user'
                    ? 'bg-black text-white'
                    : 'bg-[#FAFAFA] border border-black/10 text-black'
                }`}
              >
                {turn.text}
              </div>
            )}

            {turn.options && (
              <div className="flex flex-wrap gap-2">
                {turn.options.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleAnswer(opt)}
                    className="px-3 py-1.5 text-[11px] font-bold border border-black/25 rounded-full hover:bg-black hover:text-white transition-colors"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}

            {turn.recommendations &&
              (!turn.comingSoonCategory && !turn.outOfCollection || revealedAlternatives[turn.id]) && (
              <div className="grid grid-cols-1 gap-3 pt-1">
                {turn.recommendations.map((rec) => {
                  const product = PRODUCTS.find((p) => p.id === rec.productId);
                  if (!product) return null;
                  return (
                    <div
                      key={rec.productId}
                      className="border border-black/15 p-3 flex gap-3 bg-white text-left"
                    >
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        className="h-24 w-18 object-cover bg-[#FAFAFA] shrink-0"
                      />
                      <div className="flex-1 min-w-0 space-y-1.5">
                        <span className="text-[10px] font-bold uppercase text-[#A88B4A]">
                          {rec.occasion}
                        </span>
                        <Link
                          to={`/product/${product.categorySlug}/${product.slug}`}
                          className="block text-xs font-black uppercase hover:text-[#A88B4A]"
                        >
                          {product.name}
                        </Link>
                        <p className="text-xs font-bold">
                          ₹{product.price.toLocaleString('en-IN')}{' '}
                          <span className="text-[10px] font-normal text-[#525252]">
                            (Sizes {product.sizes.join(', ')})
                          </span>
                        </p>
                        <p className="text-[11px] text-[#525252]">{rec.pairingTip}</p>
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              addItem(product, 'M', 1);
                              pushToast(`Added ${product.name} (M) to bag.`, 'success');
                            }}
                            className="px-2.5 py-1 bg-black text-white text-[10px] font-bold uppercase"
                          >
                            Quick Add (M)
                          </button>
                          <button
                            type="button"
                            onClick={() => openVton(product.id)}
                            className="px-2.5 py-1 border border-[#A88B4A] text-[10px] font-bold uppercase text-[#A88B4A] hover:bg-[#A88B4A] hover:text-white transition-colors"
                          >
                            Try On Now
                          </button>
                          <Link
                            to={`/product/${product.categorySlug}/${product.slug}`}
                            className="px-2.5 py-1 border border-black/20 text-[10px] font-bold uppercase"
                          >
                            View
                          </Link>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ))}
        {loading && (
          <div className="inline-flex items-center gap-1.5 bg-[#FAFAFA] border border-black/10 px-4 py-2.5 text-xs text-[#525252]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#A88B4A] animate-bounce" />
            <span className="h-1.5 w-1.5 rounded-full bg-[#A88B4A] animate-bounce [animation-delay:120ms]" />
            <span className="h-1.5 w-1.5 rounded-full bg-[#A88B4A] animate-bounce [animation-delay:240ms]" />
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <label htmlFor="stylist-prompt" className="sr-only">
          Ask the AI Style Assistant
        </label>
        <input
          id="stylist-prompt"
          name="prompt"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Or type your own outfit requirement..."
          className="flex-1 border border-black/20 px-3 py-2.5 text-xs focus:outline-none focus:border-black"
        />
        <Button type="submit" size="sm" disabled={loading}>
          <Send className="h-3.5 w-3.5" /> Send
        </Button>
      </form>
    </div>
  );
}
