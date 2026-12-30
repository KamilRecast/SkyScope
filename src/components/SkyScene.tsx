import { useEffect, useRef, type CSSProperties } from "react";
import type { Scene } from "../lib/conditions";
import type { Sky } from "../lib/sky";

interface Props {
  sky: Sky;
  scene: Scene;
  windKph: number;
}

interface Particle {
  x: number;
  y: number;
  depth: number;
}

const PARTICLES: Particle[] = Array.from({ length: 260 }, () => ({
  x: Math.random(),
  y: Math.random(),
  depth: 0.35 + Math.random() * 0.65,
}));

/** Rain, snow and stars. Everything else in the sky is plain CSS. */
function useWeatherCanvas(scene: Scene, starlight: number, windKph: number) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const falling = scene.intensity > 0;
    const snow = scene.kind === "snow";
    const slant = Math.min(windKph / 60, 1);
    let frame = 0;
    let previous = 0;
    let offset = 0;

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio, 2);
      canvas.width = canvas.clientWidth * ratio;
      canvas.height = canvas.clientHeight * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const draw = (time: number) => {
      const { clientWidth: width, clientHeight: height } = canvas;
      offset += Math.min(time - previous, 50) / 1000;
      previous = time;
      context.clearRect(0, 0, width, height);

      if (starlight > 0.02) {
        context.fillStyle = "#fff";
        for (const star of PARTICLES) {
          const twinkle = still ? 1 : 0.7 + 0.3 * Math.sin(offset * 1.6 + star.x * 40);
          context.globalAlpha = starlight * star.depth * (1 - star.y) * twinkle;
          context.beginPath();
          context.arc(star.x * width, star.y * height * 0.8, star.depth * 1.3, 0, Math.PI * 2);
          context.fill();
        }
      }

      if (falling) {
        const count = Math.round(PARTICLES.length * (0.25 + scene.intensity * 0.75));
        context.fillStyle = context.strokeStyle = snow ? "#fff" : "#cfeaff";
        for (const drop of PARTICLES.slice(0, count)) {
          const speed = (snow ? 0.09 : 1.15) * drop.depth;
          const y = ((drop.y + offset * speed) % 1.1) * height;
          const sway = snow ? Math.sin(offset * 0.8 + drop.x * 30) * 14 : 0;
          const x = ((drop.x * width * 1.3 + y * slant * 0.4 + sway) % (width * 1.1)) - width * 0.05;
          context.globalAlpha = drop.depth * (snow ? 0.85 : 0.45);
          context.beginPath();
          if (snow) {
            context.arc(x, y, drop.depth * 2.6, 0, Math.PI * 2);
            context.fill();
          } else {
            const length = 16 * drop.depth;
            context.lineWidth = drop.depth * 1.4;
            context.moveTo(x, y);
            context.lineTo(x - slant * length * 0.5, y - length);
            context.stroke();
          }
        }
      }
      if (!still && (falling || starlight > 0.02)) frame = requestAnimationFrame(draw);
    };

    const observer = new ResizeObserver(() => {
      resize();
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(draw);
    });
    observer.observe(canvas);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [scene.kind, scene.intensity, starlight, windKph]);

  return ref;
}

export function SkyScene({ sky, scene, windKph }: Props) {
  const canvas = useWeatherCanvas(scene, sky.starlight, windKph);
  const position = { "--along": sky.progress, "--lift": Math.sin(Math.PI * sky.progress) };

  return (
    <div className="scene" aria-hidden="true">
      <div
        className={sky.isDay ? "orb orb-sun" : "orb orb-moon"}
        style={{ ...position, opacity: 1 - scene.cover * 0.92 } as CSSProperties}
      />
      <div className="clouds" style={{ opacity: scene.cover === 0 ? 0 : 0.25 + scene.cover * 0.6 }}>
        <i />
        <i />
        <i />
        <i />
      </div>
      <canvas ref={canvas} />
      {scene.kind === "fog" && <div className="fog" />}
      <svg className="ridges" viewBox="0 0 1440 320" preserveAspectRatio="none">
        <path className="ridge-far" d="M0 150 L90 118 L160 134 L270 62 L340 98 L420 74 L520 140 L640 104 L720 122 L850 40 L930 88 L1010 70 L1120 132 L1230 92 L1320 116 L1440 72 V320 H0Z" />
        <path className="ridge-mid" d="M0 158 C120 130 190 172 310 138 S520 98 650 146 S860 186 980 134 S1230 102 1440 152 V320 H0Z" />
        <path className="ridge-near" d="M0 206 C180 162 330 212 520 190 S860 148 1040 188 S1300 212 1440 178 V320 H0Z" />
      </svg>
    </div>
  );
}
