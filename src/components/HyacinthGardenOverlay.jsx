import { useState } from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import { birthdayConfig } from "../config/birthdayConfig";
import { audioEngine } from "../utils/audioEngine";

export default function HyacinthGardenOverlay({
  charmUnlocked,
  onBloom,
  onUnlockCharm,
  onContinue,
}) {
  const { hyacinthGarden } = birthdayConfig;
  const [discovered, setDiscovered] = useState([]);
  const [activeBloom, setActiveBloom] = useState(null);

  const handleBloomTap = (bloom) => {
    setActiveBloom(bloom);
    onBloom(bloom.id);
    audioEngine.playFlowerBloom(bloom.id);

    if (!discovered.includes(bloom.id)) {
      const next = [...discovered, bloom.id];
      setDiscovered(next);
      if (next.length >= hyacinthGarden.unlockGoal && !charmUnlocked) {
        onUnlockCharm();
        audioEngine.playSuccessFanfare();
      }
    }
  };

  return (
    <section
      className="scene-overlay garden-overlay"
      aria-label="The Blue and White Hyacinth Garden"
    >
      <div className="garden-panel">
        <span className="eyebrow-tag">{hyacinthGarden.eyebrow}</span>
        <h2 className="game-title">{hyacinthGarden.title}</h2>
        <p className="game-subtitle">{hyacinthGarden.subtitle}</p>

        <div className="game-hud-row">
          <div className="hud-pill">
            <span>
              🪻 Hyacinths Bloomed: <strong>{discovered.length}</strong> /{" "}
              {hyacinthGarden.unlockGoal}
            </span>
          </div>
          {charmUnlocked && (
            <div className="hud-pill is-gold">
              <span>{hyacinthGarden.unlockedText}</span>
            </div>
          )}
        </div>

        {/* Interactive Hyacinth Garden Bed with Fireflies & Water Reflection */}
        <div className="hyacinth-bed">
          <div className="garden-fireflies" aria-hidden="true">
            <span className="firefly f1" />
            <span className="firefly f2" />
            <span className="firefly f3" />
            <span className="firefly f4" />
          </div>

          <div className="hyacinth-grid">
            {hyacinthGarden.blooms.map((bloom) => {
              const isFound = discovered.includes(bloom.id);
              const isSelected = activeBloom?.id === bloom.id;
              return (
                <button
                  key={bloom.id}
                  type="button"
                  className={`hyacinth-stem-btn type-${bloom.type} ${
                    isFound ? "is-bloomed" : ""
                  } ${isSelected ? "is-selected" : ""}`}
                  aria-pressed={isFound}
                  onClick={() => handleBloomTap(bloom)}
                >
                  <img
                    className="hyacinth-spike"
                    src={import.meta.env.BASE_URL + "visuals/hyacinth-" + (bloom.type === "blue" ? "blue" : "pearl") + ".webp"}
                    alt=""
                    width="192"
                    height="288"
                  />
                  <span className="hyacinth-label">{bloom.title}</span>
                </button>
              );
            })}
          </div>

          <div className="garden-water-reflection" aria-hidden="true" />
        </div>

        {activeBloom && (
          <div className="garden-note-card" role="status">
            <Sparkles size={15} />
            <p>“{activeBloom.note}”</p>
          </div>
        )}

        <div className="garden-cta">
          <button
            type="button"
            className="primary-glow-btn"
            onClick={onContinue}
          >
            <span>{hyacinthGarden.buttonText}</span>
            <ArrowRight size={17} />
          </button>
        </div>
      </div>
    </section>
  );
}
