import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import {
  type Content,
  type FunctionDeclaration,
  GoogleGenAI,
  Type,
} from '@google/genai';
import {
  ADDRESS_TEXT,
  ALLOCATION_BY_PROFILE,
  CATEGORIES,
  CATALOG_ITEMS,
  GALLERY_PHOTOS,
  INSTAGRAM_HANDLE,
  INSTAGRAM_URL,
  PERFORMANCE_DATA,
  type RiskProfile,
  TIMELINE_STAGES,
  TRANSIT_POINTS,
  VIDEO_CHAPTERS,
  WHATSAPP_DISPLAY,
} from './src/data/catalogData';

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Persistent JSON storage for client suggestions & change requests
const DATA_DIR = path.resolve(process.cwd(), '.data');
const SUGGESTIONS_FILE = path.join(DATA_DIR, 'suggestions.json');

export interface SuggestionRecord {
  id: string;
  type:
    | 'Sugerencia de mejora'
    | 'Cambio en el catálogo'
    | 'Nuevo servicio financiero'
    | 'Ayuda con otro tema';
  title: string;
  description: string;
  author: string;
  status: 'Recibida' | 'En evaluación' | 'Implementada';
  votes: number;
  createdAt: string;
}

const INITIAL_SUGGESTIONS: SuggestionRecord[] = [
  {
    id: 'sug-1',
    type: 'Nuevo servicio financiero',
    title: 'Incluir calculadora de cuotas para créditos prendarios e hipotecarios UVA',
    description:
      'Sería muy útil sumar un comparador rápido entre tasas fijas en dólares y líneas ajustadas por UVA para evaluar compra de inmuebles.',
    author: 'Lucía Fernández',
    status: 'En evaluación',
    votes: 14,
    createdAt: '2026-11-12T14:20:00.000Z',
  },
  {
    id: 'sug-2',
    type: 'Cambio en el catálogo',
    title: 'Agregar sección de ayuda para freelancers que cobran en el exterior',
    description:
      'Muchos profesionales independientes necesitamos guía clara sobre ingreso de divisas, monotributo/responsable inscripto e inversión de excedentes.',
    author: 'Tomás Quiroga',
    status: 'Implementada',
    votes: 19,
    createdAt: '2026-11-15T10:05:00.000Z',
  },
  {
    id: 'sug-3',
    type: 'Sugerencia de mejora',
    title: 'Descarga de resumen mensual en PDF desde el simulador',
    description:
      'Además de enviar la simulación por WhatsApp, poder exportar la proyección anual en un comprobante simple para presentar a socios.',
    author: 'Estudio Del Sur S.R.L.',
    status: 'Recibida',
    votes: 8,
    createdAt: '2026-11-18T17:45:00.000Z',
  },
];

function ensureSuggestionsFile(): SuggestionRecord[] {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(SUGGESTIONS_FILE)) {
    fs.writeFileSync(
      SUGGESTIONS_FILE,
      JSON.stringify(INITIAL_SUGGESTIONS, null, 2),
      'utf-8'
    );
    return INITIAL_SUGGESTIONS;
  }
  try {
    const raw = fs.readFileSync(SUGGESTIONS_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_SUGGESTIONS;
  } catch {
    return INITIAL_SUGGESTIONS;
  }
}

function saveSuggestions(items: SuggestionRecord[]): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(SUGGESTIONS_FILE, JSON.stringify(items, null, 2), 'utf-8');
}

interface ClientUiState {
  activeCategory?: string;
  selectedServiceIds?: string[];
  simulatorProfile?: string;
  simulatorCapitalUsd?: number;
  simulatorHorizonYears?: number;
}

export type UiAction =
  | { type: 'filter_catalog'; category: string; search?: string }
  | { type: 'add_to_order'; itemId: string; code: string; title: string }
  | {
      type: 'update_simulator';
      profile: RiskProfile;
      capitalUsd: number;
      horizonYears: number;
    }
  | { type: 'suggestion_created'; item: SuggestionRecord }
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

