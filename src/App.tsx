import { useState } from 'react';
import {
  ArrowDownRight,
  Instagram,
  Menu,
  MessageCircle,
  X,
} from 'lucide-react';
import { AiSupportChat, type ChatUiAction } from './components/AiSupportChat';
import { AllfinanceLogo } from './components/AllfinanceLogo';
import { CatalogSection } from './components/CatalogSection';
import { LocationMapSection } from './components/LocationMapSection';
import { MultimediaSection } from './components/MultimediaSection';
import { StatsChartsSection } from './components/StatsChartsSection';
import { SuggestionsSection } from './components/SuggestionsSection';
import { TimelineSection } from './components/TimelineSection';
import { WhatsAppOrderDrawer } from './components/WhatsAppOrderDrawer';
import {
  ADDRESS_TEXT,
  type CatalogCategory,
  INSTAGRAM_HANDLE,
  INSTAGRAM_URL,
  type RiskProfile,
  WHATSAPP_DISPLAY,
  buildWhatsAppUrl,
} from './data/catalogData';

const NAV_LINKS = [
  { href: '#catalogo', label: 'Catálogo' },
  { href: '#estadisticas', label: 'Estadísticas' },
  { href: '#multimedia', label: 'Multimedia' },
  { href: '#sugerencias', label: 'Sugerencias' },
  { href: '#ubicacion', label: 'Ubicación' },
];

