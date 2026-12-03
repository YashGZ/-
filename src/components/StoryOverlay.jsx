import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ArrowDown, ArrowRight, Heart, Sparkles } from "lucide-react";
import { birthdayConfig } from "../config/birthdayConfig";
import { audioEngine } from "../utils/audioEngine";

export default function StoryOverlay({ onContinue }) {
  const containerRef = useRef(null);
  const { story } = birthdayConfig;

  useEffect(() => {
    audioEngine.playStoryChime();

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      tl.fromTo(
        ".story-fade",
        { y: 18, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.85, stagger: 0.14, delay: 0.12 }
      )
        .fromTo(
          ".story-connector-line",
          { scaleY: 0 },
          { scaleY: 1, duration: 1.0, ease: "power2.inOut" },
          "-=0.45"
        )
        .fromTo(
          ".story-star-left",
          { x: -64, opacity: 0 },
          { x: 0, opacity: 1, duration: 1.15 },
          "-=0.9"
        )
        .fromTo(
          ".story-star-right",
          { x: 64, opacity: 0 },
          { x: 0, opacity: 1, duration: 1.15 },
          "<"
        )
        .fromTo(
          ".story-heart-node",
          { scale: 0.3, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.7, ease: "back.out(1.7)" },
          "-=0.25"
        );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={containerRef}
      className="scene-overlay story-overlay"
      aria-label="Our First Birthday Together — 27 April to 5 December"
    >
      <div className="story-panel">
        <h1 className="story-title story-fade">{story.title}</h1>

        {/* Twin-Star Convergence Visual */}
        <div className="story-stars-meet" aria-hidden="true">
          <span className="story-star story-star-left">
            <Sparkles size={14} />
          </span>
          <span className="story-heart-node">
            <Heart size={16} fill="currentColor" />
          </span>
          <span className="story-star story-star-right">
            <Sparkles size={14} />
          </span>
        </div>

        {/* Animated Timeline: 27 APRIL -> 5 DECEMBER */}
        <div className="story-timeline-vertical story-fade">
          <div className="timeline-milestone">
            <div className="story-date-badge">{story.dateStart}</div>
            <p className="story-subtitle">{story.dateStartCaption}</p>
          </div>

          <div className="story-connector" aria-hidden="true">
            <div className="story-connector-line" />
            <ArrowDown size={16} className="story-connector-arrow" />
          </div>

          <div className="timeline-milestone">
            <div className="story-date-badge is-birthday">{story.dateEnd}</div>
            <p className="story-subtitle">{story.dateEndCaption}</p>
          </div>
        </div>

        <div className="story-paragraphs story-fade">
          {story.paragraphs.map((line, i) => (
            <p key={i} className="story-message">
              {line}
            </p>
          ))}
        </div>

        <div className="story-cta story-fade">
          <button
            type="button"
            className="primary-glow-btn"
            onClick={onContinue}
          >
            <span>{story.buttonText}</span>
            <ArrowRight size={17} />
          </button>
        </div>
      </div>
    </section>
  );
}
