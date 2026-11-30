"use client";

import { useEffect, useMemo, useRef } from "react";
import { polarPoint } from "./ApertureMark";

const RULER_TICKS = Array.from({ length: 61 }, (_, i) => i);
const LENS_TICKS = Array.from({ length: 72 }, (_, i) => i);
const RING_OUTER = "M4 50a46 46 0 1 0 92 0a46 46 0 1 0-92 0Z";

const LENS_RADIUS = 44; // inner clip radius used to extend the blade lines
const FPS = 24; // timecode frame rate
const CLIP_SECONDS = 30; // length of the "sequence" shown by the playhead

function clamp01(x: number): number {
  return Math.min(1, Math.max(0, x));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function formatTimecode(progress: number): string {
  const s = progress * CLIP_SECONDS;
  const sec = String(Math.floor(s)).padStart(2, "0");
  const frames = String(Math.floor((s % 1) * FPS)).padStart(2, "0");
  return `00:${sec}:${frames}`;
}

function computeIrisPaths(h: number, rot: number): {
  ringPath: string;
  bladePath: string;
} {
  const vertices: Array<[number, number]> = [];
  for (let k = 0; k < 6; k++) {
    const rad = ((rot + 60 * k) * Math.PI) / 180;
    vertices.push([50 + h * Math.sin(rad), 50 - h * Math.cos(rad)]);
  }

  const ringPath = `${RING_OUTER}M${vertices
    .map((v) => `${v[0].toFixed(2)} ${v[1].toFixed(2)}`)
    .join("L")}Z`;

  let bladePath = "";
  for (let k = 0; k < 6; k++) {
    const A = vertices[k];
    const B = vertices[(k + 1) % 6];
    let ux = A[0] - B[0];
    let uy = A[1] - B[1];
    const len = Math.hypot(ux, uy) || 1; // guard against a zero-length edge
    ux /= len;
    uy /= len;
    const px = A[0] - 50;
    const py = A[1] - 50;
    const bb = px * ux + py * uy;
    const t =
      -bb +
      Math.sqrt(Math.max(0, bb * bb - (px * px + py * py - LENS_RADIUS ** 2)));
    bladePath += `M${A[0].toFixed(2)} ${A[1].toFixed(2)}L${(A[0] + ux * t).toFixed(2)} ${(A[1] + uy * t).toFixed(2)}`;
  }

  return { ringPath, bladePath };
}

const INITIAL_IRIS = computeIrisPaths(8, 0);

export function HeroIrisSection() {
  const stageRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const lensWrapRef = useRef<HTMLDivElement>(null);
  const revealRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<SVGPathElement>(null);
  const bladesRef = useRef<SVGPathElement>(null);
  const ticksRef = useRef<SVGGElement>(null);
  const playheadRef = useRef<HTMLDivElement>(null);
  const playheadTcRef = useRef<HTMLSpanElement>(null);

  const lensTickPath = useMemo(
    () =>
      LENS_TICKS.map(
        (j) =>
          `M${polarPoint(j * 5, 47)}L${polarPoint(j * 5, j % 6 === 0 ? 49.8 : 48.4)}`
      ).join(""),
    []
  );

  useEffect(() => {
    const stage = stageRef.current;
    const hero = heroRef.current;
    const lw = lensWrapRef.current;
    const rv = revealRef.current;
    const ringP = ringRef.current;
    const bl = bladesRef.current;
    const tk = ticksRef.current;
    const ph = playheadRef.current;
    const phtc = playheadTcRef.current;
    if (!stage || !hero || !lw || !rv || !ringP || !bl || !tk || !ph || !phtc) {
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let disposed = false;
    let cleanupScroll: (() => void) | undefined;
    let started = false;

    // Warm the GSAP chunks while the browser is idle, so the first scroll
    // doesn't have to wait for the download.
    const hasIdle = typeof window.requestIdleCallback === "function";
    const warm = () => {
      void import("gsap");
      void import("gsap/ScrollTrigger");
    };
    const idleHandle = hasIdle
      ? window.requestIdleCallback(warm, { timeout: 3000 })
      : window.setTimeout(warm, 1500);

    async function initScrollEngine() {
      if (started || disposed) return;
      started = true;

      let gsapMods;
      try {
        gsapMods = await Promise.all([
          import("gsap"),
          import("gsap/ScrollTrigger"),
        ]);
      } catch (err) {
        // The hero simply stays in its static state if the chunk fails.
        console.warn("[HeroIrisSection] could not load GSAP", err);
        return;
      }
      if (disposed) return;

      const [{ default: gsap }, { ScrollTrigger }] = gsapMods;
      gsap.registerPlugin(ScrollTrigger);

      const fadeNodes = Array.from(
        hero!.querySelectorAll<HTMLElement>("h1, .cta-row, .tl")
      );
      const state = { p: 0 };
      const metrics = {
        u: 1,
        cx: 0,
        cy: 0,
        mr: 0,
        sf: 1,
        hx: 0,
        hy: 0,
        mob: false,
      };
      let lastCode = "00:00:00";
      let lastFade = "";

      function computeLayout() {
        const z = lw!.offsetWidth;
        metrics.u = z / 100;
        metrics.cx = lw!.offsetLeft + z / 2;
        metrics.cy = lw!.offsetTop + z / 2;
        metrics.mr = Math.hypot(window.innerWidth, window.innerHeight) / 2 + 40;
        metrics.sf = ((metrics.mr / 0.866) / (40 * metrics.u)) * 1.02;
        metrics.hx = hero!.offsetWidth / 2;
        metrics.hy = hero!.offsetHeight / 2;
        metrics.mob = window.innerWidth < 720;
      }

      function render() {
        const p = state.p;
        const a = clamp01(p / 0.5);
        const b = clamp01((p - 0.5) / 0.5);

        ph!.style.left = `${a * 100}%`;
        phtc!.style.transform = `translateX(${-a * 100}%)`;
        const code = formatTimecode(a);
        if (code !== lastCode) {
          lastCode = code;
          phtc!.textContent = code;
        }

        const rot = 260 * p;
        const h = lerp(lerp(8, 24, easeInOutCubic(a)), 40, easeInOutCubic(b));
        const mv = easeInOutCubic(clamp01((p - 0.45) / 0.4));
        const sc =
          1 + (metrics.sf - 1) * Math.pow(clamp01((p - 0.55) / 0.45), 2);
        const dx = (metrics.hx - metrics.cx) * mv;
        const dy = (metrics.hy - metrics.cy) * mv;

        lw!.style.transform = `translate(${dx}px, ${dy}px) scale(${sc})`;
        lw!.style.opacity = metrics.mob
          ? String(0.25 + 0.75 * clamp01((p - 0.45) / 0.2))
          : "1";

        // Fade the copy out, and stop it from catching clicks once it's gone.
        const fadeValue = 1 - clamp01((p - 0.5) / 0.2);
        const fadeOpacity = String(fadeValue);
        if (fadeOpacity !== lastFade) {
          lastFade = fadeOpacity;
          const pe = fadeValue < 0.05 ? "none" : "";
          fadeNodes.forEach((node) => {
            node.style.opacity = fadeOpacity;
            node.style.pointerEvents = pe;
          });
        }

        const { ringPath, bladePath } = computeIrisPaths(h, rot);
        ringP!.setAttribute("d", ringPath);
        bl!.setAttribute("d", bladePath);
        tk!.setAttribute(
          "transform",
          `rotate(${(-rot * 0.5).toFixed(2)} 50 50)`
        );

        if (p > 0.001) {
          const hs = h * metrics.u * sc;
          const cx = metrics.cx + dx;
          const cy = metrics.cy + dy;
          const pts: string[] = [];
          for (let k = 0; k < 6; k++) {
            const rad = ((rot + 60 * k) * Math.PI) / 180;
            pts.push(
              `${(cx + hs * Math.sin(rad)).toFixed(1)}px ${(cy - hs * Math.cos(rad)).toFixed(1)}px`
            );
          }
          rv!.style.clipPath = `polygon(${pts.join(",")})`;
        } else {
          rv!.style.clipPath = "polygon(0 0,0 0,0 0)";
        }
      }

      let rafId = 0;
      const scheduleLayout = () => {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(() => {
          computeLayout();
          render();
        });
      };

      const onPageShow = (event: PageTransitionEvent) => {
        if (event.persisted) {
          computeLayout();
          ScrollTrigger.refresh();
          render();
        }
      };

      computeLayout();
      lw!.style.willChange = "transform, opacity";

      const ctx = gsap.context(() => {
        gsap.to(state, {
          p: 1,
          ease: "none",
          onUpdate: render,
          scrollTrigger: {
            trigger: stage,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.4,
            onLeave: () => {
              hero!.style.visibility = "hidden";
              lw!.style.willChange = "";
            },
            onEnterBack: () => {
              hero!.style.visibility = "";
              lw!.style.willChange = "transform, opacity";
            },
            // Keep the cached geometry correct after any refresh
            // (resize, font load, orientation change).
            onRefresh: () => {
              computeLayout();
              render();
            },
            invalidateOnRefresh: true,
          },
        });
      }, stageRef);

      if (window.scrollY > 0) {
        const maxScroll = Math.max(1, stage!.offsetHeight - hero!.offsetHeight);
        state.p = clamp01(window.scrollY / maxScroll);
        render();
        // On a reload past the end, onLeave may never fire.
        if (state.p >= 1) hero!.style.visibility = "hidden";
      }

      // Web fonts change the layout, so refresh once they are ready.
      void document.fonts?.ready.then(() => {
        if (!disposed) ScrollTrigger.refresh();
      });

      window.addEventListener("resize", scheduleLayout, { passive: true });
      window.addEventListener("pageshow", onPageShow);

      cleanupScroll = () => {
        if (rafId) cancelAnimationFrame(rafId);
        window.removeEventListener("resize", scheduleLayout);
        window.removeEventListener("pageshow", onPageShow);
        ctx.revert();
        // Leave the DOM clean for Strict Mode remounts and route changes.
        hero!.style.visibility = "";
        lw!.style.transform = "";
        lw!.style.opacity = "";
        lw!.style.willChange = "";
        rv!.style.clipPath = "";
        fadeNodes.forEach((node) => {
          node.style.opacity = "";
          node.style.pointerEvents = "";
        });
      };
    }

    const triggerNow = () => {
      removeBootListeners();
      void initScrollEngine();
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.key === "ArrowDown" ||
        event.key === "PageDown" ||
        event.key === "End" ||
        event.key === " "
      ) {
        triggerNow();
      }
    };

    const removeBootListeners = () => {
      window.removeEventListener("scroll", triggerNow);
      window.removeEventListener("wheel", triggerNow);
      window.removeEventListener("touchstart", triggerNow);
      window.removeEventListener("keydown", onKeyDown);
    };

    if (window.scrollY > 0) {
      triggerNow();
    } else {
      window.addEventListener("scroll", triggerNow, { passive: true, once: true });
      window.addEventListener("wheel", triggerNow, { passive: true, once: true });
      window.addEventListener("touchstart", triggerNow, {
        passive: true,
        once: true,
      });
      window.addEventListener("keydown", onKeyDown, { passive: true });
    }

    return () => {
      disposed = true;
      if (hasIdle) window.cancelIdleCallback(idleHandle);
      else window.clearTimeout(idleHandle);
      removeBootListeners();
      cleanupScroll?.();
    };
  }, []);

  return (
    <div className="hero-stage" ref={stageRef}>
      <header className="hero" id="hero" ref={heroRef}>
        <h1 aria-label="Ads that stop the scroll, then start the sale.">
          <span>
            <em>Ads that stop</em>
          </span>
          <span>
            <em>the scroll, then</em>
          </span>
          <span>
            <em>start the sale.</em>
          </span>
        </h1>

        <div className="cta-row">
          <a className="cta" href="#next">
            See the cuts
          </a>
          <p className="sub">
            Video ad editing by Ahmed Hemdan for brands that need attention in
            the first three seconds.
          </p>
        </div>

        {/* Decorative: hidden from screen readers */}
        <div className="tl" aria-hidden="true">
          <div className="playhead" ref={playheadRef}>
            <span className="mono" ref={playheadTcRef}>
              00:00:00
            </span>
          </div>

          <div className="ruler">
            {RULER_TICKS.map((tick) => (
              <i key={tick} className={tick % 5 === 0 ? "m" : undefined} />
            ))}
          </div>

          <div className="track">
            <div className="clip c3" style={{ left: "2%", width: "20%" }}>
              <span className="c-label mono">Hook</span>
            </div>
            <div className="clip c1" style={{ left: "24%", width: "26%" }}>
              <span className="c-label mono">Offer</span>
            </div>
            <div className="clip c3" style={{ left: "54%", width: "18%" }} />
            <div className="clip c2" style={{ left: "74%", width: "24%" }}>
              <span className="c-label mono">CTA</span>
            </div>
          </div>

          <div className="track">
            <div className="clip c2" style={{ left: 0, width: "30%" }}>
              <span className="c-label mono">B-roll</span>
            </div>
            <div className="clip c3" style={{ left: "32%", width: "22%" }} />
            <div className="clip c1" style={{ left: "58%", width: "40%" }}>
              <span className="c-label mono">Motion titles</span>
            </div>
          </div>

          <div className="track">
            <div className="wave clip" />
          </div>
        </div>

        <div className="lens" ref={lensWrapRef}>
          <svg id="lens" viewBox="0 0 100 100" aria-hidden="true">
            <path
              ref={ringRef}
              d={INITIAL_IRIS.ringPath}
              fillRule="evenodd"
              style={{ fill: "var(--rasp)" }}
            />
            <circle
              cx="50"
              cy="50"
              r="44.5"
              fill="none"
              strokeWidth="0.6"
              style={{ stroke: "var(--terra)" }}
            />
            <path
              ref={bladesRef}
              d={INITIAL_IRIS.bladePath}
              fill="none"
              strokeWidth="0.5"
              strokeOpacity="0.45"
              style={{ stroke: "var(--on-rasp)" }}
            />
            <g
              ref={ticksRef}
              fill="none"
              strokeWidth="0.7"
              style={{ stroke: "var(--terra)" }}
            >
              <path d={lensTickPath} />
            </g>
          </svg>
        </div>

        <div className="reveal" ref={revealRef} aria-hidden="true" />
      </header>
    </div>
  );
}