export default function App() {
  const [activeCategory, setActiveCategory] = useState<CatalogCategory>('Todas');
  const [searchQuery, setSearchQuery] = useState('');
  const [simulatorProfile, setSimulatorProfile] =
    useState<RiskProfile>('Balanceado');
  const [capitalUsd, setCapitalUsd] = useState<number>(25000);
  const [horizonYears, setHorizonYears] = useState<number>(3);
  const [suggestionsRefreshKey, setSuggestionsRefreshKey] = useState(0);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isAiChatOpen, setIsAiChatOpen] = useState(false);
  const [queuedAiPrompt, setQueuedAiPrompt] = useState<string | null>(null);

  const openAiChatWithPrompt = (prefill?: string) => {
    if (prefill) {
      setQueuedAiPrompt(prefill);
    }
    setIsAiChatOpen(true);
  };

  const scrollToElement = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleExecuteAiActions = (actions: ChatUiAction[]) => {
    for (const action of actions) {
      if (action.type === 'filter_catalog') {
        setActiveCategory(action.category);
        if (typeof action.search === 'string') {
          setSearchQuery(action.search);
        }
        scrollToElement('catalogo');
      } else if (action.type === 'add_to_order') {
        setSelectedIds((prev) =>
          prev.includes(action.itemId) ? prev : [...prev, action.itemId]
        );
      } else if (action.type === 'update_simulator') {
        setSimulatorProfile(action.profile);
        setCapitalUsd(action.capitalUsd);
        setHorizonYears(action.horizonYears);
        scrollToElement('estadisticas');
      } else if (action.type === 'suggestion_created') {
        setSuggestionsRefreshKey((k) => k + 1);
        scrollToElement('sugerencias');
      } else if (action.type === 'navigate') {
        if (action.target === 'abrir_pedido') {
          setIsDrawerOpen(true);
        } else {
          scrollToElement(action.target);
        }
      }
    }
  };

  const toggleSelectItem = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const removeItem = (id: string) => {
    setSelectedIds((prev) => prev.filter((item) => item !== id));
  };

  const clearAll = () => {
    setSelectedIds([]);
  };

  return (
    <div className="min-h-screen flex flex-col bg-emerald-900 text-white">
      {/* Sticky Top Bar (Strict 3-zone contract, <= 64px height) */}
      <header className="sticky top-0 z-40 bg-emerald-950/95 backdrop-blur-xs border-b border-emerald-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Compact Circular Logo + Wordmark */}
          <a
            href="#"
            className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0"
          >
            <AllfinanceLogo size={34} />
            <span className="text-lg font-bold tracking-tight text-white">
              Allfinance
            </span>
          </a>

          {/* Zone 2: Clean Single-Line Nav Links */}
          <nav
            className="hidden md:flex items-center gap-6 text-sm font-medium text-emerald-100"
            aria-label="Navegación principal"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: Primary CTA + Mobile Toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsDrawerOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-emerald-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <MessageCircle className="w-3.5 h-3.5 shrink-0" />
              <span>
                Pedido WhatsApp
                {selectedIds.length > 0 ? ` (${selectedIds.length})` : ''}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
              className="md:hidden p-2 text-emerald-100 hover:bg-emerald-900 rounded-lg cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <nav
            className="md:hidden border-t border-emerald-800 bg-emerald-950 px-4 py-3 flex flex-col gap-1"
            aria-label="Navegación móvil"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="py-2.5 px-3 text-sm font-medium text-emerald-100 hover:bg-emerald-900 rounded-lg"
              >
                {link.label}
              </a>
            ))}
          </nav>
        )}
      </header>

      <main className="flex-1">
        {/* Hero Section (2-Column Balanced Split + Full-width 4-col Proof Strip) */}
        <section className="bg-emerald-900 border-b border-emerald-800">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
              {/* Left Proposition */}
              <div className="lg:col-span-6 flex flex-col justify-center">
                <p className="text-xs font-mono font-medium text-emerald-300 tracking-wide mb-3">
                  Catálogo Virtual Interactivo · Sede Núñez, CABA
                </p>

                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-[1.1] [text-wrap:balance]">
                  Finanzas, inversiones y movimiento de capital con respaldo técnico
                </h1>

                <p className="mt-5 text-base text-emerald-100/90 leading-relaxed max-w-xl">
                  Asesoramiento integral para empresas e inversores particulares en
                  estructuración financiera, gestión de carteras, tesorería y
                  prevención de lavado de activos (PLA/FT). Atendemos en{' '}
                  <span className="font-semibold text-white">
                    {ADDRESS_TEXT}
                  </span>
                  .
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <a
                    href={buildWhatsAppUrl(
                      'Hola Allfinance, quiero realizar una consulta desde su Catálogo Virtual.'
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-emerald-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" />
                    Consultar por WhatsApp
                  </a>

                  <a
                    href="#catalogo"
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-white bg-emerald-950/70 border border-emerald-700 hover:bg-emerald-950 rounded-lg transition-colors whitespace-nowrap"
                  >
                    Explorar catálogo
                    <ArrowDownRight className="w-4 h-4 shrink-0" />
                  </a>
                </div>

                {/* Unboxed Direct Metadata */}
                <div className="mt-8 pt-6 border-t border-emerald-800 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-emerald-100">
                  <span className="font-mono tabular-nums font-medium text-white">
                    Tel / WA: {WHATSAPP_DISPLAY}
                  </span>
                  <span aria-hidden="true">·</span>
                  <a
                    href={INSTAGRAM_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-mono text-emerald-200 hover:text-white transition-colors"
                  >
                    <Instagram className="w-3.5 h-3.5" />
                    @{INSTAGRAM_HANDLE}
                  </a>
                </div>
              </div>

              {/* Right Visual Carrier */}
              <div className="lg:col-span-6">
                <div className="relative h-64 sm:h-80 lg:h-full min-h-[340px] rounded-xl overflow-hidden border border-emerald-700 bg-emerald-950">
                  <img
                    src="/src/assets/images/hero_allfinance_office_1795130490304.jpg"
                    alt="Oficina ejecutiva de Allfinance en Avenida del Libertador 7208, CABA"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/85 via-emerald-950/25 to-transparent" />
                  <div className="absolute bottom-5 left-5 right-5 text-white">
                    <p className="text-xs font-mono text-emerald-300">
                      Av. del Libertador 7208 · Buenos Aires
                    </p>
                    <p className="text-sm sm:text-base font-semibold mt-1">
                      Mesa operativa corporativa, carteras administradas y auditoría UIF
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* 4-Column Quantitative Proof Strip */}
            <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-4 bg-white text-slate-900 border border-emerald-800/40 rounded-xl p-5 sm:p-6">
              <div>
                <p className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-slate-900">
                  +USD 140M
                </p>
                <p className="text-xs text-slate-600 mt-1">
                  Capital estructurado y bajo asesoría
                </p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-emerald-700">
                  98,4%
                </p>
                <p className="text-xs text-slate-600 mt-1">
                  Aprobación en legajos PLA/FT UIF
                </p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-slate-900">
                  24 hs
                </p>
                <p className="text-xs text-slate-600 mt-1">
                  Tiempo máximo de respuesta operativa
                </p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-slate-900">
                  2026
                </p>
                <p className="text-xs text-slate-600 mt-1">
                  Catálogo actualizado y mesa digital
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 01. Interactive Virtual Catalog */}
        <CatalogSection
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedIds={selectedIds}
          onToggleSelect={toggleSelectItem}
          onOpenOrderDrawer={() => setIsDrawerOpen(true)}
          onOpenAiChat={openAiChatWithPrompt}
        />

        {/* 02. Statistics, Charts & Simulator */}
        <StatsChartsSection
          profile={simulatorProfile}
          onProfileChange={setSimulatorProfile}
          capitalUsd={capitalUsd}
          onCapitalUsdChange={setCapitalUsd}
          horizonYears={horizonYears}
          onHorizonYearsChange={setHorizonYears}
        />

        {/* 03. Multimedia (Videos & Photos) */}
        <MultimediaSection />

        {/* 04. Operational Timeline */}
        <TimelineSection />

        {/* 05. Suggestions, Changes & Bespoke Help */}
        <SuggestionsSection
          onOpenAiChat={openAiChatWithPrompt}
          refreshTrigger={suggestionsRefreshKey}
        />

        {/* 06. Interactive Location Map & Direct Contact */}
        <LocationMapSection />
      </main>

      {/* Quiet Institutional Footer */}
      <footer className="bg-emerald-950 text-emerald-200/80 py-12 border-t border-emerald-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-emerald-800/80">
            <div className="flex items-center gap-3">
              <AllfinanceLogo size={32} />
              <div>
                <p className="text-base font-bold text-white">Allfinance</p>
                <p className="text-xs text-emerald-200/80">{ADDRESS_TEXT}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-xs">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="hover:text-white transition-colors"
                >
                  {link.label}
                </a>
              ))}
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-emerald-300 transition-colors font-mono"
              >
                @{INSTAGRAM_HANDLE}
              </a>
              <a
                href={buildWhatsAppUrl(
                  'Hola Allfinance, me comunico desde el pie del catálogo virtual.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-emerald-300 transition-colors font-mono tabular-nums"
              >
                {WHATSAPP_DISPLAY}
              </a>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-emerald-300/70">
            <p>
              © 2026 Allfinance · Servicios Financieros, Inversiones y Compliance
              Normativo (PLA/FT).
            </p>
            <p>
              Todas las operaciones cumplen con las normativas vigentes de UIF, CNV
              y BCRA.
            </p>
          </div>
        </div>
      </footer>

      {/* WhatsApp Multi-Service Order Drawer */}
      <WhatsAppOrderDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        selectedIds={selectedIds}
        onRemoveItem={removeItem}
        onClearAll={clearAll}
      />

      {/* AI Virtual Support Chat */}
      <AiSupportChat
        isOpen={isAiChatOpen}
        onOpen={() => setIsAiChatOpen(true)}
        onClose={() => setIsAiChatOpen(false)}
        queuedPrompt={queuedAiPrompt}
        onClearQueuedPrompt={() => setQueuedAiPrompt(null)}
        uiState={{
          activeCategory,
          selectedServiceIds: selectedIds,
          simulatorProfile,
          simulatorCapitalUsd: capitalUsd,
          simulatorHorizonYears: horizonYears,
        }}
        onExecuteActions={handleExecuteAiActions}
      />
    </div>
  );
}
