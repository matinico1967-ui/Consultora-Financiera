import { useMemo, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import {
  ALLOCATION_BY_PROFILE,
  PERFORMANCE_DATA,
  type RiskProfile,
  buildWhatsAppUrl,
} from '../data/catalogData';

const PROFILES: RiskProfile[] = ['Conservador', 'Balanceado', 'Crecimiento'];

interface StatsChartsSectionProps {
  profile: RiskProfile;
  onProfileChange: (p: RiskProfile) => void;
  capitalUsd: number;
  onCapitalUsdChange: (val: number) => void;
  horizonYears: number;
  onHorizonYearsChange: (yrs: number) => void;
}

export function StatsChartsSection({
  profile,
  onProfileChange,
  capitalUsd,
  onCapitalUsdChange,
  horizonYears,
  onHorizonYearsChange,
}: StatsChartsSectionProps) {
  const [hoverIdx, setHoverIdx] = useState<number>(PERFORMANCE_DATA.length - 1);

  const profileConfig = ALLOCATION_BY_PROFILE[profile];

  // Compound growth simulator calculation
  const projectedFinal = useMemo(() => {
    const rate = profileConfig.annualRate / 100;
    return Math.round(capitalUsd * Math.pow(1 + rate, horizonYears));
  }, [capitalUsd, horizonYears, profileConfig.annualRate]);

  const projectedGain = projectedFinal - capitalUsd;

  // SVG chart coordinates (640 x 260 viewBox)
  const chartW = 640;
  const chartH = 240;
  const padL = 42;
  const padR = 16;
  const padT = 16;
  const padB = 34;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;

  const minVal = 98;
  const maxVal = 150;

  const getX = (idx: number) =>
    padL + (idx / (PERFORMANCE_DATA.length - 1)) * plotW;

  const getY = (val: number) =>
    padT + plotH - ((val - minVal) / (maxVal - minVal)) * plotH;

  const buildPath = (key: 'conservador' | 'balanceado' | 'crecimiento' | 'inflacionUsd') =>
    PERFORMANCE_DATA.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${getX(i)} ${getY(pt[key])}`).join(' ');

  const activePoint = PERFORMANCE_DATA[hoverIdx];

  const activeProfileKey: 'conservador' | 'balanceado' | 'crecimiento' =
    profile === 'Conservador'
      ? 'conservador'
      : profile === 'Balanceado'
        ? 'balanceado'
        : 'crecimiento';

  const simulatorWhatsAppMsg = `Hola Allfinance, simulé una estrategia con perfil ${profile} por USD ${capitalUsd.toLocaleString('es-AR')} a ${horizonYears} ${
    horizonYears === 1 ? 'año' : 'años'
  } (proyección estimada USD ${projectedFinal.toLocaleString('es-AR')}). Quiero recibir asesoramiento.`;

  return (
    <section
      id="estadisticas"
      className="py-16 md:py-24 bg-emerald-900 border-b border-emerald-800"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-mono font-medium text-emerald-300 tracking-wide mb-2">
              02. Estadísticas y Gráficos Comparativos
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white [text-wrap:balance]">
              Rendimiento histórico, asignación y simulador de capital
            </h2>
            <p className="mt-3 text-base text-emerald-100/90 leading-relaxed">
              Compará nuestras tres carteras modelo frente a la inflación en dólares
              (base 100 al T1 2024) y proyectá escenarios antes de consultar.
            </p>
          </div>

          {/* Profile Segmented Tabs */}
          <div
            className="inline-flex items-center gap-1 p-1 bg-emerald-950 border border-emerald-800 rounded-lg self-start lg:self-auto"
            role="tablist"
            aria-label="Seleccionar perfil de inversión"
          >
            {PROFILES.map((p) => (
              <button
                key={p}
                role="tab"
                aria-selected={profile === p}
                onClick={() => onProfileChange(p)}
                className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  profile === p
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-emerald-100 hover:text-white'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {/* Main Charts & Simulator Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left 7 columns: SVG Performance Chart + Allocation Breakdown */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Evolución Índice Cartera {profile} vs. Benchmark
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Pasá el cursor o tocá cualquier trimestre para inspeccionar el valor
                  </p>
                </div>
                <div className="text-right font-mono tabular-nums">
                  <span className="text-xs text-slate-500 block">
                    {activePoint.quarter}
                  </span>
                  <span className="text-lg font-bold text-emerald-700">
                    {activePoint[activeProfileKey].toFixed(1)} pts
                  </span>
                </div>
              </div>

              {/* Interactive SVG Chart */}
              <div className="w-full overflow-x-auto">
                <svg
                  viewBox={`0 0 ${chartW} ${chartH}`}
                  className="w-full h-auto min-w-[460px]"
                  role="img"
                  aria-label="Gráfico de rendimiento trimestral de carteras Allfinance"
                >
                  {/* Grid lines */}
                  {[100, 110, 120, 130, 140, 150].map((val) => {
                    const y = getY(val);
                    return (
                      <g key={val}>
                        <line
                          x1={padL}
                          x2={chartW - padR}
                          y1={y}
                          y2={y}
                          stroke="#E2E8F0"
                          strokeDasharray={val === 100 ? undefined : '3 3'}
                        />
                        <text
                          x={padL - 8}
                          y={y + 4}
                          textAnchor="end"
                          className="fill-slate-400 text-[10px] font-mono"
                        >
                          {val}
                        </text>
                      </g>
                    );
                  })}

                  {/* X Axis Labels */}
                  {PERFORMANCE_DATA.map((pt, i) => {
                    if (i % 2 !== 0 && i !== PERFORMANCE_DATA.length - 1) return null;
                    return (
                      <text
                        key={pt.quarter}
                        x={getX(i)}
                        y={chartH - 10}
                        textAnchor="middle"
                        className="fill-slate-500 text-[10px] font-mono"
                      >
                        {pt.quarter}
                      </text>
                    );
                  })}

                  {/* Inflation USD reference line */}
                  <path
                    d={buildPath('inflacionUsd')}
                    fill="none"
                    stroke="#94A3B8"
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                  />

                  {/* Secondary profiles (subtle) */}
                  {profile !== 'Conservador' && (
                    <path
                      d={buildPath('conservador')}
                      fill="none"
                      stroke="#CBD5E1"
                      strokeWidth="1.5"
                    />
                  )}
                  {profile !== 'Balanceado' && (
                    <path
                      d={buildPath('balanceado')}
                      fill="none"
                      stroke="#CBD5E1"
                      strokeWidth="1.5"
                    />
                  )}
                  {profile !== 'Crecimiento' && (
                    <path
                      d={buildPath('crecimiento')}
                      fill="none"
                      stroke="#CBD5E1"
                      strokeWidth="1.5"
                    />
                  )}

                  {/* Active Profile Line */}
                  <path
                    d={buildPath(activeProfileKey)}
                    fill="none"
                    stroke="#047857"
                    strokeWidth="2.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Active hover guide line */}
                  <line
                    x1={getX(hoverIdx)}
                    x2={getX(hoverIdx)}
                    y1={padT}
                    y2={chartH - padB}
                    stroke="#0F172A"
                    strokeWidth="1"
                    strokeDasharray="2 2"
                    opacity={0.35}
                  />

                  {/* Interactive Data Points */}
                  {PERFORMANCE_DATA.map((pt, i) => {
                    const cx = getX(i);
                    const cy = getY(pt[activeProfileKey]);
                    const isHovered = hoverIdx === i;
                    return (
                      <g key={pt.quarter}>
                        <circle
                          cx={cx}
                          cy={cy}
                          r={isHovered ? 5.5 : 3.5}
                          fill={isHovered ? '#047857' : '#FFFFFF'}
                          stroke="#047857"
                          strokeWidth="2"
                        />
                        <rect
                          x={cx - 20}
                          y={padT}
                          width={40}
                          height={plotH}
                          fill="transparent"
                          className="cursor-pointer"
                          onMouseEnter={() => setHoverIdx(i)}
                          onClick={() => setHoverIdx(i)}
                        />
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Legend */}
              <div className="mt-3 flex flex-wrap items-center gap-5 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <span className="w-4 h-0.5 bg-emerald-700 inline-block" />
                  <span>Cartera {profile}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-4 h-0.5 border-t border-dashed border-slate-400 inline-block" />
                  <span>Referencia Inflación USD ({activePoint.inflacionUsd.toFixed(1)} pts)</span>
                </div>
              </div>
            </div>

            {/* Portfolio Allocation Stacked Bar */}
            <div className="mt-6 pt-5 border-t border-slate-100">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-semibold text-slate-900">
                  Composición sugerida ({profile})
                </span>
                <span className="text-slate-500 font-mono tabular-nums">
                  Volatilidad: {profileConfig.volatility}
                </span>
              </div>

              <div className="h-3 w-full rounded-full overflow-hidden flex bg-slate-100">
                {profileConfig.segments.map((seg) => (
                  <div
                    key={seg.label}
                    style={{ width: `${seg.pct}%`, backgroundColor: seg.color }}
                    title={`${seg.label}: ${seg.pct}%`}
                  />
                ))}
              </div>

              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
                {profileConfig.segments.map((seg) => (
                  <div
                    key={seg.label}
                    className="flex items-center justify-between text-xs text-slate-700"
                  >
                    <div className="flex items-center gap-2 truncate pr-2">
                      <span
                        className="w-2.5 h-2.5 rounded-xs shrink-0"
                        style={{ backgroundColor: seg.color }}
                      />
                      <span className="truncate">{seg.label}</span>
                    </div>
                    <span className="font-mono font-medium tabular-nums text-slate-900">
                      {seg.pct}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right 5 columns: Interactive Capital Simulator */}
          <div className="lg:col-span-5 bg-emerald-950 border border-emerald-800 text-white rounded-xl p-6 sm:p-7 flex flex-col justify-between">
            <div>
              <p className="text-xs font-mono text-emerald-400">
                Simulador Interactivo en USD
              </p>
              <h3 className="text-xl font-bold mt-1">
                Proyectá tu capital con perfil {profile}
              </h3>
              <p className="text-xs text-emerald-100/80 mt-1.5 leading-relaxed">
                {profileConfig.description}
              </p>

              {/* Capital slider */}
              <div className="mt-6">
                <div className="flex items-center justify-between text-xs mb-2">
                  <label htmlFor="capital-range" className="text-emerald-100/85">
                    Capital inicial a invertir
                  </label>
                  <span className="font-mono font-semibold tabular-nums text-white text-sm">
                    USD {capitalUsd.toLocaleString('es-AR')}
                  </span>
                </div>
                <input
                  id="capital-range"
                  type="range"
                  min={5000}
                  max={250000}
                  step={5000}
                  value={capitalUsd}
                  onChange={(e) => onCapitalUsdChange(Number(e.target.value))}
                  className="w-full accent-emerald-400 cursor-pointer"
                />
                <div className="flex justify-between text-[11px] font-mono text-emerald-300/75 mt-1">
                  <span>USD 5.000</span>
                  <span>USD 250.000</span>
                </div>
              </div>

              {/* Horizon selector */}
              <div className="mt-6">
                <span className="block text-xs text-emerald-100/85 mb-2">
                  Horizonte de inversión
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {[1, 3, 5].map((yr) => (
                    <button
                      key={yr}
                      type="button"
                      onClick={() => onHorizonYearsChange(yr)}
                      className={`py-2 px-3 text-xs font-mono font-medium rounded-lg border transition-colors cursor-pointer ${
                        horizonYears === yr
                          ? 'bg-emerald-600 border-emerald-500 text-white'
                          : 'bg-emerald-900/70 border-emerald-800 text-emerald-100 hover:text-white'
                      }`}
                    >
                      {yr} {yr === 1 ? 'Año' : 'Años'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Output Summary */}
              <div className="mt-6 p-4 bg-emerald-900/60 border border-emerald-800 rounded-lg space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-emerald-200/80">Tasa anual estimada</span>
                  <span className="font-mono tabular-nums text-emerald-300 font-semibold">
                    {profileConfig.annualRate.toFixed(1)}% TNA USD
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-emerald-200/80">Rendimiento acumulado est.</span>
                  <span className="font-mono tabular-nums text-white font-medium">
                    +USD {projectedGain.toLocaleString('es-AR')}
                  </span>
                </div>
                <div className="pt-2.5 border-t border-emerald-800 flex items-baseline justify-between">
                  <span className="text-xs text-emerald-100">
                    Valor final proyectado
                  </span>
                  <span className="text-2xl font-bold font-mono tabular-nums text-white">
                    USD {projectedFinal.toLocaleString('es-AR')}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6">
              <a
                href={buildWhatsAppUrl(simulatorWhatsAppMsg)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-emerald-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg transition-colors"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                Enviar simulación por WhatsApp
              </a>
              <p className="mt-2.5 text-[11px] text-emerald-200/70 leading-normal">
                Valores ilustrativos basados en carteras modelo históricas. Sujeto a
                evaluación de perfil e idoneidad.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
