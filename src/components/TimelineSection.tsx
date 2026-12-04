import { useState } from 'react';
import { Check, Clock } from 'lucide-react';
import { TIMELINE_STAGES } from '../data/catalogData';

export function TimelineSection() {
  const [selectedStep, setSelectedStep] = useState(0);
  const current = TIMELINE_STAGES[selectedStep];

  return (
    <section
      id="proceso"
      className="py-16 md:py-24 bg-emerald-900 border-b border-emerald-800"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-mono font-medium text-emerald-300 tracking-wide mb-2">
            04. Línea de Tiempo Operativa
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white [text-wrap:balance]">
            Del diagnóstico inicial a la ejecución transparente
          </h2>
          <p className="mt-3 text-base text-emerald-100/90 leading-relaxed">
            Seleccioná cada etapa de nuestra línea de tiempo para ver plazos,
            controles de cumplimiento y entregables concretos.
          </p>
        </div>

        {/* Horizontal Interactive Timeline Selector */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 mb-8">
          {TIMELINE_STAGES.map((stage, idx) => {
            const active = idx === selectedStep;
            return (
              <button
                key={stage.step}
                type="button"
                onClick={() => setSelectedStep(idx)}
                className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                  active
                    ? 'bg-white text-slate-900 border-white shadow-sm'
                    : 'bg-emerald-950/75 text-emerald-50 border-emerald-800 hover:bg-emerald-950'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-mono tabular-nums mb-2">
                  <span className={active ? 'text-emerald-800 font-semibold' : 'text-emerald-300'}>
                    Etapa {stage.step}
                  </span>
                  <span className={active ? 'text-slate-500' : 'text-emerald-200/75'}>
                    {stage.duration}
                  </span>
                </div>
                <p className="text-sm font-bold leading-snug">{stage.title}</p>
              </button>
            );
          })}
        </div>

        {/* Expanded Timeline Stage Panel */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6">
            <div className="flex items-center gap-3 text-xs font-mono text-slate-500 mb-2">
              <span className="text-emerald-700 font-semibold">
                Paso {current.step} de 05
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {current.duration}
              </span>
            </div>
            <h3 className="text-2xl font-bold text-slate-900">{current.title}</h3>
            <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
              {current.summary}
            </p>
          </div>

          <div className="lg:col-span-6 lg:border-l lg:border-slate-100 lg:pl-8">
            <h4 className="text-xs font-mono font-semibold text-slate-500 tracking-wide mb-3">
              Actividades y entregables de esta etapa
            </h4>
            <ul className="space-y-3">
              {current.details.map((detail) => (
                <li
                  key={detail}
                  className="flex items-start gap-3 text-sm text-slate-800"
                >
                  <Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <span>{detail}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
