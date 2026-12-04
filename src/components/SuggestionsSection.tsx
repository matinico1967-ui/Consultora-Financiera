import { useEffect, useMemo, useState } from 'react';
import {
  Bot,
  CheckCircle2,
  MessageCircle,
  Send,
  ThumbsUp,
} from 'lucide-react';
import { buildWhatsAppUrl } from '../data/catalogData';

export type SuggestionType =
  | 'Sugerencia de mejora'
  | 'Cambio en el catálogo'
  | 'Nuevo servicio financiero'
  | 'Ayuda con otro tema';

export interface SuggestionItem {
  id: string;
  type: SuggestionType;
  title: string;
  description: string;
  author: string;
  status: 'Recibida' | 'En evaluación' | 'Implementada';
  votes: number;
  createdAt: string;
}

const SUGGESTION_TYPES: SuggestionType[] = [
  'Sugerencia de mejora',
  'Cambio en el catálogo',
  'Nuevo servicio financiero',
  'Ayuda con otro tema',
];

interface SuggestionsSectionProps {
  onOpenAiChat: (prefill?: string) => void;
  refreshTrigger?: number;
}

export function SuggestionsSection({
  onOpenAiChat,
  refreshTrigger = 0,
}: SuggestionsSectionProps) {
  const [items, setItems] = useState<SuggestionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterType, setFilterType] = useState<'Todas' | SuggestionType>('Todas');

  // Form state
  const [type, setType] = useState<SuggestionType>('Sugerencia de mejora');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [author, setAuthor] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [votedIds, setVotedIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let active = true;
    async function loadSuggestions() {
      if (items.length === 0) setLoading(true);
      setError(null);
      try {
        const res = await fetch('/api/suggestions');
        if (!res.ok) throw new Error('No se pudieron cargar las sugerencias.');
        const data = (await res.json()) as { items?: SuggestionItem[] };
        if (active) {
          setItems(Array.isArray(data.items) ? data.items : []);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Error al obtener sugerencias.'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadSuggestions();
    return () => {
      active = false;
    };
  }, [refreshTrigger]);

  const visibleItems = useMemo(() => {
    if (filterType === 'Todas') return items;
    return items.filter((item) => item.type === filterType);
  }, [items, filterType]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setSubmitSuccess(null);

    if (title.trim().length < 4 || description.trim().length < 8) {
      setSubmitError(
        'Completá un título (mín. 4 caracteres) y describí tu sugerencia o necesidad financiera (mín. 8 caracteres).'
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/suggestions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type,
          title: title.trim(),
          description: description.trim(),
          author: author.trim(),
        }),
      });
      const data = (await res.json()) as {
        item?: SuggestionItem;
        error?: string;
      };
      if (!res.ok || !data.item) {
        throw new Error(data.error || 'No se pudo guardar la sugerencia.');
      }

      setItems((prev) => [data.item!, ...prev]);
      setTitle('');
      setDescription('');
      setAuthor('');
      setSubmitSuccess(
        'Tu sugerencia / solicitud fue registrada correctamente en Allfinance.'
      );
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Error al enviar la sugerencia.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleVote = async (id: string) => {
    if (votedIds[id]) return;
    setVotedIds((prev) => ({ ...prev, [id]: true }));
    try {
      const res = await fetch(`/api/suggestions/${encodeURIComponent(id)}/vote`, {
        method: 'PATCH',
      });
      if (!res.ok) throw new Error();
      const data = (await res.json()) as { item?: SuggestionItem };
      if (data.item) {
        setItems((prev) =>
          prev.map((it) => (it.id === id ? data.item! : it))
        );
      }
    } catch {
      setVotedIds((prev) => ({ ...prev, [id]: false }));
    }
  };

  const whatsappSuggestionMsg = `Hola Allfinance, quiero enviar una ${type.toLowerCase()}: "${
    title.trim() || 'Solicitud personalizada'
  }". Detalle: ${description.trim() || 'Necesito asesoramiento financiero sobre otro tema.'}`;

  return (
    <section
      id="sugerencias"
      className="py-16 md:py-24 bg-emerald-900 border-b border-emerald-800"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-mono font-medium text-emerald-300 tracking-wide mb-2">
              05. Sugerencias, Cambios y Ayuda Personalizada
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white [text-wrap:balance]">
              Buzón de sugerencias, mejoras y consultas financieras especiales
            </h2>
            <p className="mt-3 text-base text-emerald-100/90 leading-relaxed">
              Proponé cambios en nuestro catálogo, solicitá nuevos servicios
              financieros o pedí ayuda sobre otro tema. También podés consultar en
              vivo con nuestro chat de soporte virtual (IA).
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              onOpenAiChat(
                'Necesito ayuda financiera sobre un tema que no veo en el catálogo principal.'
              )
            }
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-emerald-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start lg:self-auto cursor-pointer"
          >
            <Bot className="w-4 h-4 shrink-0" />
            Consultar en Chat Soporte IA
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 5 columns: Functional Suggestion & Change Submission Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-5 bg-white text-slate-900 border border-emerald-800/40 rounded-xl p-6 sm:p-7 space-y-4"
          >
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Enviar sugerencia, cambio o pedido especial
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Se publica al instante en el tablero y podés derivarlo por WhatsApp.
              </p>
            </div>

            <div>
              <label
                htmlFor="sug-type"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Categoría de solicitud
              </label>
              <select
                id="sug-type"
                value={type}
                onChange={(e) => setType(e.target.value as SuggestionType)}
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
              >
                {SUGGESTION_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="sug-title"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Título breve
              </label>
              <input
                id="sug-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ej: Asesoría sobre financiamiento para maquinaria"
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
            </div>

            <div>
              <label
                htmlFor="sug-desc"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Detalle de la sugerencia, cambio o ayuda financiera
              </label>
              <textarea
                id="sug-desc"
                rows={4}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Contanos qué cambio te gustaría ver en Allfinance o qué tema financiero necesitás resolver..."
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
            </div>

            <div>
              <label
                htmlFor="sug-author"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Tu nombre o empresa (opcional)
              </label>
              <input
                id="sug-author"
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Ej: Sofía Méndez / Estudio Norte"
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
            </div>

            {submitError && (
              <p className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                {submitError}
              </p>
            )}

            {submitSuccess && (
              <div className="flex items-start gap-2 text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2.5">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-700" />
                <span>{submitSuccess}</span>
              </div>
            )}

            <div className="pt-1 flex flex-col sm:flex-row gap-2.5">
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4 shrink-0" />
                {submitting ? 'Publicando...' : 'Publicar sugerencia'}
              </button>

              <a
                href={buildWhatsAppUrl(whatsappSuggestionMsg)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4 shrink-0 text-emerald-700" />
                Enviar por WhatsApp
              </a>
            </div>
          </form>

          {/* Right 7 columns: Live Community / Client Suggestions Board */}
          <div className="lg:col-span-7 space-y-4">
            {/* Filter bar */}
            <div className="flex items-center gap-1.5 p-1.5 bg-emerald-950 border border-emerald-800 rounded-xl overflow-x-auto">
              {(['Todas', ...SUGGESTION_TYPES] as const).map((tab) => {
                const active = filterType === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setFilterType(tab)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-white text-slate-900'
                        : 'text-emerald-100 hover:text-white hover:bg-emerald-900'
                    }`}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>

            {loading ? (
              <div className="bg-white rounded-xl p-8 text-center text-sm text-slate-600">
                Cargando sugerencias registradas...
              </div>
            ) : error ? (
              <div className="bg-white rounded-xl p-6 text-sm text-rose-700 border border-rose-200">
                {error}
              </div>
            ) : visibleItems.length === 0 ? (
              <div className="bg-white rounded-xl p-8 text-center text-sm text-slate-600">
                Aún no hay sugerencias en esta categoría. ¡Podés enviar la primera!
              </div>
            ) : (
              <div className="space-y-3">
                {visibleItems.map((item) => {
                  const hasVoted = Boolean(votedIds[item.id]);
                  const formattedDate = new Date(item.createdAt).toLocaleDateString(
                    'es-AR',
                    { day: '2-digit', month: 'short', year: 'numeric' }
                  );

                  return (
                    <article
                      key={item.id}
                      className="bg-white text-slate-900 border border-emerald-800/30 rounded-xl p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                    >
                      <div className="flex-1 min-w-0">
                        {/* Unboxed zero-pill metadata */}
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1.5">
                          <span className="font-semibold text-emerald-800">
                            {item.type}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-slate-700">
                            Estado: {item.status}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            {formattedDate}
                          </span>
                        </div>

                        <h4 className="text-base font-bold text-slate-900 leading-snug">
                          {item.title}
                        </h4>

                        <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                          {item.description}
                        </p>

                        <p className="mt-2.5 text-xs text-slate-500">
                          Enviado por{' '}
                          <span className="font-medium text-slate-800">
                            {item.author}
                          </span>
                        </p>
                      </div>

                      <div className="flex sm:flex-col items-center sm:items-end gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleVote(item.id)}
                          disabled={hasVoted}
                          className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-mono font-semibold rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                            hasVoted
                              ? 'bg-emerald-700 text-white border-emerald-700'
                              : 'bg-slate-50 text-slate-800 border-slate-200 hover:border-emerald-700 hover:text-emerald-800'
                          }`}
                        >
                          <ThumbsUp className="w-3.5 h-3.5 shrink-0" />
                          <span className="tabular-nums">{item.votes}</span>
                          <span>{hasVoted ? 'Apoyado' : 'Apoyar'}</span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
