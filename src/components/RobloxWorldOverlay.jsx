import { useState } from "react";
import { ArrowRight, Sparkles, Star } from "lucide-react";
import { birthdayConfig } from "../config/birthdayConfig";

export default function RobloxWorldOverlay({
  collectedStars,
  onContinue,
}) {
  const { roblox } = birthdayConfig;
  const [peekSecret, setPeekSecret] = useState(false);
  const totalStars = 5;
  const foundAll = collectedStars.length >= totalStars;
  const showSecret = foundAll || peekSecret;

  return (
    <section
      className="scene-overlay roblox-overlay"
      aria-label="A Little Roblox World"
    >
      <div className="roblox-header">
        <span className="eyebrow-tag">{roblox.eyebrow}</span>
        <h2 className="game-title">{roblox.title}</h2>
        <p className="game-subtitle">{roblox.subtitle}</p>

        <div className="game-hud-row">
          <div className="hud-pill">
            <Star size={14} fill="currentColor" />
            <span>
              Stars Collected: <strong>{collectedStars.length}</strong> /{" "}
              {totalStars}
            </span>
          </div>
          <div className="hud-pill">
            <span>🧱 {roblox.avatarPlaceholderLabel}</span>
          </div>
        </div>
      </div>

      {/* Center spacer so the 3D floating block islands & stars can be tapped freely */}
      <div className="roblox-stage-window" aria-hidden="true" />

      <div className="roblox-footer">
        {showSecret ? (
          <div className="roblox-secret-card" role="status">
            <Sparkles size={16} />
            <p>“{roblox.hiddenMessage}”</p>
          </div>
        ) : (
          <button
            type="button"
            className="subtle-skip-link"
            onClick={() => setPeekSecret(true)}
          >
            Tap stars on the islands — or peek at the secret note ✨
          </button>
        )}

        <button type="button" className="primary-glow-btn" onClick={onContinue}>
          <span>{roblox.buttonText}</span>
          <ArrowRight size={17} />
        </button>
      </div>
    </section>
  );
}
