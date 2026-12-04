import { useEffect, useRef, useState } from 'react';
import {
  Bot,
  Check,
  MessageCircle,
  RotateCcw,
  Send,
  X,
} from 'lucide-react';
import {
  type CatalogCategory,
  type RiskProfile,
  WHATSAPP_DISPLAY,
  buildWhatsAppUrl,
} from '../data/catalogData';

export type ChatUiAction =
  | { type: 'filter_catalog'; category: CatalogCategory; search?: string }
  | { type: 'add_to_order'; itemId: string; code: string; title: string }
  | {
      type: 'update_simulator';
      profile: RiskProfile;
      capitalUsd: number;
      horizonYears: number;
    }
  | { type: 'suggestion_created'; item: { title: string } }
  | {
      type: 'navigate';
      target:
        | 'catalogo'
        | 'estadisticas'
        | 'multimedia'
        | 'proceso'
        | 'sugerencias'
        | 'ubicacion'
        | 'abrir_pedido';
    };

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  executedSummary?: string[];
}

const INITIAL_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'model',
  text: 'Hola, soy el asistente virtual con IA de Allfinance. Conozco todos los servicios del catálogo, aranceles, gráficos y simulador en USD, videos, línea de tiempo, mapa de Av. del Libertador 7208 y sugerencias. También puedo filtrar el catálogo, simular tu inversión o sumar servicios a tu pedido por vos.',
};

const QUICK_PROMPTS = [
  'Simulame USD 50.000 a 5 años en perfil Crecimiento',
  'Mostrame la categoría Otras Consultas Financieras',
  '¿Qué incluye Prevención de Lavado (PLA/FT)?',
  '¿Cómo llego a Av. del Libertador 7208 y qué horarios tienen?',
];

interface AiSupportChatProps {
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
  queuedPrompt?: string | null;
  onClearQueuedPrompt?: () => void;
  uiState: {
    activeCategory: CatalogCategory;
    selectedServiceIds: string[];
    simulatorProfile: RiskProfile;
    simulatorCapitalUsd: number;
    simulatorHorizonYears: number;
  };
  onExecuteActions: (actions: ChatUiAction[]) => void;
}

function summarizeAction(action: ChatUiAction): string {
  switch (action.type) {
    case 'filter_catalog':
      return `Catálogo filtrado: ${action.category}`;
    case 'add_to_order':
      return `Sumado al pedido: ${action.code}`;
    case 'update_simulator':
      return `Simulador actualizado: ${action.profile} · USD ${action.capitalUsd.toLocaleString('es-AR')} · ${action.horizonYears} años`;
    case 'suggestion_created':
      return `Sugerencia publicada: "${action.item.title}"`;
    case 'navigate':
      return action.target === 'abrir_pedido'
        ? 'Panel de pedido WhatsApp abierto'
        : `Vista desplazada a sección ${action.target}`;
  }
}

