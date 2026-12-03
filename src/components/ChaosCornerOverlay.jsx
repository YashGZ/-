import { useState } from "react";
import confetti from "canvas-confetti";
import { ArrowRight, Dice5, Sparkles, Trophy } from "lucide-react";
import { birthdayConfig } from "../config/birthdayConfig";
import { audioEngine } from "../utils/audioEngine";

export default function ChaosCornerOverlay({ onTriggerBurst, onContinue }) {
  const { chaosCorner } = birthdayConfig;
  const [factIdx, setFactIdx] = useState(0);
  const [unlockedBadges, setUnlockedBadges] = useState(["cutie", "hyacinth"]);
  const [surpriseText, setSurpriseText] = useState(
    "Press a button below for certified Momo chaos!"
  );

  const handleNextFact = () => {
    let next = Math.floor(Math.random() * chaosCorner.facts.length);
    if (next === factIdx) next = (factIdx + 1) % chaosCorner.facts.length;
    setFactIdx(next);
    audioEngine.playCardTurn();

    if (!unlockedBadges.includes("chaos")) {
      setUnlockedBadges((prev) => [...prev, "chaos"]);
    }
  };

  const handleRandomSurprise = () => {
    audioEngine.playButterflyCatch(Math.floor(Math.random() * 6));
    if (onTriggerBurst) onTriggerBurst();

    const roll = Math.floor(Math.random() * 4);
    if (roll === 0) {
      confetti({
        particleCount: 55,
        spread: 85,
        origin: { x: 0.5, y: 0.55 },
        colors: ["#bae6fd", "#ffffff", "#60a5fa", "#f4d58d"],
      });
      setSurpriseText("✨ Surprise confetti + blue sparkles released for Momo!");
    } else if (roll === 1) {
      const locked = chaosCorner.badges.filter(
        (b) => !unlockedBadges.includes(b.id)
      );
      if (locked.length > 0) {
        const pick = locked[Math.floor(Math.random() * locked.length)];
        setUnlockedBadges((prev) => [...prev, pick.id]);
        setSurpriseText(`🏆 Badge Unlocked: ${pick.icon} ${pick.title}!`);
      } else {
        setSurpriseText("👑 You unlocked every single Momo badge already!");
      }
    } else if (roll === 2) {
      setSurpriseText("🦋 A squadron of blue butterflies just saluted Queen Momo!");
    } else {
      setSurpriseText("🪻 Instant Blue Hyacinth bloomed in your honour!");
    }
  };

  const toggleBadge = (id) => {
    if (!unlockedBadges.includes(id)) {
      setUnlockedBadges((prev) => [...prev, id]);
      audioEngine.playFlowerBloom(2);
    }
  };

  return (
    <section
      className="scene-overlay chaos-overlay"
      aria-label="Momo's Little Chaos Corner"
    >
      <div className="chaos-panel">
        <span className="eyebrow-tag">{chaosCorner.eyebrow}</span>
        <h2 className="game-title">{chaosCorner.title}</h2>
        <p className="game-subtitle">{chaosCorner.subtitle}</p>

        {/* A. Random Momo Fact Generator */}
        <div className="chaos-fact-box">
          <p className="chaos-fact-text">“{chaosCorner.facts[factIdx]}”</p>
          <div className="chaos-btn-row">
            <button
              type="button"
              className="primary-glow-btn"
              onClick={handleNextFact}
            >
              <Dice5 size={17} />
              <span>{chaosCorner.factButtonText}</span>
            </button>

            <button
              type="button"
              className="secondary-glass-btn"
              onClick={handleRandomSurprise}
            >
              <Sparkles size={16} />
              <span>{chaosCorner.surpriseButtonText}</span>
            </button>
          </div>
          <p className="chaos-surprise-status" role="status">
            {surpriseText}
          </p>
        </div>

        {/* B. Collectible Momo Achievement Badges */}
        <div className="badges-section">
          <div className="badges-heading">
            <Trophy size={14} />
            <span>
              Momo Achievement Badges ({unlockedBadges.length}/
              {chaosCorner.badges.length})
            </span>
          </div>
          <div className="badges-grid">
            {chaosCorner.badges.map((badge) => {
              const unlocked = unlockedBadges.includes(badge.id);
              return (
                <button
                  key={badge.id}
                  type="button"
                  className={`badge-card ${unlocked ? "is-unlocked" : ""}`}
                  onClick={() => toggleBadge(badge.id)}
                >
                  <span className="badge-icon">{badge.icon}</span>
                  <span className="badge-title">{badge.title}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="chaos-continue">
          <button
            type="button"
            className="primary-glow-btn"
            onClick={onContinue}
          >
            <span>{chaosCorner.buttonText}</span>
            <ArrowRight size={17} />
          </button>
        </div>
      </div>
    </section>
  );
}
