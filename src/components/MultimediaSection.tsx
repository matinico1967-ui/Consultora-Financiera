import { useEffect, useRef, useState } from 'react';
import {
  Maximize2,
  Music,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { GALLERY_PHOTOS, VIDEO_CHAPTERS } from '../data/catalogData';
import { FinancialMusicEngine } from '../utils/financialAudio';

export function MultimediaSection() {
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0); // 0..1
  const [muted, setMuted] = useState(false);
  const [lightboxPhoto, setLightboxPhoto] = useState<(typeof GALLERY_PHOTOS)[0] | null>(
    null
  );

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioRef = useRef<FinancialMusicEngine | null>(null);
  const chapter = VIDEO_CHAPTERS[activeChapterIdx];

  // Initialize & clean up FinancialMusicEngine
  useEffect(() => {
    audioRef.current = new FinancialMusicEngine();
    return () => {
      audioRef.current?.destroy();
      audioRef.current = null;
    };
  }, []);

  // Sync mute state
  useEffect(() => {
    audioRef.current?.setMuted(muted);
  }, [muted]);

  // Sync play/pause and chapter with audio engine
  useEffect(() => {
    if (isPlaying) {
      audioRef.current?.start(activeChapterIdx);
    } else {
      audioRef.current?.stop();
    }
  }, [isPlaying, activeChapterIdx]);

  // Animate playback timer
  useEffect(() => {
    if (!isPlaying) return;
    const intervalMs = 50;
    const step = intervalMs / (chapter.durationSec * 1000);
    const id = window.setInterval(() => {
      setProgress((prev) => {
        if (prev + step >= 1) {
          setIsPlaying(false);
          return 1;
        }
        return prev + step;
      });
    }, intervalMs);

    return () => window.clearInterval(id);
  }, [isPlaying, chapter.durationSec]);

  // Draw crisp financial motion briefing frame onto Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;

    // Deep emerald-obsidian backdrop inside video canvas
    ctx.fillStyle = '#022C22';
    ctx.fillRect(0, 0, w, h);

    // Subtle grid
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.14)';
    ctx.lineWidth = 1;
    for (let x = 40; x < w; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 24);
      ctx.lineTo(x, h - 24);
      ctx.stroke();
    }
    for (let y = 36; y < h; y += 56) {
      ctx.beginPath();
      ctx.moveTo(24, y);
      ctx.lineTo(w - 24, y);
      ctx.stroke();
    }

    // Animated bars & financial curve synchronized with progress
    const t = Math.max(0.08, progress);
    const barsCount = 12;
    const baseY = h - 76;
    const barGap = 24;
    const barW = 18;
    const startX = w - barsCount * (barW + barGap) - 32;

    for (let i = 0; i < barsCount; i++) {
      const reveal = Math.min(1, Math.max(0, t * 1.4 - i * 0.06));
      const targetHeight = 36 + ((i * 19 + activeChapterIdx * 23) % 110) + i * 7;
      const barH = targetHeight * reveal;
      const x = startX + i * (barW + barGap);
      ctx.fillStyle = i >= barsCount - 3 ? '#34D399' : 'rgba(167, 243, 208, 0.3)';
      ctx.fillRect(x, baseY - barH, barW, barH);
    }

    // Trend curve overlay
    ctx.beginPath();
    ctx.strokeStyle = '#6EE7B7';
    ctx.lineWidth = 3;
    const pts = 18;
    for (let i = 0; i <= pts; i++) {
      const frac = i / pts;
      if (frac > t + 0.05) break;
      const px = 48 + frac * (w - 96);
      const wave = Math.sin(frac * 6 + activeChapterIdx) * 16;
      const py = h - 90 - frac * 135 + wave;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Header label inside briefing frame
    ctx.fillStyle = '#A7F3D0';
    ctx.font = '500 13px "IBM Plex Mono", monospace';
    ctx.fillText(`ALLFINANCE BRIEFING · ${chapter.category.toUpperCase()}`, 40, 48);

    // Subtle audio waveform bars in top-right when playing and unmuted
    if (isPlaying && !muted) {
      for (let b = 0; b < 5; b++) {
        const eqH = 6 + Math.abs(Math.sin(progress * 45 + b * 1.3)) * 14;
        ctx.fillStyle = '#34D399';
        ctx.fillRect(w - 76 + b * 7, 50 - eqH, 4, eqH);
      }
    }

    // Main title inside frame
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(chapter.title, 40, 86);

    // Dynamic bullet caption synced to progress
    const keyIdx = Math.min(
      chapter.keyPoints.length - 1,
      Math.floor(progress * chapter.keyPoints.length)
    );
    ctx.fillStyle = 'rgba(2, 44, 34, 0.9)';
    ctx.fillRect(36, h - 54, w - 72, 34);
    ctx.fillStyle = '#ECFDF5';
    ctx.font = '500 14px "DM Sans", sans-serif';
    ctx.fillText(`Punto clave: ${chapter.keyPoints[keyIdx]}`, 48, h - 32);
  }, [progress, activeChapterIdx, chapter, isPlaying, muted]);

  const handleTogglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
    } else {
      if (progress >= 1) setProgress(0);
      setIsPlaying(true);
    }
  };

  const handleSelectChapter = (idx: number) => {
    setActiveChapterIdx(idx);
    setProgress(0);
    audioRef.current?.setChapter(idx);
    setIsPlaying(true);
  };

  const formatTime = (sec: number) => {
    const s = Math.round(sec);
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  return (
    <section
      id="multimedia"
      className="py-16 md:py-24 bg-emerald-950/60 border-b border-emerald-800"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-mono font-medium text-emerald-300 tracking-wide mb-2">
            03. Multimedia · Videos con Música Financiera e Imágenes
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white [text-wrap:balance]">
            Cápsulas audiovisuales y galería institucional
          </h2>
          <p className="mt-3 text-base text-emerald-100/90 leading-relaxed">
            Reproducí nuestras presentaciones ejecutivas con música ambiental
            financiera sincronizada por capítulo o explorá nuestras instalaciones.
          </p>
        </div>

        {/* Interactive Video Briefing Player */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-12">
          <div className="lg:col-span-8 bg-emerald-950 rounded-xl overflow-hidden border border-emerald-800 flex flex-col">
            <div className="relative aspect-[16/9] bg-emerald-950">
              <canvas
                ref={canvasRef}
                width={800}
                height={450}
                className="w-full h-full object-cover"
              />

              {/* Center Play overlay when paused */}
              {!isPlaying && (
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  aria-label="Reproducir presentación financiera con música"
                  className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-emerald-950/40 hover:bg-emerald-950/25 transition-colors cursor-pointer"
                >
                  <span className="w-16 h-16 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center shadow-lg transition-transform hover:scale-105">
                    <Play className="w-7 h-7 ml-0.5" />
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs font-mono text-emerald-100 bg-emerald-950/85 px-3 py-1.5 rounded-md border border-emerald-800">
                    <Music className="w-3.5 h-3.5 text-emerald-400" />
                    Reproducir con música financiera
                  </span>
                </button>
              )}
            </div>

            {/* Video Controls Bar */}
            <div className="px-4 py-3 bg-emerald-950 border-t border-emerald-800 flex items-center gap-3 text-emerald-100">
              <button
                type="button"
                onClick={handleTogglePlay}
                aria-label={isPlaying ? 'Pausar video' : 'Reproducir video'}
                className="p-1.5 rounded-md hover:bg-emerald-900 text-white cursor-pointer"
              >
                {isPlaying ? (
                  <Pause className="w-4 h-4" />
                ) : (
                  <Play className="w-4 h-4" />
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setProgress(0);
                  setIsPlaying(true);
                }}
                aria-label="Reiniciar video"
                className="p-1.5 rounded-md hover:bg-emerald-900 text-emerald-200 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>

              {/* Scrubber */}
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(progress * 100)}
                onChange={(e) => setProgress(Number(e.target.value) / 100)}
                aria-label="Progreso del video"
                className="flex-1 accent-emerald-400 cursor-pointer"
              />

              <span className="text-xs font-mono tabular-nums text-emerald-200 whitespace-nowrap">
                {formatTime(progress * chapter.durationSec)} /{' '}
                {formatTime(chapter.durationSec)}
              </span>

              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                aria-label={muted ? 'Activar música financiera' : 'Silenciar música'}
                title={muted ? 'Activar música financiera' : 'Silenciar música'}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md hover:bg-emerald-900 text-emerald-100 text-xs font-mono cursor-pointer whitespace-nowrap"
              >
                {muted ? (
                  <>
                    <VolumeX className="w-4 h-4 text-emerald-300" />
                    <span className="hidden sm:inline">Silencio</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-4 h-4 text-emerald-400" />
                    <span className="hidden sm:inline">Música</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Video Chapter Playlist */}
          <div className="lg:col-span-4 flex flex-col gap-3">
            <h3 className="text-sm font-bold text-white">
              Capítulos disponibles ({VIDEO_CHAPTERS.length})
            </h3>
            {VIDEO_CHAPTERS.map((chap, idx) => {
              const active = idx === activeChapterIdx;
              return (
                <button
                  key={chap.id}
                  type="button"
                  onClick={() => handleSelectChapter(idx)}
                  className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                    active
                      ? 'bg-white text-slate-900 border-white shadow-sm'
                      : 'bg-emerald-900/70 text-emerald-50 border-emerald-800 hover:bg-emerald-900'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span
                      className={
                        active
                          ? 'text-emerald-800 font-semibold'
                          : 'text-emerald-300 font-medium'
                      }
                    >
                      {chap.category}
                    </span>
                    <span className="font-mono tabular-nums opacity-75">
                      {chap.durationLabel}
                    </span>
                  </div>
                  <p className="text-sm font-bold leading-snug">{chap.title}</p>
                  <p
                    className={`mt-1.5 text-xs leading-relaxed ${
                      active ? 'text-slate-600' : 'text-emerald-100/80'
                    }`}
                  >
                    {chap.summary}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Curated Image Gallery Strip */}
        <div>
          <h3 className="text-base font-bold text-white mb-4">
            Galería visual · Sede y Operaciones
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {GALLERY_PHOTOS.map((photo) => (
              <button
                key={photo.title}
                type="button"
                onClick={() => setLightboxPhoto(photo)}
                className="group text-left bg-white border border-emerald-800/40 rounded-xl overflow-hidden hover:border-emerald-300 transition-colors cursor-pointer"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-slate-900">
                  <img
                    src={photo.src}
                    alt={photo.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <span className="absolute top-2.5 right-2.5 p-1.5 rounded-lg bg-slate-950/65 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                    <Maximize2 className="w-3.5 h-3.5" />
                  </span>
                </div>
                <div className="p-3.5">
                  <p className="text-sm font-semibold text-slate-900">
                    {photo.title}
                  </p>
                  <p className="text-xs text-slate-600 mt-0.5">{photo.caption}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Photo Lightbox */}
      {lightboxPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxPhoto(null)}
        >
          <div
            className="max-w-3xl w-full bg-white rounded-xl overflow-hidden border border-slate-200 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/10] bg-slate-900">
              <img
                src={lightboxPhoto.src}
                alt={lightboxPhoto.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setLightboxPhoto(null)}
                aria-label="Cerrar imagen"
                className="absolute top-3 right-3 p-2 rounded-lg bg-slate-950/75 text-white hover:bg-slate-950 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 sm:p-5 flex items-center justify-between gap-4">
              <div>
                <p className="text-base font-bold text-slate-900">
                  {lightboxPhoto.title}
                </p>
                <p className="text-sm text-slate-600">{lightboxPhoto.caption}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