export function AiSupportChat({
  isOpen,
  onOpen,
  onClose,
  queuedPrompt,
  onClearQueuedPrompt,
  uiState,
  onExecuteActions,
}: AiSupportChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (queuedPrompt && isOpen) {
      setInput(queuedPrompt);
      onClearQueuedPrompt?.();
    }
  }, [queuedPrompt, isOpen, onClearQueuedPrompt]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, isOpen]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    setError(null);
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const historyPayload = messages
      .filter((m) => m.id !== 'welcome')
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: historyPayload,
          uiState,
        }),
      });
      const data = (await res.json()) as {
        reply?: string;
        actions?: ChatUiAction[];
        error?: string;
      };

      if (!res.ok || !data.reply) {
        throw new Error(
          data.error || 'No se pudo obtener respuesta del asistente.'
        );
      }

      const actions = Array.isArray(data.actions) ? data.actions : [];
      if (actions.length > 0) {
        onExecuteActions(actions);
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `m-${Date.now()}`,
          role: 'model',
          text: data.reply!,
          executedSummary: actions.map(summarizeAction),
        },
      ]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Error al comunicarse con el soporte virtual.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const handleReset = () => {
    setMessages([INITIAL_MESSAGE]);
    setError(null);
    setInput('');
  };

  return (
    <>
      {/* Compact Floating Launcher Button */}
      {!isOpen && (
        <button
          type="button"
          onClick={onOpen}
          aria-label="Abrir chat de soporte virtual IA"
          className="fixed bottom-4 right-4 z-40 inline-flex items-center gap-2 px-4 py-3 text-xs sm:text-sm font-semibold text-emerald-950 bg-emerald-400 hover:bg-emerald-300 rounded-full shadow-lg border border-emerald-200 transition-transform hover:scale-[1.02] cursor-pointer"
        >
          <Bot className="w-4 h-4 shrink-0" />
          <span>Soporte IA</span>
        </button>
      )}

      {/* Interactive Chat Panel */}
      {isOpen && (
        <div
          className="fixed bottom-4 right-4 left-4 sm:left-auto sm:w-[420px] h-[560px] max-h-[84vh] z-50 bg-white text-slate-900 border border-emerald-700 rounded-xl shadow-2xl flex flex-col overflow-hidden"
          role="dialog"
          aria-modal="false"
          aria-label="Chat de Soporte Virtual Allfinance"
        >
          {/* Header */}
          <div className="px-4 py-3.5 bg-emerald-950 text-white border-b border-emerald-800 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-emerald-800 border border-emerald-500 flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4 text-emerald-300" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold truncate">
                  Soporte Virtual Allfinance
                </p>
                <p className="text-[11px] font-mono text-emerald-300 truncate">
                  IA conectada a todo el catálogo
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handleReset}
                title="Reiniciar conversación"
                aria-label="Reiniciar conversación"
                className="p-1.5 text-emerald-200 hover:text-white hover:bg-emerald-900 rounded-lg cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar chat"
                className="p-1.5 text-emerald-200 hover:text-white hover:bg-emerald-900 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages Feed */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[88%] px-3.5 py-2.5 rounded-xl text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-emerald-800 text-white'
                      : 'bg-white text-slate-800 border border-slate-200'
                  }`}
                >
                  {msg.text}
                </div>

                {msg.executedSummary && msg.executedSummary.length > 0 && (
                  <div className="mt-1.5 space-y-1 max-w-[88%]">
                    {msg.executedSummary.map((line) => (
                      <p
                        key={line}
                        className="inline-flex items-center gap-1.5 text-[11px] font-mono text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-md px-2 py-1 mr-1"
                      >
                        <Check className="w-3 h-3 shrink-0 text-emerald-700" />
                        <span>{line}</span>
                      </p>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="px-3.5 py-2.5 rounded-xl text-xs text-slate-500 bg-white border border-slate-200 font-mono">
                  Consultando asistente Allfinance...
                </div>
              </div>
            )}

            {error && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-800 space-y-2">
                <p>{error}</p>
                <a
                  href={buildWhatsAppUrl(
                    'Hola Allfinance, tuve una consulta en el chat virtual y quiero hablar con un asesor.'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-semibold text-emerald-800 underline"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  Hablar directo por WhatsApp ({WHATSAPP_DISPLAY})
                </a>
              </div>
            )}

            {/* Quick starter suggestions */}
            {messages.length <= 2 && !loading && (
              <div className="pt-2 space-y-1.5">
                <p className="text-[11px] font-mono text-slate-500">
                  Probá preguntando o pidiendo una acción:
                </p>
                <div className="flex flex-col gap-1.5">
                  {QUICK_PROMPTS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => void sendMessage(q)}
                      className="text-left text-xs px-3 py-2 bg-white hover:bg-emerald-50 border border-slate-200 hover:border-emerald-400 rounded-lg text-slate-700 transition-colors cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="p-3 bg-white border-t border-slate-200 flex items-center gap-2"
          >
            <label htmlFor="ai-chat-input" className="sr-only">
              Escribí tu consulta financiera
            </label>
            <input
              id="ai-chat-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Preguntá o pedí filtrar, simular, sumar..."
              disabled={loading}
              className="flex-1 px-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-700"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Enviar mensaje"
              className="p-2.5 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white rounded-lg transition-colors shrink-0 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
