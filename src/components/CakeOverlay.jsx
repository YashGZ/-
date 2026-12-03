import { useEffect, useRef } from "react";
import confetti from "canvas-confetti";
import { Sparkles, ArrowRight } from "lucide-react";
import { birthdayConfig } from "../config/birthdayConfig";
import { audioEngine } from "../utils/audioEngine";

export default function CakeOverlay({ wishMade, onMakeWish, onContinue }) {

  const confettiTimer = useRef(null);
  useEffect(() => () => clearTimeout(confettiTimer.current), []);

  const handleWishClick = () => {
    if (wishMade) return;
    audioEngine.playCandleWish();
    onMakeWish();

    const reducedMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    )?.matches;

    if (!reducedMotion) {
      const colors = ["#bae6fd", "#ffffff", "#60a5fa", "#f4d58d", "#ddd6fe"];
      confetti({
        particleCount: 70,
        angle: 60,
        spread: 65,
        origin: { x: 0.1, y: 0.72 },
        colors,
      });
      confetti({
        particleCount: 70,
        angle: 120,
        spread: 65,
        origin: { x: 0.9, y: 0.72 },
        colors,
      });
      confettiTimer.current = setTimeout(() => {
        confetti({
          particleCount: 85,
          spread: 100,
          origin: { x: 0.5, y: 0.55 },
          colors,
        });
      }, 420);
    }
  };

  return (
    <section
      className="scene-overlay cake-overlay"
      aria-label="16th Birthday Cake Celebration"
    >
      <div className="cake-header cake-animate">
        <p className="personal-whisper">{birthdayConfig.cake.eyebrow}</p>
        <h2 className="cake-title">
          {wishMade
            ? birthdayConfig.cake.postWishTitle
            : birthdayConfig.cake.title}
        </h2>
        <p className="cake-subtitle">
          {wishMade
            ? birthdayConfig.cake.postWishMessage
            : birthdayConfig.cake.subtitle}
        </p>
      </div>

      <div className="cake-stage-window" aria-hidden="true" />

      <div className="cake-footer cake-animate">
        {!wishMade ? (
          <button
            type="button"
            className="primary-glow-btn"
            onClick={handleWishClick}
          >
            <Sparkles size={18} />
            <span>{birthdayConfig.cake.buttonText}</span>
          </button>
        ) : (
          <button
            type="button"
            className="primary-glow-btn"
            onClick={onContinue}
          >
            <span>{birthdayConfig.cake.continueButtonText}</span>
            <ArrowRight size={17} />
          </button>
        )}
      </div>
    </section>
  );
}
