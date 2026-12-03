import { ArrowUpRight, Gift, Sparkles } from "lucide-react";
import { birthdayConfig } from "../config/birthdayConfig";

export default function IntroOverlay({ onOpenGift, isOpening }) {
  const [title, ending] = birthdayConfig.intro.eyebrow.split(/(?=incredibly special)/);

  return (
    <section
      className={`scene-overlay intro-overlay ${isOpening ? "is-exiting" : ""}`}
      aria-label="Birthday Gift Introduction"
    >
      <div className="intro-header intro-animate">
        <span className="eyebrow-tag intro-dedication"><Sparkles size={14} /> For {birthdayConfig.recipient.name}</span>
        <h1 className="intro-title">
          {title}
          {ending && <em>{ending}</em>}
        </h1>
        <p className="intro-subnote">{birthdayConfig.intro.subNote}</p>
      </div>

      {/* Center spacer so the interactive 3D gift box stays completely unobstructed */}
      <div className="intro-stage-window" aria-hidden="true" />

      <div className="intro-footer intro-animate">
        <p className="intro-hint">{birthdayConfig.intro.hint}</p>
        <button
          type="button"
          className="primary-glow-btn"
          onClick={onOpenGift}
          disabled={isOpening}
        >
          <Gift size={18} />
          <span>{birthdayConfig.intro.buttonText}</span>
          <ArrowUpRight size={16} className="intro-button-arrow" />
        </button>
      </div>
    </section>
  );
}
