"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { getPokemonDisplayName } from "@/data/pokemonNames";

type QuizGameProps = {
  imageNames: string[];
  /**
   * Durée en secondes nécessaire pour dévoiler totalement l'image.
   */
  revealDurationSeconds?: number;
  /**
   * Temps pendant lequel le nom reste affiché avant de passer automatiquement à l'image suivante.
   * Mettre `null` pour désactiver le passage automatique.
   */
  autoAdvanceDelaySeconds?: number | null;
};

type GameStatus = "idle" | "playing" | "revealed";

const DEFAULT_REVEAL_DURATION_SECONDS = 25;
const DEFAULT_AUTO_ADVANCE_DELAY_SECONDS = 6;
const MAX_PIXEL_BLOCK_SIZE = 90;
const MIN_PIXEL_BLOCK_SIZE = 1;
const DEFAULT_CANVAS_BASE_SIZE = 768;

export default function QuizGame({
  imageNames,
  revealDurationSeconds = DEFAULT_REVEAL_DURATION_SECONDS,
  autoAdvanceDelaySeconds = DEFAULT_AUTO_ADVANCE_DELAY_SECONDS,
}: QuizGameProps) {
  const [currentImageName, setCurrentImageName] = useState<string | null>(null);
  const [status, setStatus] = useState<GameStatus>("idle");
  const [progress, setProgress] = useState(0);
  const [isNameRevealed, setIsNameRevealed] = useState(false);
  const animationFrameRef = useRef<number | null>(null);
  const autoAdvanceTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const offscreenCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const imageElementRef = useRef<HTMLImageElement | null>(null);
  const upcomingImagesRef = useRef<string[]>([]);
  const lastImageRef = useRef<string | null>(null);

  const currentImage = currentImageName;
  const displayName = currentImage ? getPokemonDisplayName(currentImage) : "";
  const hasImages = imageNames.length > 0;

  const stopAnimation = useCallback(() => {
    if (animationFrameRef.current != null) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    if (autoAdvanceTimeoutRef.current) {
      clearTimeout(autoAdvanceTimeoutRef.current);
      autoAdvanceTimeoutRef.current = null;
    }
  }, []);

  const runReveal = useCallback(() => {
    stopAnimation();

    const durationMs = Math.max(1, revealDurationSeconds) * 1000;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      let ratio = Math.min(1, elapsed / durationMs);

      if (ratio > 0.88 && ratio < 1) {
        const slowSegment = (ratio - 0.88) / (1 - 0.88);
        const remapped = 0.88 + slowSegment ** 1.4 * (1 - 0.88);
        ratio = Math.min(remapped, 0.995);
      }

      setProgress(ratio);

      if (ratio < 1) {
        animationFrameRef.current = requestAnimationFrame(tick);
        return;
      }

      animationFrameRef.current = null;
      setProgress(1);
      // Ne pas révéler automatiquement le nom, on reste en "playing"
    };

    animationFrameRef.current = requestAnimationFrame(tick);
  }, [revealDurationSeconds, stopAnimation]);

  useEffect(() => {
    if (currentImage) {
      return;
    }

    stopAnimation();
    setProgress(0);
    setStatus("idle");
    setIsNameRevealed(false);
  }, [currentImage, stopAnimation]);

  useEffect(
    () => () => {
      stopAnimation();
    },
    [],
  );

  useEffect(() => {
    stopAnimation();
    upcomingImagesRef.current = [];
    lastImageRef.current = null;
    setCurrentImageName(null);
    setStatus("idle");
    setProgress(0);
    setIsNameRevealed(false);
  }, [imageNames.join("|"), stopAnimation]);

  const pixelBlockSize = useMemo(() => {
    if (progress >= 0.995) {
      return 1;
    }

    const eased = progress ** 0.65;
    const interpolated =
      MAX_PIXEL_BLOCK_SIZE -
      eased * (MAX_PIXEL_BLOCK_SIZE - MIN_PIXEL_BLOCK_SIZE);

    return Math.max(
      MIN_PIXEL_BLOCK_SIZE,
      Math.round(Math.max(1, interpolated / 3)) * 3,
    );
  }, [progress]);

  const countdownSecondsLeft = useMemo(
    () => Math.max(0, Math.ceil((1 - progress) * revealDurationSeconds)),
    [progress, revealDurationSeconds],
  );

  const drawNextImage = useCallback(() => {
    if (!hasImages) {
      return null;
    }

    if (upcomingImagesRef.current.length === 0) {
      // Utiliser l'ordre fixe (pas de mélange) pour l'événement
      const pool = [...imageNames];
      if (pool.length > 1 && lastImageRef.current) {
        const swapIndex = pool.findIndex(
          (name) => name !== lastImageRef.current,
        );
        if (swapIndex > 0) {
          [pool[0], pool[swapIndex]] = [pool[swapIndex], pool[0]];
        }
      }
      upcomingImagesRef.current = pool;
    }

    let nextImage = upcomingImagesRef.current.shift() ?? null;
    if (
      nextImage &&
      lastImageRef.current &&
      nextImage === lastImageRef.current &&
      upcomingImagesRef.current.length > 0
    ) {
      const alternative = upcomingImagesRef.current.shift() ?? null;
      if (alternative) {
        upcomingImagesRef.current.push(nextImage);
        nextImage = alternative;
      }
    }

    if (nextImage) {
      lastImageRef.current = nextImage;
    }
    return nextImage;
  }, [hasImages, imageNames]);

  const beginReveal = useCallback(() => {
    if (!hasImages) {
      return;
    }

    stopAnimation();

    const nextImage = drawNextImage();
    if (!nextImage) {
      setCurrentImageName(null);
      setProgress(0);
      setStatus("idle");
      return;
    }

    setCurrentImageName(nextImage);
    setProgress(0);
    setStatus("playing");
    setIsNameRevealed(false);
    runReveal();
  }, [drawNextImage, hasImages, runReveal, stopAnimation]);

  const handleStart = useCallback(() => {
    beginReveal();
  }, [beginReveal]);

  const goToNextImage = useCallback(() => {
    beginReveal();
  }, [beginReveal]);

  const revealName = useCallback(() => {
    setIsNameRevealed(true);
    setStatus("revealed");
  }, []);

  useEffect(() => {
    if (autoAdvanceTimeoutRef.current) {
      clearTimeout(autoAdvanceTimeoutRef.current);
      autoAdvanceTimeoutRef.current = null;
    }
  }, [status]);

  const ensureCanvasSize = useCallback(() => {
    if (typeof window === "undefined") {
      return;
    }
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) {
      return;
    }

    const dpr = window.devicePixelRatio ?? 1;
    const computedStyle = window.getComputedStyle(container);
    const paddingX =
      parseFloat(computedStyle.paddingLeft || "0") +
      parseFloat(computedStyle.paddingRight || "0");
    const paddingY =
      parseFloat(computedStyle.paddingTop || "0") +
      parseFloat(computedStyle.paddingBottom || "0");

    const width =
      container.clientWidth - paddingX || DEFAULT_CANVAS_BASE_SIZE;
    const height =
      container.clientHeight - paddingY || DEFAULT_CANVAS_BASE_SIZE;

    if (canvas.width !== Math.round(width * dpr)) {
      canvas.width = Math.round(width * dpr);
    }
    if (canvas.height !== Math.round(height * dpr)) {
      canvas.height = Math.round(height * dpr);
    }

    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
  }, []);

  const drawPixelatedImage = useCallback(() => {
    if (typeof window === "undefined") {
      return;
    }

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const container = containerRef.current;
    const image = imageElementRef.current;

    if (!canvas || !ctx || !container || !image) {
      return;
    }

    ensureCanvasSize();

    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;
    const canvasRatio = canvasWidth / canvasHeight;
    const imageRatio = image.naturalWidth / image.naturalHeight;

    let renderWidth = canvasWidth;
    let renderHeight = canvasHeight;

    if (imageRatio > canvasRatio) {
      renderWidth = canvasWidth;
      renderHeight = Math.round(renderWidth / imageRatio);
    } else {
      renderHeight = canvasHeight;
      renderWidth = Math.round(renderHeight * imageRatio);
    }

    const offsetX = Math.round((canvasWidth - renderWidth) / 2);
    const offsetY = Math.round((canvasHeight - renderHeight) / 2);

    const effectivePixelSize = Math.max(1, pixelBlockSize);
    const isFinalPhase = progress >= 0.995 || effectivePixelSize === 1;

    if (isFinalPhase) {
      ctx.clearRect(0, 0, canvasWidth, canvasHeight);
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(
        image,
        0,
        0,
        image.naturalWidth,
        image.naturalHeight,
        offsetX,
        offsetY,
        renderWidth,
        renderHeight,
      );
      return;
    }

    if (!offscreenCanvasRef.current) {
      offscreenCanvasRef.current = document.createElement("canvas");
    }

    const offscreen = offscreenCanvasRef.current;
    if (!offscreen) {
      return;
    }

    const offscreenWidth = Math.max(
      1,
      Math.round(renderWidth / effectivePixelSize),
    );
    const offscreenHeight = Math.max(
      1,
      Math.round(renderHeight / effectivePixelSize),
    );

    offscreen.width = offscreenWidth;
    offscreen.height = offscreenHeight;

    const offscreenCtx = offscreen.getContext("2d");
    if (!offscreenCtx) {
      return;
    }

    offscreenCtx.imageSmoothingEnabled = false;
    offscreenCtx.clearRect(0, 0, offscreenWidth, offscreenHeight);

    offscreenCtx.drawImage(
      image,
      0,
      0,
      image.naturalWidth,
      image.naturalHeight,
      0,
      0,
      offscreenWidth,
      offscreenHeight,
    );

    ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    ctx.imageSmoothingEnabled = false;

    ctx.drawImage(
      offscreen,
      0,
      0,
      offscreenWidth,
      offscreenHeight,
      offsetX,
      offsetY,
      renderWidth,
      renderHeight,
    );
  }, [ensureCanvasSize, pixelBlockSize, progress]);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }
    const canvas = document.createElement("canvas");
    offscreenCanvasRef.current = canvas;
    return () => {
      offscreenCanvasRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const handleResize = () => {
      ensureCanvasSize();
      drawPixelatedImage();
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, [ensureCanvasSize, drawPixelatedImage]);

  useEffect(() => {
    if (!currentImage || typeof window === "undefined") {
      imageElementRef.current = null;
      return undefined;
    }

    let isMounted = true;
    const img = new window.Image();
    img.decoding = "async";
    img.src = `/images/${currentImage}`;
    img.onload = () => {
      if (!isMounted) {
        return;
      }
      imageElementRef.current = img;
      drawPixelatedImage();
    };
    img.onerror = () => {
      if (!isMounted) {
        return;
      }
      imageElementRef.current = null;
    };

    return () => {
      isMounted = false;
      imageElementRef.current = null;
    };
  }, [currentImage, drawPixelatedImage]);

  useEffect(() => {
    drawPixelatedImage();
  }, [drawPixelatedImage]);

  if (!hasImages) {
    return (
      <section className="w-full max-w-xl rounded-2xl border border-white/10 bg-zinc-900/60 p-10 text-center shadow-[0_0_0_1px_rgba(255,255,255,0.05)] backdrop-blur-xl">
        <h2 className="text-2xl font-semibold text-zinc-50">
          Aucune image trouvée
        </h2>
        <p className="mt-3 text-sm text-zinc-400">
          Ajoute quelques fichiers (.png, .jpg, .jpeg, .gif, .webp, .avif) dans
          le dossier <code className="text-zinc-200">public/images</code>, puis rafraîchis la page.
        </p>
      </section>
    );
  }

  return (
    <section className="flex w-full max-w-3xl flex-col items-center gap-8">
      <div className="relative w-full max-w-xl overflow-hidden rounded-3xl border border-white/10 bg-zinc-950/60 p-4 shadow-[0_20px_40px_rgba(0,0,0,0.38)] backdrop-blur-xl md:p-5">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.12),_transparent_65%)]" />
        <div className="relative mx-auto aspect-square w-full max-w-lg overflow-hidden rounded-2xl border border-white/5 bg-zinc-900 p-3">
          <div
            ref={containerRef}
            className="relative h-full w-full overflow-hidden rounded-xl bg-zinc-900 p-1 transition-opacity duration-200"
            style={{ opacity: status === "idle" ? 0 : 1 }}
          >
            <canvas
              ref={canvasRef}
              className="h-full w-full"
              aria-hidden="true"
            />
          </div>
          {status === "idle" ? (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-2xl bg-zinc-800/80 text-center text-sm font-medium uppercase tracking-[0.35em] text-zinc-200">
              En attente
            </div>
          ) : null}
          {progress >= 0.995 && !isNameRevealed ? (
            <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
              <span className="rounded-full border border-white/15 bg-black/60 px-3 py-1 text-xs font-medium uppercase tracking-[0.35em] text-zinc-200">
                Image dévoilée
              </span>
            </div>
          ) : null}
          {isNameRevealed ? (
            <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
              <span className="rounded-full border border-white/15 bg-black/60 px-3 py-1 text-xs font-medium uppercase tracking-[0.35em] text-zinc-200">
                Terminé
              </span>
            </div>
          ) : null}
        </div>

        <div className="mt-6 flex flex-col items-center gap-6 md:flex-row md:justify-between">
          <div className="flex flex-col items-center gap-2 md:items-start">
            <span className="text-xs uppercase tracking-[0.35em] text-zinc-500">
              Dévoilement
            </span>
            <div className="flex items-baseline gap-2">
              <p className="text-3xl font-semibold tabular-nums text-zinc-50">
                {status === "idle"
                  ? "--"
                  : countdownSecondsLeft > 0
                    ? `${countdownSecondsLeft}s`
                    : "Terminé"}
              </p>
              <span className="text-sm text-zinc-400">
                {status === "idle"
                  ? "Prêt à lancer la manche"
                  : "avant la révélation complète"}
              </span>
            </div>
          </div>

          <div className="flex w-full flex-1 flex-col gap-3 md:items-end">
            <div className="h-2 w-full rounded-full bg-zinc-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#3395ff] via-[#58abff] to-[#86c3ff] transition-[width]"
                style={{ width: `${Math.round(progress * 100)}%` }}
              />
            </div>

            <div className="flex gap-3">
              {status === "idle" ? (
                <button
                  type="button"
                  onClick={handleStart}
              className="rounded-full bg-[#3395ff] px-6 py-2 text-sm font-semibold text-white shadow-[0_12px_28px_rgba(51,149,255,0.42)] transition hover:bg-[#2c86e6] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#a5d4ff] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
                  disabled={!hasImages}
                >
                  Commencer
                </button>
              ) : null}
              <button
                type="button"
                onClick={goToNextImage}
            className="rounded-full border border-[#3395ff]/60 bg-[#3395ff]/15 px-6 py-2 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(51,149,255,0.25)] transition hover:bg-[#3395ff]/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3395ff]/70 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                disabled={!hasImages}
              >
                Image suivante
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col items-center gap-4 text-center">
        <div className="rounded-full border border-white/5 bg-zinc-900/60 px-4 py-2 text-xs font-medium uppercase tracking-[0.35em] text-zinc-500">
          {isNameRevealed
            ? "Réponse"
            : status === "idle"
              ? "Préparez-vous"
              : progress >= 0.995
                ? "Prêt à révéler"
                : "Devinez"}
        </div>
        {progress >= 0.995 && !isNameRevealed ? (
          <button
            type="button"
            onClick={revealName}
            className="rounded-full bg-[#3395ff] px-6 py-2 text-sm font-semibold text-white shadow-[0_12px_28px_rgba(51,149,255,0.42)] transition hover:bg-[#2c86e6] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#a5d4ff] cursor-pointer"
          >
            Révéler
          </button>
        ) : (
          <p className="text-3xl font-semibold tracking-tight text-white md:text-4xl">
            {isNameRevealed
              ? displayName || currentImage
              : status === "idle"
                ? ""
                : "..."}
          </p>
        )}
      </div>

    </section>
  );
}

