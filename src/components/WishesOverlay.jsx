import { useState } from "react";
import { ArrowRight, Flower2, Heart, Sparkles, Star } from "lucide-react";
import { birthdayConfig } from "../config/birthdayConfig";
import { audioEngine } from "../utils/audioEngine";

function WishIcon({ styleType }) {
  if (styleType === "star") return <Star size={14} fill="currentColor" />;
  if (styleType === "flower") return <Flower2 size={14} />;
  if (styleType === "ribbon") return <Heart size={14} fill="currentColor" />;
  return <Sparkles size={14} />;
}

export default function WishesOverlay({ onContinue }) {
  const { wishesSection } = birthdayConfig;
  const [activeWishId, setActiveWishId] = useState(wishesSection.wishes[0].id);

  const selectedWish =
    wishesSection.wishes.find((w) => w.id === activeWishId) ||
    wishesSection.wishes[0];

  const handleSelectWish = (id) => {
    setActiveWishId(id);
    audioEngine.playCardTurn();
  };

  return (
    <section
      className="scene-overlay wishes-overlay"
      aria-label="16 Wishes for My Momo"
    >
      <div className="wishes-panel">
        <div className="wishes-head">
          <span className="eyebrow-tag">{wishesSection.eyebrow}</span>
          <h2 className="game-title">{wishesSection.title}</h2>
          <p className="game-subtitle">{wishesSection.subtitle}</p>
        </div>

        {/* Highlighted Selected Wish */}
        <div className={`wish-spotlight wish-style-${selectedWish.style}`}>
          <span className="wish-spotlight-num">
            Wish {String(selectedWish.id).padStart(2, "0")} / 16
          </span>
          <p className="wish-spotlight-text">“{selectedWish.text}”</p>
        </div>

        {/* 16 Visually Varied Mini Cards */}
        <div className="wishes-grid">
          {wishesSection.wishes.map((wish) => (
            <button
              key={wish.id}
              type="button"
              className={`wish-tile wish-style-${wish.style} ${
                wish.id === activeWishId ? "is-active" : ""
              }`}
              onClick={() => handleSelectWish(wish.id)}
            >
              <span className="wish-tile-head">
                <WishIcon styleType={wish.style} />
                <span>#{wish.id}</span>
              </span>
              <span className="wish-tile-preview">{wish.text}</span>
            </button>
          ))}
        </div>

        <div className="wishes-cta">
          <button
            type="button"
            className="primary-glow-btn"
            onClick={onContinue}
          >
            <span>{wishesSection.buttonText}</span>
            <ArrowRight size={17} />
          </button>
        </div>
      </div>
    </section>
  );
}
