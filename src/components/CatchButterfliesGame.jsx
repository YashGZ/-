import { useEffect, useRef, useState } from "react";
import confetti from "canvas-confetti";
import ButterflyArt from "./ButterflyArt";
import { ArrowRight, RotateCcw } from "lucide-react";
import { birthdayConfig } from "../config/birthdayConfig";
import { audioEngine } from "../utils/audioEngine";

const VARIANTS = ["blue", "pearl", "blue", "lavender", "pearl"];

function createButterfly(id) {
  return {
    id,
    x: 12 + Math.random() * 76,
    y: 16 + Math.random() * 64,
    vx: (Math.random() > 0.5 ? 1 : -1) * (10 + Math.random() * 14),
    vy: (Math.random() - 0.5) * 10,
    phase: Math.random() * Math.PI * 2,
    variant: VARIANTS[id % VARIANTS.length],
    scale: 0.92 + Math.random() * 0.28,
  };
}

export default function CatchButterfliesGame({ onContinue }) {
  const { catchGame } = birthdayConfig;
  const [butterflies, setButterflies] = useState(() =>
    Array.from({ length: 5 }, (_, i) => createButterfly(i + 1))
  );
  const [caughtCount, setCaughtCount] = useState(0);
  const arenaRef = useRef(null);
  const targets = useRef(new Map());
  const flights = useRef(new Map());
  const popTimers = useRef(new Set());
  useEffect(() => {
    const timers = popTimers.current;
    return () => timers.forEach(clearTimeout);
  }, []);
  const [pops, setPops] = useState([]);
  const nextIdRef = useRef(6);
  const won = caughtCount >= catchGame.goal;

  useEffect(() => {
    if (won) return;
    let rafId = 0;
    let last = performance.now();
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const step = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      const arena = arenaRef.current;
      if (!arena) return;
      const { clientWidth: width, clientHeight: height } = arena;
      const motion = reducedMotion.matches ? 0.28 : 1;
      for (const start of butterflies) {
        if (!flights.current.has(start.id)) flights.current.set(start.id, { ...start });
        const butterfly = flights.current.get(start.id);
        const { x, y, vx, vy, phase, scale } = butterfly;
        const nextX = x + vx * dt * motion;
        const wave = Math.sin(now * 0.003 + phase);
        const nextY = y + (vy + wave * 8) * dt * motion;

        if (nextX < 8 || nextX > 90) butterfly.vx = -vx;
        if (nextY < 12 || nextY > 82) butterfly.vy = -vy;
        butterfly.x = Math.max(8, Math.min(90, nextX));
        butterfly.y = Math.max(12, Math.min(82, nextY));

        const target = targets.current.get(butterfly.id);
        if (target) {
          const bank = reducedMotion.matches ? 0 : vx * 0.49 + wave * 7;
          target.style.transform = 'translate3d(' + butterfly.x * width / 100 + 'px,' + butterfly.y * height / 100 + 'px,0) translate(-50%, -50%) rotate(' + bank + 'deg) scale(' + scale + ')';
        }
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [won, butterflies]);

  const handleCatch = (b) => {
    if (won) return;
    const { x, y } = flights.current.get(b.id) ?? b;
    flights.current.delete(b.id);
    const nextScore = caughtCount + 1;
    setCaughtCount(nextScore);
    audioEngine.playButterflyCatch(nextScore);

    const popId = `${b.id}-${Date.now()}`;
    setPops((prev) => [...prev, { id: popId, x, y }]);
    const timer = setTimeout(() => {
      setPops((prev) => prev.filter((p) => p.id !== popId));
      popTimers.current.delete(timer);
    }, 650);
    popTimers.current.add(timer);

    if (nextScore >= catchGame.goal) {
      audioEngine.playSuccessFanfare();
      confetti({
        disableForReducedMotion: true,
        particleCount: 70,
        spread: 85,
        origin: { x: 0.5, y: 0.55 },
        colors: ["#bae6fd", "#ffffff", "#60a5fa", "#f4d58d"],
      });
    } else {
      const newId = nextIdRef.current++;
      setButterflies((prev) =>
        prev.map((item) => (item.id === b.id ? createButterfly(newId) : item))
      );
    }
  };

  const handleRestart = () => {
    flights.current.clear();
    setCaughtCount(0);
    setPops([]);
    nextIdRef.current = 6;
    setButterflies(Array.from({ length: 5 }, (_, i) => createButterfly(i + 1)));
  };

  return (
    <section
      className="scene-overlay catchgame-overlay"
      aria-label="Catch the Butterflies Mini-Game"
    >
      <div className="game-header">
        <span className="eyebrow-tag">{catchGame.eyebrow}</span>
        <h2 className="game-title">{catchGame.title}</h2>
        <p className="game-subtitle">{catchGame.instructions}</p>

        <div className="game-hud-row">
          <div className="hud-pill">
            <span>
              🦋 Caught: <strong>{caughtCount}</strong> / {catchGame.goal}
            </span>
          </div>
          <button
            type="button"
            className="pill-control-btn"
            onClick={handleRestart}
          >
            <RotateCcw size={14} />
            <span>Restart</span>
          </button>
        </div>
      </div>

      <div className="butterfly-arena" ref={arenaRef}>
        {/* Hyacinth garden silhouettes along bottom */}
        <div className="arena-hyacinth-floor" aria-hidden="true">
          {["blue", "pearl", "blue", "pearl", "blue"].map((shade, index) => (
            <img key={index} src={import.meta.env.BASE_URL + "visuals/hyacinth-" + shade + ".webp"} alt="" />
          ))}
        </div>

        {!won &&
          butterflies.map((b) => (
            <button
              key={b.id}
              type="button"
              className="arena-butterfly-btn"
              ref={(element) => {
                if (element) targets.current.set(b.id, element);
                else targets.current.delete(b.id);
              }}
              style={{ left: 0, top: 0 }}
              onClick={() => handleCatch(b)}
              aria-label="Catch butterfly"
            >
              <ButterflyArt variant={b.variant} />
            </button>
          ))}

        {pops.map((p) => (
          <span
            key={p.id}
            className="catch-sparkle-pop"
            style={{ left: `${p.x}%`, top: `${p.y}%` }}
            aria-hidden="true"
          >
            ✨
          </span>
        ))}

        {won && (
          <div className="game-win-card">
            <h3 className="win-title">{catchGame.winTitle}</h3>
            <p className="win-message">{catchGame.winMessage}</p>
            <div className="win-actions">
              <button
                type="button"
                className="secondary-glass-btn"
                onClick={handleRestart}
              >
                <RotateCcw size={15} />
                <span>Play Again</span>
              </button>
              <button
                type="button"
                className="primary-glow-btn"
                onClick={onContinue}
              >
                <span>{catchGame.buttonText}</span>
                <ArrowRight size={17} />
              </button>
            </div>
          </div>
        )}
      </div>

      {!won && (
        <button
          type="button"
          className="subtle-skip-link"
          onClick={onContinue}
        >
          Skip to Art Studio →
        </button>
      )}
    </section>
  );
}
