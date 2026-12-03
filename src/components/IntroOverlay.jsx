import { useEffect, useRef } from "react";
import gsap from "gsap";
import { Gift } from "lucide-react";
import { birthdayConfig } from "../config/birthdayConfig";

export default function IntroOverlay({ onOpenGift, isOpening }) {
  const containerRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".intro-animate",
        { y: 22, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1.0,
          stagger: 0.18,
          ease: "power3.out",
          delay: 0.15,
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={containerRef}
      className={`scene-overlay intro-overlay ${isOpening ? "is-exiting" : ""}`}
      aria-label="Birthday Gift Introduction"
    >
      <div className="intro-header intro-animate">
        <span className="eyebrow-tag">For {birthdayConfig.recipient.name}</span>
        <h1 className="intro-title">{birthdayConfig.intro.eyebrow}</h1>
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
        </button>
      </div>
    </section>
  );
}
