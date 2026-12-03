import { useEffect, useRef } from "react";
import gsap from "gsap";
import { RotateCcw, Heart, Map } from "lucide-react";
import { birthdayConfig } from "../config/birthdayConfig";

export default function FinaleOverlay({ onReplay, onOpenChapters }) {
  const containerRef = useRef(null);
  const { finale } = birthdayConfig;

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".finale-animate",
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1.05,
          stagger: 0.3,
          ease: "power3.out",
          delay: 0.25,
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={containerRef}
      className="scene-overlay finale-overlay"
      aria-label="Grand Finale Birthday Message"
    >
      <div className="finale-panel">
        <span className="finale-date-badge finale-animate">
          {finale.dateBadge}
        </span>
        <h1 className="finale-name finale-animate">{finale.name}</h1>

        <p className="finale-salutation finale-animate">{finale.salutation}</p>

        <div className="finale-paragraphs">
          {finale.paragraphs.map((text, idx) => (
            <p key={idx} className="finale-paragraph finale-animate">
              {text}
            </p>
          ))}
        </div>

        <div className="finale-closing finale-animate">
          <p className="finale-love">{finale.closingLove}</p>
          <p className="finale-birthday">
            <Heart size={15} className="inline-heart" fill="currentColor" />{" "}
            {finale.closingBirthday}
          </p>
        </div>

        <div className="finale-actions finale-animate">
          <button
            type="button"
            className="secondary-glass-btn"
            onClick={onOpenChapters}
          >
            <Map size={16} />
            <span>Revisit Chapters</span>
          </button>

          <button
            type="button"
            className="primary-glow-btn"
            onClick={onReplay}
          >
            <RotateCcw size={16} />
            <span>{finale.replayButtonText}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
