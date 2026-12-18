"use client";
import { useEffect, useRef, type ReactNode } from "react";
import type { Frame, Renderer, Options } from "./types";

export type BackgroundProps = Partial<Options> & {
  children?: ReactNode;
  className?: string;
  paused?: boolean;
  onPerformance?: (fps: number) => void;
};
export function Surface({
  renderer,
  defaults,
  children,
  className,
  paused = false,
  onPerformance,
  ...overrides
}: BackgroundProps & { renderer: Renderer; defaults: Options }) {
  const host = useRef<HTMLDivElement>(null),
    layer = useRef<HTMLDivElement>(null);
  const settings = { ...defaults, ...overrides };
  settings.colors = defaults.colors.map(
    (value, i) => overrides.colors?.[i] ?? value,
  );
  const latest = useRef({ settings, paused, onPerformance });
  const refresh = useRef(() => {});
  useEffect(() => {
    latest.current = { settings, paused, onPerformance };
    refresh.current();
  });
  useEffect(() => {
    const el = host.current!,
      mount = layer.current!;
    const mobile = matchMedia("(max-width: 720px)"),
      reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const events = new AbortController(),
      listen = { signal: events.signal };
    let canvas: HTMLCanvasElement | undefined;
    let effect: ReturnType<Renderer> = null,
      frame = 0,
      visible = false,
      failed = false;
    let total = 0;
    let t = 0,
      last = 0,
      frames = 0,
      since = 0,
      x = 0.5,
      y = 0.5,
      power = 0,
      tx = 0.5,
      ty = 0.5,
      target = 0;
    function schedule() {
      if (visible && !document.hidden && !frame && !failed)
        frame = requestAnimationFrame(draw);
    }
    function draw(now: number) {
      frame = 0;
      const { settings: o, paused, onPerformance } = latest.current;
      const w = el.clientWidth,
        h = el.clientHeight;
      if (!w || !h) return;
      if (!canvas) {
        canvas = document.createElement("canvas");
        canvas.style.cssText = "width:100%;height:100%;display:block";
        effect = renderer(canvas);
        if (!effect) {
          failed = true;
          onPerformance?.(-1);
          return;
        }
        canvas.dataset.engine = canvas.getContext("2d") ? "Canvas 2D" : "WebGL";
        canvas.addEventListener(
          "forma-seek",
          (e) => {
            t =
              Number((e as CustomEvent).detail) * latest.current.settings.speed;
            schedule();
          },
          listen,
        );
        mount.append(canvas);
      }
      const fixed =
        paused ||
        reduced.matches ||
        (mobile.matches && !o.mobile) ||
        o.speed === 0;
      const quality =
        o.quality === "Auto" ? (mobile.matches ? "Low" : "Medium") : o.quality;
      const fps = quality === "Low" ? 24 : quality === "Medium" ? 36 : 60;
      if (!fixed && last && now - last < 1000 / fps - 1) {
        schedule();
        return;
      }
      const dt = last ? Math.min((now - last) / 1000, 0.08) : 0;
      last = now;
      if (!fixed) t += dt * o.speed;
      const ratio = Math.min(
        devicePixelRatio,
        o.pixelRatio,
        Math.sqrt(
          { Low: 260000, Medium: 840000, High: 2400000 }[quality] / (w * h),
        ),
      );
      const W = Math.max(1, Math.round(w * ratio)),
        H = Math.max(1, Math.round(h * ratio));
      if (canvas.width !== W || canvas.height !== H) {
        canvas.width = W;
        canvas.height = H;
      }
      if (!o.interactive || reduced.matches) {
        tx = ty = 0.5;
        target = 0;
      }
      const smooth = fixed ? 1 : 1 - Math.exp(-dt * 8);
      x += (tx - x) * smooth;
      y += (ty - y) * smooth;
      power += (target - power) * smooth;
      const state: Frame = {
        w: W,
        h: H,
        t,
        x,
        y,
        power:
          o.interactive && !reduced.matches && !paused
            ? power * o.intensity
            : 0,
        scroll: fixed ? 0 : window.scrollY / Math.max(innerHeight, 1),
        options: o,
      };
      effect?.draw(state);
      canvas.dataset.frames = String(++total);
      if (!since) since = now;
      if (fixed) onPerformance?.(0);
      frames++;
      if (!fixed && now - since >= 1000) {
        onPerformance?.(
          fixed ? 0 : Math.round((frames * 1000) / (now - since)),
        );
        frames = 0;
        since = now;
      }
      if (!fixed) schedule();
    }
    function sync() {
      cancelAnimationFrame(frame);
      frame = 0;
      last = since = frames = 0;
      schedule();
    }
    refresh.current = schedule;
    const resize = new ResizeObserver(schedule);
    resize.observe(el);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(el);
    document.addEventListener("visibilitychange", sync, listen);
    mobile.addEventListener("change", sync, listen);
    reduced.addEventListener("change", sync, listen);
    const pointerHost = el.closest<HTMLElement>(".fm-scene") ?? el;
    pointerHost.addEventListener(
      "pointermove",
      (e) => {
        if (
          !latest.current.settings.interactive ||
          latest.current.paused ||
          reduced.matches ||
          (!latest.current.settings.mobile && mobile.matches)
        )
          return;
        const b = el.getBoundingClientRect();
        tx = (e.clientX - b.left) / b.width;
        ty = (e.clientY - b.top) / b.height;
        target = 1;
        schedule();
      },
      listen,
    );
    pointerHost.addEventListener(
      "pointerleave",
      () => {
        target = 0;
        schedule();
      },
      listen,
    );
    return () => {
      events.abort();
      observer.disconnect();
      resize.disconnect();
      cancelAnimationFrame(frame);
      effect?.dispose?.();
      canvas?.remove();
    };
  }, [renderer]);
  const [a, b, c] = settings.colors;
  const cover = {
    position: "absolute",
    inset: 0,
    pointerEvents: "none",
  } as const;
  return (
    <div
      className={className}
      ref={host}
      style={{
        position: "relative",
        isolation: "isolate",
        width: "100%",
        height: settings.height,
      }}
    >
      <div
        aria-hidden
        style={{
          ...cover,
          overflow: "hidden",
          zIndex: -1,
          opacity: settings.opacity,
        }}
      >
        <div
          ref={layer}
          style={{
            ...cover,
            background: "linear-gradient(130deg," + a + "," + b + "," + c + ")",
            filter: "blur(" + settings.blur + "px)",
            inset: -settings.blur * 2,
          }}
        />
        {settings.noise > 0 && (
          <div
            style={{
              ...cover,
              opacity: settings.noise,
              backgroundImage:
                'url("data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22160%22 height=%22160%22%3E%3Cfilter id=%22n%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%22.88%22 numOctaves=%223%22/%3E%3C/filter%3E%3Cpath filter=%22url(%23n)%22 opacity=%22.75%22 d=%22M0 0h160v160H0z%22/%3E%3C/svg%3E")',
            }}
          />
        )}
        <div
          style={{
            ...cover,
            background:
              settings.overlay === "Dark"
                ? "#06081566"
                : settings.overlay === "Light"
                  ? "#ffffff66"
                  : "transparent",
          }}
        />
      </div>
      {children}
    </div>
  );
}
