import { useMemo } from "react";
import { ArrowRight, CalendarHeart, Heart } from "lucide-react";
import { birthdayConfig } from "../config/birthdayConfig";
import { getBirthdayCountdownInfo } from "../utils/dateUtils";

export default function RevealOverlay({ onContinue }) {
  const nameChars = Array.from(birthdayConfig.reveal.highlightName);
  const birthdayInfo = useMemo(() => getBirthdayCountdownInfo(), []);

  return (
    <section
      className="scene-overlay reveal-overlay"
      aria-label="Birthday Name Reveal"
    >
      <div className="reveal-card-panel">
        <p className="personal-whisper reveal-beat">
          {birthdayConfig.reveal.personalBeat}
        </p>

        <div className="reveal-date-pill">
          <CalendarHeart size={14} />
          <span>{birthdayInfo.statusText}</span>
        </div>

        <h2 className="reveal-greeting">{birthdayConfig.reveal.greeting}</h2>

        <h1 className="reveal-name" aria-label={birthdayConfig.reveal.highlightName}>
          {nameChars.map((char, idx) => (
            <span
              style={{ "--char-index": idx }}
              key={`${char}-${idx}`}
              className={`reveal-char ${char === " " ? "is-space" : ""}`}
            >
              {char === " " ? "\u00A0" : char}
            </span>
          ))}
        </h1>

        <p className="reveal-subtitle">{birthdayConfig.reveal.subtitle}</p>
        <p className="reveal-extra-line reveal-subtitle">
          {birthdayConfig.reveal.extraLine}
        </p>

        <div className="reveal-cta">
          <button
            type="button"
            className="primary-glow-btn"
            onClick={onContinue}
          >
            <Heart size={17} />
            <span>{birthdayConfig.reveal.buttonText}</span>
            <ArrowRight size={17} />
          </button>
        </div>
      </div>
    </section>
  );
}
