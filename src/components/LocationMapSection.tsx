import { useState } from 'react';
import {
  ExternalLink,
  Instagram,
  MapPin,
  MessageCircle,
  Phone,
  Train,
} from 'lucide-react';
import {
  ADDRESS_TEXT,
  GOOGLE_MAPS_URL,
  INSTAGRAM_HANDLE,
  INSTAGRAM_URL,
  TRANSIT_POINTS,
  WHATSAPP_DISPLAY,
  buildWhatsAppUrl,
} from '../data/catalogData';

export function LocationMapSection() {
  const [mapMode, setMapMode] = useState<'vector' | 'live'>('vector');
  const [activePinId, setActivePinId] = useState<string>('sede');

  const activePin =
    TRANSIT_POINTS.find((p) => p.id === activePinId) ?? TRANSIT_POINTS[0];

  return (
    <section
      id="ubicacion"
      className="py-16 md:py-24 bg-emerald-950/60 border-b border-emerald-800"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-mono font-medium text-emerald-300 tracking-wide mb-2">
              06. Ubicación y Contacto Directo
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white [text-wrap:balance]">
              Visitanos en Avenida del Libertador 7208, CABA
            </h2>
            <p className="mt-3 text-base text-emerald-100/90 leading-relaxed">
              Atención presencial con cita previa en el corredor norte de Buenos
              Aires o asesoramiento inmediato por WhatsApp e Instagram.
            </p>
          </div>

          {/* Map View Toggle */}
          <div className="inline-flex items-center gap-1 p-1 bg-emerald-950 border border-emerald-800 rounded-lg self-start lg:self-auto">
            <button
              type="button"
              onClick={() => setMapMode('vector')}
              className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                mapMode === 'vector'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-emerald-100 hover:text-white'
              }`}
            >
              Mapa Interactivo de Accesos
            </button>
            <button
              type="button"
              onClick={() => setMapMode('live')}
              className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                mapMode === 'live'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-emerald-100 hover:text-white'
              }`}
            >
              Mapa Satelital / Calle
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Map Area (7 cols) */}
          <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-xl overflow-hidden flex flex-col">
            {mapMode === 'live' ? (
              <div className="relative flex-1 min-h-[360px]">
                <iframe
                  title="Mapa de ubicación Allfinance — Avenida del Libertador 7208, CABA"
                  src="https://www.openstreetmap.org/export/embed.html?bbox=-58.4637%2C-34.5549%2C-58.4477%2C-34.5449&layer=mapnik&marker=-34.5499%2C-58.4557"
                  className="w-full h-full min-h-[360px] border-0"
                  loading="lazy"
                />
              </div>
            ) : (
              <div className="flex-1 flex flex-col justify-between p-5 sm:p-6">
                <div className="w-full overflow-hidden rounded-lg border border-slate-200 bg-white">
                  <svg
                    viewBox="0 0 540 310"
                    className="w-full h-auto"
                    role="img"
                    aria-label="Plano interactivo de Avenida del Libertador 7208 y accesos en Núñez, CABA"
                  >
                    {/* Urban block backdrop */}
                    <rect width="540" height="310" fill="#F8FAFC" />

                    {/* Rio de la Plata subtle northeast edge */}
                    <path d="M410 0 L540 0 L540 160 L470 95 Z" fill="#E0F2FE" />
                    <text
                      x="462"
                      y="38"
                      className="fill-sky-700 text-[10px] font-mono"
                    >
                      Río de la Plata
                    </text>

                    {/* Street grid */}
                    <g stroke="#E2E8F0" strokeWidth="2">
                      <line x1="20" y1="75" x2="480" y2="75" />
                      <line x1="20" y1="130" x2="460" y2="130" />
                      <line x1="20" y1="205" x2="440" y2="205" />
                      <line x1="20" y1="265" x2="420" y2="265" />
                      <line x1="115" y1="20" x2="115" y2="295" />
                      <line x1="200" y1="20" x2="200" y2="295" />
                    </g>

                    {/* Av. del Libertador diagonal corridor */}
                    <path
                      d="M40 295 L465 35"
                      stroke="#0F172A"
                      strokeWidth="7"
                      strokeLinecap="round"
                    />
                    <path
                      d="M40 295 L465 35"
                      stroke="#F8FAFC"
                      strokeWidth="1.2"
                      strokeDasharray="6 6"
                    />

                    {/* Av. Lugones / Acceso */}
                    <path
                      d="M360 15 L520 195"
                      stroke="#94A3B8"
                      strokeWidth="4"
                    />

                    {/* Street labels */}
                    <text
                      x="185"
                      y="224"
                      transform="rotate(-31 185 224)"
                      className="fill-slate-800 text-[11px] font-bold"
                    >
                      Av. del Libertador
                    </text>
                    <text
                      x="28"
                      y="124"
                      className="fill-slate-500 text-[10px] font-mono"
                    >
                      Av. Congreso
                    </text>
                    <text
                      x="28"
                      y="198"
                      className="fill-slate-500 text-[10px] font-mono"
                    >
                      Manuela Pedraza
                    </text>
                    <text
                      x="372"
                      y="58"
                      className="fill-slate-500 text-[10px] font-mono"
                    >
                      Av. Udaondo
                    </text>

                    {/* Clickable Map Pins */}
                    {TRANSIT_POINTS.map((pt) => {
                      const isSede = pt.id === 'sede';
                      const isActive = pt.id === activePinId;
                      return (
                        <g
                          key={pt.id}
                          onClick={() => setActivePinId(pt.id)}
                          className="cursor-pointer"
                        >
                          {isSede && (
                            <circle
                              cx={pt.x}
                              cy={pt.y}
                              r="22"
                              fill="#047857"
                              opacity={0.14}
                            />
                          )}
                          <circle
                            cx={pt.x}
                            cy={pt.y}
                            r={isSede ? 10 : 7}
                            fill={
                              isSede
                                ? '#047857'
                                : isActive
                                  ? '#0F172A'
                                  : '#FFFFFF'
                            }
                            stroke={isSede ? '#FFFFFF' : '#0F172A'}
                            strokeWidth="2.5"
                          />
                          <text
                            x={pt.x + 14}
                            y={pt.y + 4}
                            className={`text-[11px] font-semibold ${
                              isSede ? 'fill-emerald-900' : 'fill-slate-700'
                            }`}
                          >
                            {isSede ? 'Allfinance 7208' : pt.name.split(' (')[0]}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>

                {/* Selected Pin Info Strip */}
                <div className="mt-4 p-4 bg-white border border-slate-200 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-start gap-3">
                    {activePin.id === 'sede' ? (
                      <MapPin className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                    ) : (
                      <Train className="w-5 h-5 text-slate-700 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        {activePin.name}
                      </p>
                      <p className="text-xs text-slate-600">{activePin.detail}</p>
                    </div>
                  </div>
                  <span className="text-xs font-mono font-semibold text-emerald-800 whitespace-nowrap">
                    {activePin.distance}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Direct Contact Card (5 cols) */}
          <div className="lg:col-span-5 bg-emerald-950 border border-emerald-800 text-white rounded-xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs font-mono text-emerald-400">
                Canales Oficiales Allfinance
              </p>
              <h3 className="text-2xl font-bold mt-1.5">
                Coordiná tu reunión o pedido ahora
              </h3>
              <p className="mt-2 text-sm text-emerald-100/80 leading-relaxed">
                Nuestro equipo atiende de lunes a viernes de 9:30 a 18:30 hs en
                Núñez, CABA, y vía WhatsApp corporativo.
              </p>

              <dl className="mt-6 space-y-4 text-sm">
                <div className="flex items-start gap-3 pb-4 border-b border-emerald-800">
                  <MapPin className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <dt className="text-xs text-emerald-200/75">Dirección</dt>
                    <dd className="font-medium text-white mt-0.5">
                      {ADDRESS_TEXT}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3 pb-4 border-b border-emerald-800">
                  <Phone className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <dt className="text-xs text-emerald-200/75">
                      Teléfono y WhatsApp Directo
                    </dt>
                    <dd className="font-mono font-medium text-white mt-0.5 tabular-nums">
                      {WHATSAPP_DISPLAY}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Instagram className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <dt className="text-xs text-emerald-200/75">Instagram Oficial</dt>
                    <dd className="mt-0.5">
                      <a
                        href={INSTAGRAM_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono font-medium text-white hover:text-emerald-300 transition-colors underline underline-offset-4"
                      >
                        @{INSTAGRAM_HANDLE}
                      </a>
                    </dd>
                  </div>
                </div>
              </dl>
            </div>

            <div className="mt-8 space-y-3">
              <a
                href={buildWhatsAppUrl(
                  'Hola Allfinance, quiero coordinar una reunión o consulta financiera en Av. del Libertador 7208.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-emerald-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg transition-colors"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                Escribir al WhatsApp {WHATSAPP_DISPLAY}
              </a>

              <div className="grid grid-cols-2 gap-3">
                <a
                  href={GOOGLE_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-medium text-emerald-100 bg-emerald-900 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap"
                >
                  Abrir Google Maps
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                </a>
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-medium text-emerald-100 bg-emerald-900 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap"
                >
                  @{INSTAGRAM_HANDLE}
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