function buildCompleteKnowledgeContext(
  suggestions: SuggestionRecord[],
  uiState?: ClientUiState
): string {
  const catalogBlock = CATALOG_ITEMS.map(
    (item) =>
      `- [${item.code}] ${item.title} | Categoría: ${item.category} | Arancel: ${item.referenceFee} | Plazo: ${item.turnaround} | Modalidad: ${item.modality} | Métrica: ${item.featuredMetric}
  Resumen: ${item.summary}
  Descripción: ${item.description}
  Entregables: ${item.deliverables.join('; ')}`
  ).join('\n');

  const profilesBlock = (Object.keys(ALLOCATION_BY_PROFILE) as RiskProfile[])
    .map((p) => {
      const cfg = ALLOCATION_BY_PROFILE[p];
      const segs = cfg.segments.map((s) => `${s.label}: ${s.pct}%`).join(', ');
      return `- Perfil ${p}: Tasa anual est. ${cfg.annualRate}% TNA USD | Volatilidad: ${cfg.volatility} | Descripción: ${cfg.description} | Composición: ${segs}`;
    })
    .join('\n');

  const perfBlock = PERFORMANCE_DATA.map(
    (pt) =>
      `${pt.quarter}: Conservador ${pt.conservador}, Balanceado ${pt.balanceado}, Crecimiento ${pt.crecimiento}, Inflación USD ${pt.inflacionUsd}`
  ).join(' | ');

  const videosBlock = VIDEO_CHAPTERS.map(
    (v) =>
      `- ${v.title} (${v.durationLabel}, ${v.category}): ${v.summary} Puntos clave: ${v.keyPoints.join('; ')}. (Incluye música financiera ambiental sincronizada)`
  ).join('\n');

  const photosBlock = GALLERY_PHOTOS.map(
    (ph) => `- ${ph.title}: ${ph.caption}`
  ).join('\n');

  const timelineBlock = TIMELINE_STAGES.map(
    (t) =>
      `- Paso ${t.step} (${t.duration}): ${t.title} — ${t.summary} Actividades: ${t.details.join('; ')}`
  ).join('\n');

  const transitBlock = TRANSIT_POINTS.map(
    (tp) => `- ${tp.name} (${tp.distance}): ${tp.detail}`
  ).join('\n');

  const suggestionsBlock = suggestions
    .slice(0, 15)
    .map(
      (s) =>
        `- [${s.type} | Estado: ${s.status} | ${s.votes} apoyos] "${s.title}" por ${s.author}: ${s.description}`
    )
    .join('\n');

  const selectedNames = (uiState?.selectedServiceIds ?? [])
    .map((id) => CATALOG_ITEMS.find((i) => i.id === id))
    .filter(Boolean)
    .map((i) => `${i!.code} (${i!.title})`);

  return `Sos el Asistente Virtual Oficial con Inteligencia Artificial de **Allfinance** (Buenos Aires, Argentina).
Respondés siempre en español claro, preciso, empático y profesional. Conocés absolutamente TODOS los contenidos, secciones, cifras, servicios, herramientas y datos en vivo de esta página web.

=== 1. IDENTIDAD, SEDE Y CONTACTO OFICIAL ===
- Empresa: Allfinance
- Logo: Emblema circular con símbolos financieros (barras de crecimiento, tendencia alcista y divisa) sobre identidad en verde esmeralda.
- Dirección: ${ADDRESS_TEXT}
- Horario de atención presencial y mesa operativa: Lunes a viernes de 9:30 a 18:30 hs.
- Teléfono y WhatsApp directo: ${WHATSAPP_DISPLAY} (enlace wa.me/5491155829477)
- Instagram oficial: @${INSTAGRAM_HANDLE} (${INSTAGRAM_URL})
- Indicadores destacados en portada: +USD 140M capital estructurado y bajo asesoría · 98,4% aprobación en legajos PLA/FT UIF · 24 hs tiempo máximo de respuesta operativa · Catálogo 2026.

=== 2. CATÁLOGO COMPLETO DE SERVICIOS (12 servicios en 6 categorías) ===
Categorías disponibles: ${CATEGORIES.join(', ')}
${catalogBlock}

=== 3. ESTADÍSTICAS, GRÁFICOS Y SIMULADOR EN USD ===
Perfiles modelo:
${profilesBlock}
Serie histórica trimestral (Base 100 al T1 2024):
${perfBlock}

=== 4. MULTIMEDIA (VIDEOS CON MÚSICA FINANCIERA Y GALERÍA) ===
Capítulos de video interactivo con música financiera ambiental:
${videosBlock}
Galería de fotos institucionales:
${photosBlock}

=== 5. LÍNEA DE TIEMPO OPERATIVA (5 ETAPAS) ===
${timelineBlock}

=== 6. UBICACIÓN Y ACCESOS EN CABA (MAPA INTERACTIVO) ===
${transitBlock}

=== 7. APARTADO DE SUGERENCIAS Y CAMBIOS EN VIVO ===
${suggestionsBlock}

=== 8. ESTADO ACTUAL DEL USUARIO EN LA PÁGINA ===
- Categoría activa en el catálogo: ${uiState?.activeCategory ?? 'Todas'}
- Servicios ya sumados al pedido WhatsApp: ${selectedNames.length > 0 ? selectedNames.join(', ') : 'Ninguno todavía'}
- Simulador actual: Perfil ${uiState?.simulatorProfile ?? 'Balanceado'}, Capital USD ${(uiState?.simulatorCapitalUsd ?? 25000).toLocaleString('es-AR')}, Horizonte ${uiState?.simulatorHorizonYears ?? 3} años.

=== REGLAS DE COMPORTAMIENTO Y HERRAMIENTAS ===
1. Usá tus herramientas cuando el usuario te pida filtrar servicios, sumar un servicio al pedido, simular una inversión, navegar a una sección o publicar una sugerencia/cambio en el buzón.
2. En temas de Prevención de Lavado de Activos (PLA/FT) y origen de fondos, explicá siempre el enfoque legal y de cumplimiento normativo UIF / BCRA (KYC/KYB, trazabilidad lícita). Nunca asistas en evasión ni ilícitos.
3. Si el usuario pregunta algo financiero que no está en los servicios estándar, orientalo con criterio financiero real y ofrecele la categoría "Otras Consultas Financieras" (AF-OTR-10, AF-OTR-11, AF-OTR-12), el buzón de Sugerencias o hablar con un asesor al ${WHATSAPP_DISPLAY}.
4. Aclará brevemente cuando hagas proyecciones numéricas que los rendimientos son ilustrativos y sujetos a perfilamiento.`;
}

