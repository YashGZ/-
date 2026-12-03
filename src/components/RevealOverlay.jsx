import { useEffect, useMemo, useRef } from "react";
import gsap from "gsap";
import { ArrowRight, CalendarHeart, Heart } from "lucide-react";
import { birthdayConfig } from "../config/birthdayConfig";
import { getBirthdayCountdownInfo } from "../utils/dateUtils";

export default function RevealOverlay({ onContinue }) {
  const containerRef = useRef(null);
  const nameChars = Array.from(birthdayConfig.reveal.highlightName);
  const birthdayInfo = useMemo(() => getBirthdayCountdownInfo(), []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.fromTo(
        ".reveal-beat",
        { y: 16, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.85, delay: 0.15 }
      )
        .fromTo(
          ".reveal-date-pill",
          { y: 14, opacity: 0, scale: 0.94 },
          { y: 0, opacity: 1, scale: 1, duration: 0.7 },
          "-=0.45"
        )
        .fromTo(
          ".reveal-greeting",
          { y: 20, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.8 },
          "-=0.4"
        )
        .fromTo(
          ".reveal-char",
          { y: 34, opacity: 0, scale: 0.82 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.72,
            stagger: 0.065,
            ease: "back.out(1.6)",
          },
          "-=0.35"
        )
        .fromTo(
          ".reveal-subtitle",
          { y: 16, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.8, stagger: 0.15 },
          "-=0.25"
        )
        .fromTo(
          ".reveal-cta",
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.7 },
          "-=0.3"
        );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={containerRef}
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
