import { useMemo, useState } from 'react';
import {
  Bot,
  Check,
  ExternalLink,
  FileText,
  MessageCircle,
  Plus,
  Search,
  X,
} from 'lucide-react';
import {
  CATEGORIES,
  CATALOG_ITEMS,
  type CatalogCategory,
  type CatalogItem,
  WHATSAPP_DISPLAY,
  buildWhatsAppUrl,
} from '../data/catalogData';

interface CatalogSectionProps {
  activeCategory: CatalogCategory;
  onCategoryChange: (cat: CatalogCategory) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedIds: string[];
  onToggleSelect: (id: string) => void;
  onOpenOrderDrawer: () => void;
  onOpenAiChat: (prefill?: string) => void;
}

export function CatalogSection({
  activeCategory,
  onCategoryChange,
  searchQuery,
  onSearchChange,
  selectedIds,
  onToggleSelect,
  onOpenOrderDrawer,
  onOpenAiChat,
}: CatalogSectionProps) {
  const [activeItem, setActiveItem] = useState<CatalogItem | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CATALOG_ITEMS.filter((item) => {
      const matchesCategory =
        activeCategory === 'Todas' || item.category === activeCategory;
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [activeCategory, searchQuery]);

  const handleImageError = (id: string) => {
    setFailedImages((prev) => ({ ...prev, [id]: true }));
  };

  return (
    <section
      id="catalogo"
      className="py-16 md:py-24 border-b border-emerald-800 bg-emerald-950/60"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-mono font-medium text-emerald-300 tracking-wide mb-2">
              01. Catálogo de Soluciones Financieras
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white [text-wrap:balance]">
              Servicios financieros, inversiones y control normativo
            </h2>
            <p className="mt-3 text-base text-emerald-100/90 leading-relaxed">
              Filtrá por categoría, consultá la ficha técnica o enviá tu pedido
              directamente a nuestra mesa operativa por WhatsApp ({WHATSAPP_DISPLAY}).
            </p>
          </div>

          {/* Search input */}
          <div className="w-full lg:w-72 shrink-0">
            <label htmlFor="catalog-search" className="sr-only">
              Buscar en el catálogo
            </label>
            <div className="relative">
              <Search
                className="w-4 h-4 text-emerald-300 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="catalog-search"
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Buscar servicio o código..."
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-emerald-950 border border-emerald-700 rounded-lg text-white placeholder:text-emerald-300/70 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400"
              />
            </div>
          </div>
        </div>

        {/* Interactive Category Filter Bar */}
        <div
          className="flex items-center gap-1.5 p-1.5 bg-emerald-950/90 border border-emerald-800 rounded-xl overflow-x-auto mb-10"
          role="tablist"
          aria-label="Filtrar catálogo por categoría"
        >
          {CATEGORIES.map((category) => {
            const isActive = activeCategory === category;
            const count =
              category === 'Todas'
                ? CATALOG_ITEMS.length
                : CATALOG_ITEMS.filter((i) => i.category === category).length;

            return (
              <button
                key={category}
                role="tab"
                aria-selected={isActive}
                onClick={() => onCategoryChange(category)}
                className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-emerald-100 hover:text-white hover:bg-emerald-900'
                }`}
              >
                {category}{' '}
                <span
                  className={`font-mono tabular-nums ml-1 ${
                    isActive ? 'text-slate-500' : 'text-emerald-300/80'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Empty state */}
        {filteredItems.length === 0 ? (
          <div className="border border-slate-200 rounded-xl p-12 text-center bg-slate-50">
            <p className="text-base font-medium text-slate-900">
              No encontramos servicios para "{searchQuery}".
            </p>
            <p className="mt-1 text-sm text-slate-600">
              Probá limpiando el filtro o consultanos directamente por WhatsApp.
            </p>
            <button
              onClick={() => {
                onCategoryChange('Todas');
                onSearchChange('');
              }}
              className="mt-4 px-4 py-2 text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Ver todo el catálogo
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map((item) => {
              const isSelected = selectedIds.includes(item.id);
              const directMessage = `Hola Allfinance, quiero solicitar información y cotización sobre el servicio "${item.title}" (Código: ${item.code}).`;

              return (
                <article
                  key={item.id}
                  className="flex flex-col bg-white border border-slate-200 rounded-xl overflow-hidden transition-colors hover:border-slate-300"
                >
                  {/* 4:3 Editorial Image with Zero-Broken-Image fallback */}
                  <div className="relative aspect-[4/3] bg-slate-900 overflow-hidden">
                    {!failedImages[item.id] ? (
                      <img
                        src={item.image}
                        alt={`${item.title} — Allfinance`}
                        referrerPolicy="no-referrer"
                        onError={() => handleImageError(item.id)}
                        className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.02]"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-6 bg-gradient-to-br from-slate-900 to-slate-800 text-slate-200">
                        <FileText className="w-8 h-8 mb-2 text-emerald-400" />
                        <span className="text-xs font-mono">{item.code}</span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/15 to-transparent pointer-events-none" />
                    <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs text-white/95 font-mono tabular-nums">
                      <span>{item.code}</span>
                      <span>{item.featuredMetric}</span>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="flex flex-col flex-1 p-5 sm:p-6">
                    {/* Zero-pill unboxed metadata */}
                    <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                      <span className="font-medium text-emerald-800">
                        {item.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {item.turnaround}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-slate-900 leading-snug">
                      {item.title}
                    </h3>

                    <p className="mt-2 text-sm text-slate-600 leading-relaxed flex-1">
                      {item.summary}
                    </p>

                    {/* Reference Pricing Row */}
                    <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span className="text-slate-500">Arancel referencial</span>
                      <span className="font-mono font-semibold tabular-nums text-slate-900">
                        {item.referenceFee}
                      </span>
                    </div>

                    {/* Actions */}
                    <div className="mt-4 flex flex-col sm:flex-row gap-2">
                      <a
                        href={buildWhatsAppUrl(directMessage)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 transition-colors whitespace-nowrap"
                      >
                        <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                        Pedir por WhatsApp
                      </a>

                      <button
                        type="button"
                        onClick={() => onToggleSelect(item.id)}
                        className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          isSelected
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 hover:text-slate-900'
                        }`}
                      >
                        {isSelected ? (
                          <>
                            <Check className="w-3.5 h-3.5 shrink-0" />
                            En pedido
                          </>
                        ) : (
                          <>
                            <Plus className="w-3.5 h-3.5 shrink-0" />
                            Sumar
                          </>
                        )}
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setActiveItem(item)}
                      className="mt-2.5 text-left text-xs font-medium text-slate-600 hover:text-slate-900 underline underline-offset-4 cursor-pointer"
                    >
                      Ver ficha técnica y entregables
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Bespoke Financial Help Banner ("Otras Consultas Financieras") */}
        <div className="mt-8 p-5 sm:p-6 bg-white text-slate-900 border border-emerald-800/40 rounded-xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-mono font-semibold text-emerald-800">
              Otras Consultas Financieras · Ayuda a Medida
            </p>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 mt-1">
              ¿Necesitás ayuda financiera sobre un tema distinto o puntual?
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              Sucesiones, reestructuración de deudas personales, cobros del exterior,
              créditos o trámites bancarios especiales. Consultá gratis con nuestro
              Soporte Virtual IA o escribinos directo.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() =>
                onOpenAiChat(
                  'Hola, necesito ayuda financiera sobre otro tema que no está en los servicios estándar.'
                )
              }
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Bot className="w-4 h-4 shrink-0" />
              Preguntar a Soporte IA
            </button>
            <a
              href={buildWhatsAppUrl(
                'Hola Allfinance, necesito ayuda financiera sobre otro tema puntual. ¿Podemos conversarlo?'
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4 shrink-0 text-emerald-700" />
              Pedir ayuda por WhatsApp
            </a>
          </div>
        </div>

        {/* Selected Order Banner if items > 0 */}
        {selectedIds.length > 0 && (
          <div className="mt-6 p-4 sm:p-5 bg-emerald-950 border border-emerald-700 text-white rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold">
                Tenés{' '}
                <span className="font-mono tabular-nums text-emerald-400">
                  {selectedIds.length}
                </span>{' '}
                {selectedIds.length === 1
                  ? 'servicio seleccionado'
                  : 'servicios seleccionados'}{' '}
                para tu consulta.
              </p>
              <p className="text-xs text-emerald-100/80 mt-0.5">
                Podés revisar el resumen y enviarlo completo a WhatsApp{' '}
                {WHATSAPP_DISPLAY}.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenOrderDrawer}
              className="px-4 py-2.5 text-xs font-semibold bg-emerald-400 hover:bg-emerald-300 text-emerald-950 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Revisar y enviar pedido
            </button>
          </div>
        )}
      </div>

      {/* Technical Detail Modal */}
      {activeItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-item-title"
          onClick={() => setActiveItem(null)}
        >
          <div
            className="bg-white border border-slate-200 rounded-xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-500 mb-1.5">
                  <span className="font-mono">{activeItem.code}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-emerald-800 font-medium">
                    {activeItem.category}
                  </span>
                </div>
                <h3
                  id="modal-item-title"
                  className="text-2xl font-bold text-slate-900"
                >
                  {activeItem.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveItem(null)}
                aria-label="Cerrar ficha técnica"
                className="p-2 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="mt-4 text-sm text-slate-600 leading-relaxed">
              {activeItem.description}
            </p>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 bg-slate-50 border border-slate-200 rounded-lg text-xs">
              <div>
                <span className="block text-slate-500">Arancel referencial</span>
                <span className="font-mono font-semibold tabular-nums text-slate-900 mt-0.5 block">
                  {activeItem.referenceFee}
                </span>
              </div>
              <div>
                <span className="block text-slate-500">Plazo estimado</span>
                <span className="font-mono font-semibold tabular-nums text-slate-900 mt-0.5 block">
                  {activeItem.turnaround}
                </span>
              </div>
              <div>
                <span className="block text-slate-500">Modalidad</span>
                <span className="font-medium text-slate-900 mt-0.5 block">
                  {activeItem.modality}
                </span>
              </div>
            </div>

            <div className="mt-6">
              <h4 className="text-sm font-semibold text-slate-900 mb-3">
                Entregables incluidos
              </h4>
              <ul className="space-y-2">
                {activeItem.deliverables.map((del) => (
                  <li
                    key={del}
                    className="flex items-start gap-2.5 text-sm text-slate-700"
                  >
                    <Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                    <span>{del}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <a
                href={buildWhatsAppUrl(
                  `Hola Allfinance, quiero contratar / consultar por "${activeItem.title}" (${activeItem.code}).`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 transition-colors"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                Solicitar por WhatsApp
                <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-80" />
              </a>
              <button
                type="button"
                onClick={() => {
                  onToggleSelect(activeItem.id);
                  setActiveItem(null);
                }}
                className="px-5 py-3 text-sm font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
              >
                {selectedIds.includes(activeItem.id)
                  ? 'Quitar del pedido'
                  : 'Sumar al pedido múltiple'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
