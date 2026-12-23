"use client";

import { useEffect, useRef } from "react";
import { PITCH, SCROLL_SPEED, cardShape, roundedPath, wrap } from "../../lib/carousel/geometry";

/** Ten MUSHAF themes, all taken from the existing landing content. No media. */
export const MUSHAF_CARDS = [
  "Le Mushaf",
  "Mémorisation",
  "Révisions",
  "Points d'articulation",
  "Nun Sakinah et Tanwin",
  "Mim Sakinah",
  "Madd",
  "Qalqalah",
  "Ghunnah",
  "Suivi quotidien",
] as const;

const CARD_RADIUS = 15;
const CENTRE_NORM = 706;

/**
 * Curved, draggable carousel. Same geometry as the Reelmark hero, drawn with
 * DOM cards whose clip-path follows the curve. Cards are decorative: the
 * headline and the sections carry the content.
 */
export function MushafCarousel() {
  const bandRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const band = bandRef.current;
    if (!band) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let scroll = 0;
    let extra = 0;
    let dragging = false;
    let lastX = 0;
    let lastT = 0;
    let sampleVelocity = 0;
    let last = performance.now();
    let rafId = 0;

    // Design width in units: a phone shows a narrower, proportionally larger band.
    const designWidth = () => (band.clientWidth < 820 ? 640 : 1440);
    const unitPx = () => band.clientWidth / designWidth();

    function frame(now: number) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const width = designWidth();
      const unit = band!.clientWidth / width;

      if (unit > 0) {
        if (!dragging) {
          scroll += ((reduced ? 0 : SCROLL_SPEED) + extra) * dt;
          extra *= Math.pow(0.05, dt);
        }
        band!.style.setProperty("--cu", `${unit}px`);

        const cx = width / 2;
        const norm = (CENTRE_NORM * width) / 1440;
        const cy = (band!.clientHeight / unit) * 0.55;

        for (let i = 0; i < MUSHAF_CARDS.length; i++) {
          const card = cardRefs.current[i];
          if (!card) continue;
          const t = wrap(i * PITCH - scroll);
          const shape = cardShape(t, cx, norm, cy);

          const xs = shape.corners.map((p) => p[0]);
          const ys = shape.corners.map((p) => p[1]);
          const minX = Math.min(...xs);
          const minY = Math.min(...ys);
          const maxX = Math.max(...xs);
          const maxY = Math.max(...ys);
          const local = shape.corners.map(([x, y]) => [x - minX, y - minY] as [number, number]);

          card.style.left = `${minX * unit}px`;
          card.style.top = `${minY * unit}px`;
          card.style.width = `${(maxX - minX) * unit}px`;
          card.style.height = `${(maxY - minY) * unit}px`;
          card.style.clipPath = `path("${roundedPath(local, CARD_RADIUS, unit)}")`;
          // Keep z-index positive: negative values fall behind the page background.
          card.style.zIndex = String(1000 - Math.round(Math.abs(t)));
        }
      }

      rafId = requestAnimationFrame(frame);
    }

    function onDown(e: PointerEvent) {
      dragging = true;
      lastX = e.clientX;
      lastT = performance.now();
      sampleVelocity = 0;
      band!.setPointerCapture(e.pointerId);
      band!.style.cursor = "grabbing";
    }

    function onMove(e: PointerEvent) {
      if (!dragging) return;
      const unit = unitPx();
      if (unit <= 0) return;
      const dx = e.clientX - lastX;
      const now = performance.now();
      const dtSec = Math.max(0.001, (now - lastT) / 1000);
      scroll -= dx / unit;
      sampleVelocity = -dx / unit / dtSec;
      lastX = e.clientX;
      lastT = now;
    }

    function onUp(e: PointerEvent) {
      if (!dragging) return;
      dragging = false;
      extra = sampleVelocity;
      if (band!.hasPointerCapture(e.pointerId)) band!.releasePointerCapture(e.pointerId);
      band!.style.cursor = "grab";
    }

    band.addEventListener("pointerdown", onDown);
    band.addEventListener("pointermove", onMove);
    band.addEventListener("pointerup", onUp);
    band.addEventListener("pointercancel", onUp);
    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      band.removeEventListener("pointerdown", onDown);
      band.removeEventListener("pointermove", onMove);
      band.removeEventListener("pointerup", onUp);
      band.removeEventListener("pointercancel", onUp);
    };
  }, []);

  return (
    <div ref={bandRef} className="mc-band" aria-hidden="true">
      {MUSHAF_CARDS.map((label, i) => (
        <div
          key={label}
          ref={(el) => {
            cardRefs.current[i] = el;
          }}
          className={`mc-card ${i % 2 === 0 ? "mc-card-green" : "mc-card-mint"}`}
        >
          <span className="mc-num">{String(i + 1).padStart(2, "0")}</span>
          <span className="mc-label">{label}</span>
        </div>
      ))}
    </div>
  );
}