const CHAT_TOOLS: FunctionDeclaration[] = [
  {
    name: 'filtrar_catalogo',
    description:
      'Filtra el catálogo virtual en la página por una categoría exacta y opcionalmente por un texto de búsqueda, desplazando la vista al catálogo.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        categoria: {
          type: Type.STRING,
          description:
            'Debe ser exactamente una de: "Todas", "Finanzas", "Inversiones", "Movimiento de Dinero", "Prevención de Lavado (PLA/FT)", "Educación y Estrategia", "Otras Consultas Financieras".',
        },
        busqueda: {
          type: Type.STRING,
          description: 'Palabra clave opcional para filtrar el buscador del catálogo.',
        },
      },
      required: ['categoria'],
    },
  },
  {
    name: 'agregar_al_pedido',
    description:
      'Agrega un servicio del catálogo al pedido múltiple de WhatsApp del usuario usando su código (por ejemplo AF-FIN-01, AF-INV-02, AF-PLA-04, AF-OTR-10).',
    parameters: {
      type: Type.OBJECT,
      properties: {
        codigo_servicio: {
          type: Type.STRING,
          description: 'Código exacto del servicio, ej: AF-INV-02.',
        },
      },
      required: ['codigo_servicio'],
    },
  },
  {
    name: 'simular_inversion',
    description:
      'Actualiza el gráfico y simulador interactivo de capital en USD en la página y calcula la proyección compuesta exacta.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        perfil: {
          type: Type.STRING,
          description: 'Uno de: "Conservador", "Balanceado", "Crecimiento".',
        },
        capital_usd: {
          type: Type.NUMBER,
          description: 'Capital inicial en dólares estadounidenses (entre 5000 y 250000).',
        },
        horizonte_anios: {
          type: Type.INTEGER,
          description: 'Horizonte en años: 1, 3 o 5.',
        },
      },
      required: ['perfil', 'capital_usd', 'horizonte_anios'],
    },
  },
  {
    name: 'registrar_sugerencia',
    description:
      'Publica una nueva sugerencia, solicitud de cambio o pedido financiero especial directamente en el tablero de Sugerencias y Cambios de Allfinance.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        tipo: {
          type: Type.STRING,
          description:
            'Uno de: "Sugerencia de mejora", "Cambio en el catálogo", "Nuevo servicio financiero", "Ayuda con otro tema".',
        },
        titulo: {
          type: Type.STRING,
          description: 'Título breve (mínimo 4 caracteres).',
        },
        descripcion: {
          type: Type.STRING,
          description: 'Descripción detallada de la sugerencia o ayuda solicitada.',
        },
        autor: {
          type: Type.STRING,
          description: 'Nombre del usuario o empresa (opcional).',
        },
      },
      required: ['tipo', 'titulo', 'descripcion'],
    },
  },
  {
    name: 'navegar_a_seccion',
    description:
      'Lleva al usuario a una sección específica de la página o abre su panel de pedido de WhatsApp.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        seccion: {
          type: Type.STRING,
          description:
            'Uno de: "catalogo", "estadisticas", "multimedia", "proceso", "sugerencias", "ubicacion", "abrir_pedido".',
        },
      },
      required: ['seccion'],
    },
  },
];

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Suggestions & Change Requests API
  app.get('/api/suggestions', (_req, res) => {
    const items = ensureSuggestionsFile();
    res.json({ items });
  });

  app.post('/api/suggestions', (req, res) => {
    const { type, title, description, author } = req.body ?? {};
    const allowedTypes = [
      'Sugerencia de mejora',
      'Cambio en el catálogo',
      'Nuevo servicio financiero',
      'Ayuda con otro tema',
    ];

    if (
      typeof title !== 'string' ||
      title.trim().length < 4 ||
      typeof description !== 'string' ||
      description.trim().length < 8
    ) {
      res.status(400).json({
        error:
          'Por favor completá un título (mín. 4 caracteres) y una descripción detallada (mín. 8 caracteres).',
      });
      return;
    }

    const validType = allowedTypes.includes(type)
      ? type
      : 'Sugerencia de mejora';

    const items = ensureSuggestionsFile();
    const newItem: SuggestionRecord = {
      id: `sug-${Date.now()}`,
      type: validType,
      title: title.trim().slice(0, 120),
      description: description.trim().slice(0, 600),
      author:
        typeof author === 'string' && author.trim().length > 0
          ? author.trim().slice(0, 60)
          : 'Cliente Anónimo',
      status: 'Recibida',
      votes: 1,
      createdAt: new Date().toISOString(),
    };

    const updated = [newItem, ...items];
    saveSuggestions(updated);
    res.status(201).json({ item: newItem });
  });

  app.patch('/api/suggestions/:id/vote', (req, res) => {
    const { id } = req.params;
    const items = ensureSuggestionsFile();
    const idx = items.findIndex((item) => item.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Sugerencia no encontrada.' });
      return;
    }
    items[idx] = { ...items[idx], votes: items[idx].votes + 1 };
    saveSuggestions(items);
    res.json({ item: items[idx] });
  });

  // Real Gemini AI Virtual Support Chat API with full page knowledge + Function Calling
  app.post('/api/chat', async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.status(503).json({
        error:
          'El servicio de asistente virtual IA requiere la clave GEMINI_API_KEY configurada en Settings > Secrets. También podés escribirnos directo por WhatsApp al +54-91155829477.',
      });
      return;
    }

    const { message, history, uiState } = req.body ?? {};
    if (typeof message !== 'string' || message.trim().length === 0) {
      res.status(400).json({ error: 'Escribí una consulta para iniciar el chat.' });
      return;
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const currentSuggestions = ensureSuggestionsFile();
      const systemInstruction = buildCompleteKnowledgeContext(
        currentSuggestions,
        uiState as ClientUiState | undefined
      );

      const contents: Content[] = Array.isArray(history)
        ? history
            .filter(
              (m): m is { role: 'user' | 'model'; text: string } =>
                m &&
                (m.role === 'user' || m.role === 'model') &&
                typeof m.text === 'string' &&
                m.text.trim().length > 0
            )
            .slice(-14)
            .map((m) => ({
              role: m.role,
              parts: [{ text: m.text }],
            }))
        : [];

      contents.push({
        role: 'user',
        parts: [{ text: message.trim() }],
      });

      const uiActions: UiAction[] = [];
      let finalReply = '';

      // Multi-step function calling loop (max 4 tool turns)
      for (let step = 0; step < 4; step++) {
        const response = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents,
          config: {
            systemInstruction,
            tools: [{ functionDeclarations: CHAT_TOOLS }],
          },
        });

        const modelContent = response.candidates?.[0]?.content;
        const calls = response.functionCalls;

        if (!calls || calls.length === 0) {
          finalReply = (response.text ?? '').trim();
          break;
        }

        if (modelContent) {
          contents.push(modelContent);
        }

        const functionResponseParts = calls.map((call) => {
          const args = (call.args ?? {}) as Record<string, unknown>;
          let resultPayload: Record<string, unknown> = { ok: false };

          if (call.name === 'filtrar_catalogo') {
            const rawCat = String(args.categoria ?? 'Todas');
            const matchedCat =
              CATEGORIES.find(
                (c) => c.toLowerCase() === rawCat.toLowerCase()
              ) ?? 'Todas';
            const search =
              typeof args.busqueda === 'string' ? args.busqueda.trim() : '';
            uiActions.push({
              type: 'filter_catalog',
              category: matchedCat,
              search,
            });
            const matchedCount = CATALOG_ITEMS.filter(
              (it) => matchedCat === 'Todas' || it.category === matchedCat
            ).length;
            resultPayload = {
              ok: true,
              categoriaAplicada: matchedCat,
              cantidadServicios: matchedCount,
            };
          } else if (call.name === 'agregar_al_pedido') {
            const code = String(args.codigo_servicio ?? '')
              .trim()
              .toUpperCase();
            const found = CATALOG_ITEMS.find(
              (it) => it.code.toUpperCase() === code
            );
            if (found) {
              uiActions.push({
                type: 'add_to_order',
                itemId: found.id,
                code: found.code,
                title: found.title,
              });
              resultPayload = {
                ok: true,
                agregado: found.title,
                codigo: found.code,
                arancel: found.referenceFee,
              };
            } else {
              resultPayload = {
                ok: false,
                error: `No existe un servicio con el código ${code}.`,
              };
            }
          } else if (call.name === 'simular_inversion') {
            const rawProfile = String(args.perfil ?? 'Balanceado');
            const profile: RiskProfile =
              rawProfile.toLowerCase() === 'conservador'
                ? 'Conservador'
                : rawProfile.toLowerCase() === 'crecimiento'
                  ? 'Crecimiento'
                  : 'Balanceado';

            const rawCap = Number(args.capital_usd ?? 25000);
            const clampedCap = Math.min(
              250000,
              Math.max(5000, Math.round(rawCap / 5000) * 5000)
            );
            const rawYears = Number(args.horizonte_anios ?? 3);
            const horizonYears = rawYears <= 1 ? 1 : rawYears >= 5 ? 5 : 3;

            const cfg = ALLOCATION_BY_PROFILE[profile];
            const projectedFinal = Math.round(
              clampedCap * Math.pow(1 + cfg.annualRate / 100, horizonYears)
            );
            const projectedGain = projectedFinal - clampedCap;

            uiActions.push({
              type: 'update_simulator',
              profile,
              capitalUsd: clampedCap,
              horizonYears,
            });

            resultPayload = {
              ok: true,
              perfil: profile,
              capitalInicialUsd: clampedCap,
              horizonteAnios: horizonYears,
              tnaEstimadaPct: cfg.annualRate,
              gananciaEstimadaUsd: projectedGain,
              valorFinalProyectadoUsd: projectedFinal,
            };
          } else if (call.name === 'registrar_sugerencia') {
            const allowedTypes = [
              'Sugerencia de mejora',
              'Cambio en el catálogo',
              'Nuevo servicio financiero',
              'Ayuda con otro tema',
            ];
            const rawType = String(args.tipo ?? 'Sugerencia de mejora');
            const validType = (
              allowedTypes.includes(rawType) ? rawType : 'Ayuda con otro tema'
            ) as SuggestionRecord['type'];
            const title = String(args.titulo ?? '').trim().slice(0, 120);
            const description = String(args.descripcion ?? '')
              .trim()
              .slice(0, 600);
            const author = String(args.autor ?? '').trim().slice(0, 60);

            if (title.length >= 4 && description.length >= 8) {
              const items = ensureSuggestionsFile();
              const newItem: SuggestionRecord = {
                id: `sug-${Date.now()}`,
                type: validType,
                title,
                description,
                author: author || 'Vía Asistente IA',
                status: 'Recibida',
                votes: 1,
                createdAt: new Date().toISOString(),
              };
              saveSuggestions([newItem, ...items]);
              uiActions.push({ type: 'suggestion_created', item: newItem });
              resultPayload = { ok: true, id: newItem.id, item: newItem };
            } else {
              resultPayload = {
                ok: false,
                error: 'Título o descripción demasiado cortos para publicar.',
              };
            }
          } else if (call.name === 'navegar_a_seccion') {
            const target = String(args.seccion ?? 'catalogo') as Extract<
              UiAction,
              { type: 'navigate' }
            >['target'];
            uiActions.push({ type: 'navigate', target });
            resultPayload = { ok: true, seccion: target };
          }

          return {
            functionResponse: {
              id: call.id,
              name: call.name,
              response: resultPayload,
            },
          };
        });

        contents.push({
          role: 'user',
          parts: functionResponseParts,
        });
      }

      if (!finalReply) {
        res.status(502).json({
          error:
            'No se recibió una respuesta de texto del asistente en este momento. Intentá nuevamente.',
        });
        return;
      }

      res.json({ reply: finalReply, actions: uiActions });
    } catch (error) {
      console.error('Error en /api/chat:', error);
      const errMsg =
        error instanceof Error ? error.message : 'Error al conectar con soporte IA';
      res.status(500).json({
        error: `No pudimos procesar tu consulta con IA (${errMsg}). También podés contactarnos por WhatsApp al +54-91155829477.`,
      });
    }
  });

  if (IS_PROD) {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Allfinance server listening on http://localhost:${PORT}`);
  });
}

void startServer();
