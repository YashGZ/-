import { useEffect, useRef, useState } from "react";
import confetti from "canvas-confetti";
import { ArrowRight, RotateCcw } from "lucide-react";
import { birthdayConfig } from "../config/birthdayConfig";
import { audioEngine } from "../utils/audioEngine";

const COLORS = ["#7dd3fc", "#bae6fd", "#ffffff", "#ddd6fe", "#e2e8f0"];

function createButterfly(id) {
  return {
    id,
    x: 12 + Math.random() * 76,
    y: 16 + Math.random() * 64,
    vx: (Math.random() > 0.5 ? 1 : -1) * (10 + Math.random() * 14),
    vy: (Math.random() - 0.5) * 10,
    phase: Math.random() * Math.PI * 2,
    color: COLORS[id % COLORS.length],
    scale: 0.92 + Math.random() * 0.28,
  };
}

export default function CatchButterfliesGame({ onContinue }) {
  const { catchGame } = birthdayConfig;
  const [butterflies, setButterflies] = useState(() =>
    Array.from({ length: 5 }, (_, i) => createButterfly(i + 1))
  );
  const [caughtCount, setCaughtCount] = useState(0);
  const [pops, setPops] = useState([]);
  const nextIdRef = useRef(6);
  const won = caughtCount >= catchGame.goal;

  useEffect(() => {
    if (won) return;
    let rafId = 0;
    let last = performance.now();

    const step = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      setButterflies((prev) =>
        prev.map((b) => {
          let nx = b.x + b.vx * dt;
          let ny = b.y + (b.vy + Math.sin(now * 0.003 + b.phase) * 8) * dt;
          let nvx = b.vx;
          let nvy = b.vy;

          if (nx < 8 || nx > 90) nvx = -nvx;
          if (ny < 12 || ny > 82) nvy = -nvy;

          nx = Math.max(8, Math.min(90, nx));
          ny = Math.max(12, Math.min(82, ny));

          return { ...b, x: nx, y: ny, vx: nvx, vy: nvy };
        })
      );

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [won]);

  const handleCatch = (b) => {
    if (won) return;
    const nextScore = caughtCount + 1;
    setCaughtCount(nextScore);
    audioEngine.playButterflyCatch(nextScore);

    const popId = `${b.id}-${Date.now()}`;
    setPops((prev) => [...prev, { id: popId, x: b.x, y: b.y }]);
    setTimeout(() => {
      setPops((prev) => prev.filter((p) => p.id !== popId));
    }, 650);

    if (nextScore >= catchGame.goal) {
      audioEngine.playSuccessFanfare();
      confetti({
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

      <div className="butterfly-arena">
        {/* Hyacinth garden silhouettes along bottom */}
        <div className="arena-hyacinth-floor" aria-hidden="true">
          <span>🪻</span>
          <span>🤍</span>
          <span>🪻</span>
          <span>🤍</span>
          <span>🪻</span>
        </div>

        {!won &&
          butterflies.map((b) => (
            <button
              key={b.id}
              type="button"
              className="arena-butterfly-btn"
              style={{
                left: `${b.x}%`,
                top: `${b.y}%`,
                transform: `translate(-50%, -50%) scale(${b.scale}) scaleX(${
                  b.vx >= 0 ? 1 : -1
                })`,
                color: b.color,
              }}
              onClick={() => handleCatch(b)}
              aria-label="Catch butterfly"
            >
              <span className="arena-butterfly-glyph">🦋</span>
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
