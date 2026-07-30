import { motion } from "framer-motion";
import type { WeatherKind } from "@/types/weather";

/**
 * Purely decorative animated weather layer rendered behind the hero.
 * Hidden from assistive tech; respects prefers-reduced-motion via global CSS.
 */
export function WeatherAnimation({ kind, isDay }: { kind: WeatherKind; isDay: boolean }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {isDay && (kind === "sunny" || kind === "cloudy") && <Sun />}
      {!isDay && <NightSky />}
      {(kind === "cloudy" || kind === "fog" || kind === "rain" || kind === "storm") && <Clouds />}
      {(kind === "rain" || kind === "storm") && <Rain heavy={kind === "storm"} />}
      {kind === "snow" && <Snow />}
      {kind === "storm" && <Lightning />}
    </div>
  );
}

function Sun() {
  return (
    <motion.div
      className="absolute -right-10 -top-16 h-56 w-56 rounded-full"
      style={{
        background:
          "radial-gradient(circle, color-mix(in oklab, var(--sun) 90%, transparent) 0%, transparent 68%)",
      }}
      animate={{ scale: [1, 1.07, 1], opacity: [0.85, 1, 0.85] }}
      transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
    />
  );
}

function NightSky() {
  const stars = Array.from({ length: 26 }, (_, i) => ({
    left: (i * 37) % 100,
    top: (i * 53) % 70,
    delay: (i % 7) * 0.4,
    size: i % 3 === 0 ? 3 : 2,
  }));
  return (
    <>
      <motion.div
        className="absolute right-10 top-8 rounded-full"
        style={{
          width: 62,
          height: 62,
          background: "radial-gradient(circle at 35% 35%, #fdfbf3, #d9dfe8 65%, transparent 70%)",
          boxShadow: "0 0 60px 12px rgba(255,255,255,0.28)",
        }}
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
      />
      {stars.map((s, i) => (
        <span
          key={i}
          className="absolute rounded-full bg-white"
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            width: s.size,
            height: s.size,
            animation: `wx-twinkle 3s ease-in-out ${s.delay}s infinite`,
          }}
        />
      ))}
    </>
  );
}

function Clouds() {
  const clouds = [
    { top: "12%", size: 180, dur: 26, delay: 0, opacity: 0.28 },
    { top: "38%", size: 120, dur: 34, delay: 4, opacity: 0.2 },
    { top: "62%", size: 220, dur: 44, delay: 8, opacity: 0.16 },
  ];
  return (
    <>
      {clouds.map((c, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full bg-white blur-2xl"
          style={{ top: c.top, width: c.size, height: c.size * 0.42, opacity: c.opacity }}
          initial={{ x: "-30%" }}
          animate={{ x: "130%" }}
          transition={{ duration: c.dur, delay: c.delay, repeat: Infinity, ease: "linear" }}
        />
      ))}
    </>
  );
}

function Rain({ heavy }: { heavy?: boolean }) {
  const drops = Array.from({ length: heavy ? 60 : 38 }, (_, i) => i);
  return (
    <>
      {drops.map((i) => (
        <span
          key={i}
          className="absolute w-px rounded-full bg-white/60"
          style={{
            left: `${(i * 13.7) % 100}%`,
            height: heavy ? 22 : 16,
            animation: `wx-fall ${0.7 + ((i % 5) * 0.12)}s linear ${(i % 11) * 0.13}s infinite`,
          }}
        />
      ))}
    </>
  );
}

function Snow() {
  const flakes = Array.from({ length: 34 }, (_, i) => i);
  return (
    <>
      {flakes.map((i) => (
        <span
          key={i}
          className="absolute rounded-full bg-white/80"
          style={{
            left: `${(i * 17.3) % 100}%`,
            width: 4 + (i % 3),
            height: 4 + (i % 3),
            animation: `wx-fall ${5 + (i % 4)}s linear ${(i % 9) * 0.5}s infinite`,
          }}
        />
      ))}
    </>
  );
}

function Lightning() {
  return (
    <motion.div
      className="absolute inset-0 bg-white"
      animate={{ opacity: [0, 0, 0.35, 0, 0.2, 0] }}
      transition={{ duration: 6, repeat: Infinity, times: [0, 0.72, 0.75, 0.78, 0.81, 1] }}
    />
  );
}
