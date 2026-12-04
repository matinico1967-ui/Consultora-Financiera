import { useMemo, useState } from 'react';
import { MessageCircle, Trash2, X } from 'lucide-react';
import {
  CATALOG_ITEMS,
  WHATSAPP_DISPLAY,
  buildWhatsAppUrl,
} from '../data/catalogData';

interface WhatsAppOrderDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  selectedIds: string[];
  onRemoveItem: (id: string) => void;
  onClearAll: () => void;
}

export function WhatsAppOrderDrawer({
  isOpen,
  onClose,
  selectedIds,
  onRemoveItem,
  onClearAll,
}: WhatsAppOrderDrawerProps) {
  const [clientName, setClientName] = useState('');
  const [companyOrProfile, setCompanyOrProfile] = useState('');
  const [customNotes, setCustomNotes] = useState('');

  const selectedItems = useMemo(
    () => CATALOG_ITEMS.filter((item) => selectedIds.includes(item.id)),
    [selectedIds]
  );

  const composedMessage = useMemo(() => {
    const lines: string[] = ['Hola Allfinance, envío mi pedido desde el Catálogo Virtual:'];
    if (clientName.trim()) {
      lines.push(`• Nombre: ${clientName.trim()}`);
    }
    if (companyOrProfile.trim()) {
      lines.push(`• Empresa / Perfil: ${companyOrProfile.trim()}`);
    }
    if (selectedItems.length > 0) {
      lines.push('');
      lines.push('Servicios seleccionados:');
      selectedItems.forEach((item, idx) => {
        lines.push(`${idx + 1}. ${item.title} (${item.code}) — ${item.referenceFee}`);
      });
    } else {
      lines.push('');
      lines.push('• Consulta general sobre servicios financieros e inversiones.');
    }
    if (customNotes.trim()) {
      lines.push('');
      lines.push(`Comentarios: ${customNotes.trim()}`);
    }
    return lines.join('\n');
  }, [clientName, companyOrProfile, customNotes, selectedItems]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-order-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white h-full flex flex-col border-l border-slate-200 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2
              id="drawer-order-title"
              className="text-lg font-bold text-slate-900"
            >
              Pedido por WhatsApp
            </h2>
            <p className="text-xs text-slate-500 font-mono mt-0.5">
              Destino: {WHATSAPP_DISPLAY}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar panel de pedido"
            className="p-2 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Selected Items */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-mono font-semibold text-slate-500 tracking-wide">
                Servicios en tu pedido ({selectedItems.length})
              </h3>
              {selectedItems.length > 0 && (
                <button
                  type="button"
                  onClick={onClearAll}
                  className="text-xs text-slate-500 hover:text-rose-700 underline cursor-pointer"
                >
                  Vaciar lista
                </button>
              )}
            </div>

            {selectedItems.length === 0 ? (
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-600 leading-relaxed">
                Todavía no sumaste servicios específicos del catálogo. Podés enviar
                una consulta directa completando tus datos debajo o sumar ítems
                con el botón "+ Sumar".
              </div>
            ) : (
              <ul className="space-y-2.5">
                {selectedItems.map((item) => (
                  <li
                    key={item.id}
                    className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg flex items-start justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        {item.title}
                      </p>
                      <p className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                        {item.code} · {item.referenceFee}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.id)}
                      aria-label={`Quitar ${item.title}`}
                      className="p-1.5 text-slate-400 hover:text-rose-700 rounded cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Client Info Fields */}
          <div className="space-y-4">
            <div>
              <label
                htmlFor="order-client-name"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Tu nombre y apellido
              </label>
              <input
                id="order-client-name"
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Ej: Martín Gómez"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
            </div>

            <div>
              <label
                htmlFor="order-company"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Empresa o tipo de inversor (opcional)
              </label>
              <input
                id="order-company"
                type="text"
                value={companyOrProfile}
                onChange={(e) => setCompanyOrProfile(e.target.value)}
                placeholder="Ej: PyME Importadora / Inversor Particular"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
            </div>

            <div>
              <label
                htmlFor="order-notes"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Monto estimado o detalle de consulta
              </label>
              <textarea
                id="order-notes"
                rows={3}
                value={customNotes}
                onChange={(e) => setCustomNotes(e.target.value)}
                placeholder="Contanos brevemente qué operación, inversión o auditoría necesitás..."
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
            </div>
          </div>

          {/* Live Preview */}
          <div>
            <p className="text-xs font-mono font-semibold text-slate-500 mb-2">
              Vista previa del mensaje
            </p>
            <pre className="p-3.5 bg-slate-900 text-slate-200 text-xs rounded-lg whitespace-pre-wrap font-sans leading-relaxed">
              {composedMessage}
            </pre>
          </div>
        </div>

        {/* Footer CTA */}
        <div className="p-6 border-t border-slate-200 bg-slate-50">
          <a
            href={buildWhatsAppUrl(composedMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors"
          >
            <MessageCircle className="w-4 h-4 shrink-0" />
            Enviar pedido a WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
