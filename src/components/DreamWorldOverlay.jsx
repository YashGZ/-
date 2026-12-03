import { useState } from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import { birthdayConfig } from "../config/birthdayConfig";
import { audioEngine } from "../utils/audioEngine";

export default function DreamWorldOverlay({ onContinue, onDiscoverSecret }) {
  const { dreamWorld } = birthdayConfig;
  const [revealedIdx, setRevealedIdx] = useState(null);

  const handleFlowerTap = (idx) => {
    setRevealedIdx(idx);
    audioEngine.playFlowerBloom(idx);
    if (onDiscoverSecret) onDiscoverSecret();
  };

  return (
    <section
      className="scene-overlay dreamworld-overlay"
      aria-label="Anime-Inspired Dream World"
    >
      <div className="dream-header">
        <span className="eyebrow-tag">{dreamWorld.eyebrow}</span>
        <h2 className="dream-title">{dreamWorld.title}</h2>
        <p className="dream-message">“{dreamWorld.message}”</p>
        <p className="dream-hint">{dreamWorld.subHint}</p>
      </div>

      {/* Center spacer so the glowing moon, shooting stars & 3D butterflies shine */}
      <div className="dream-stage-window">
        {revealedIdx !== null && (
          <div className="dream-secret-toast" role="status">
            <Sparkles size={15} />
            <span>{dreamWorld.secrets[revealedIdx]}</span>
          </div>
        )}
      </div>

      {/* Interactive White Flowers along the moonlit garden edge */}
      <div className="dream-bottom-wrap">
        <div className="dream-white-flowers" role="group" aria-label="White Garden Blossoms">
          {dreamWorld.secrets.map((_, idx) => (
            <button
              key={idx}
              type="button"
              className={`dream-flower-chip ${revealedIdx === idx ? "is-open" : ""}`}
              onClick={() => handleFlowerTap(idx)}
              aria-label={`Tap white blossom ${idx + 1}`}
            >
              <span>🤍</span>
              <span className="flower-chip-text">Blossom {idx + 1}</span>
            </button>
          ))}
        </div>

        <button type="button" className="primary-glow-btn" onClick={onContinue}>
          <span>{dreamWorld.buttonText}</span>
          <ArrowRight size={17} />
        </button>
      </div>
    </section>
  );
}
