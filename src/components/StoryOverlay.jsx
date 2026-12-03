import { useEffect } from "react";
import { ArrowDown, ArrowRight, Heart, Sparkles } from "lucide-react";
import { birthdayConfig } from "../config/birthdayConfig";
import { audioEngine } from "../utils/audioEngine";

export default function StoryOverlay({ onContinue }) {
  const { story } = birthdayConfig;

  useEffect(() => {
    audioEngine.playStoryChime();
  }, []);

  return (
    <section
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
