import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  Mail,
  Pause,
  Play,
  Sparkles,
} from "lucide-react";
import { birthdayConfig } from "../config/birthdayConfig";
import { audioEngine } from "../utils/audioEngine";

function CardDecorations({ styleType }) {
  if (styleType === "floral") {
    return (
      <>
        <svg
          className="card-floral-corner top-left"
          viewBox="0 0 80 80"
          aria-hidden="true"
        >
          <g fill="none" stroke="currentColor" strokeWidth="1.2">
            <path d="M10 70 C14 42, 30 22, 62 12" opacity="0.55" />
            <circle cx="24" cy="36" r="6" fill="#f7c5d8" fillOpacity="0.45" />
            <circle cx="38" cy="22" r="5" fill="#d6c4f5" fillOpacity="0.5" />
            <circle cx="18" cy="22" r="4" fill="#f4d58d" fillOpacity="0.55" />
          </g>
        </svg>
        <svg
          className="card-floral-corner bottom-right"
          viewBox="0 0 80 80"
          aria-hidden="true"
        >
          <g fill="none" stroke="currentColor" strokeWidth="1.2">
            <path d="M10 70 C14 42, 30 22, 62 12" opacity="0.55" />
            <circle cx="24" cy="36" r="6" fill="#f7c5d8" fillOpacity="0.45" />
            <circle cx="38" cy="22" r="5" fill="#d6c4f5" fillOpacity="0.5" />
            <circle cx="18" cy="22" r="4" fill="#f4d58d" fillOpacity="0.55" />
          </g>
        </svg>
      </>
    );
  }

  if (styleType === "hearts") {
    return (
      <div className="card-floating-hearts" aria-hidden="true">
        <Heart className="mini-heart h1" size={16} />
        <Heart className="mini-heart h2" size={12} />
        <Heart className="mini-heart h3" size={14} />
      </div>
    );
  }

  if (styleType === "letter") {
    return (
      <div className="wax-seal" aria-hidden="true">
        <Heart size={13} fill="currentColor" />
      </div>
    );
  }

  if (styleType === "envelope") {
    return (
      <div className="envelope-flap" aria-hidden="true">
        <Mail size={14} className="envelope-badge-icon" />
      </div>
    );
  }

  if (styleType === "handwritten") {
    return <div className="washi-tape" aria-hidden="true" />;
  }

  if (styleType === "gold") {
    return (
      <div className="gold-corner-marks" aria-hidden="true">
        <Sparkles size={14} className="gold-sparkle" />
      </div>
    );
  }

  return null;
}

export default function LoveCardsDeck({ onComplete }) {
  const {
    cards,
    eyebrow,
    personalDetail,
    autoAdvanceSeconds,
    transitionBeat,
    finishButtonText,
  } = birthdayConfig.cardsSection;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [progressPct, setProgressPct] = useState(0);

  const cardRef = useRef(null);
  const touchStartRef = useRef({ x: 0, y: 0 });
  const total = cards.length;
  const currentCard = cards[currentIndex];
  const remaining = total - 1 - currentIndex;
  const isLastCard = currentIndex === total - 1;

  const goToIndex = useCallback(
    (nextIdx, dir) => {
      if (nextIdx < 0 || nextIdx >= total || nextIdx === currentIndex) return;
      setDirection(dir);
      setCurrentIndex(nextIdx);
      setProgressPct(0);
      audioEngine.playCardTurn();
    },
    [currentIndex, total]
  );

  const handleNext = useCallback(() => {
    if (currentIndex < total - 1) {
      goToIndex(currentIndex + 1, 1);
    }
  }, [currentIndex, total, goToIndex]);

  const handlePrev = useCallback(() => {
    if (currentIndex > 0) {
      goToIndex(currentIndex - 1, -1);
    }
  }, [currentIndex, goToIndex]);

  // 3D GSAP card entrance animation on index change
  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;

    gsap.killTweensOf(el);
    gsap.fromTo(
      el,
      {
        opacity: 0,
        x: direction * 54,
        rotateY: direction * 15,
        scale: 0.94,
      },
      {
        opacity: 1,
        x: 0,
        rotateY: 0,
        rotateX: 0,
        scale: 1,
        duration: 0.62,
        ease: "power3.out",
      }
    );
  }, [currentIndex, direction]);

  // Comfortable auto-progression timer
  useEffect(() => {
    if (!isAutoPlaying || isLastCard) {
      return;
    }

    const durationMs = (autoAdvanceSeconds || 9) * 1000;
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now) => {
      const elapsed = now - startTime;
      const pct = Math.min((elapsed / durationMs) * 100, 100);
      setProgressPct(pct);

      if (elapsed >= durationMs) {
        goToIndex(currentIndex + 1, 1);
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isAutoPlaying, isLastCard, currentIndex, autoAdvanceSeconds, goToIndex]);

  const displayedProgress = isLastCard ? 100 : isAutoPlaying ? progressPct : 0;

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "ArrowRight") handleNext();
      else if (e.key === "ArrowLeft") handlePrev();
      else if (e.key === " ") {
        e.preventDefault();
        setIsAutoPlaying((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleNext, handlePrev]);

  // Mobile swipe handlers
  const handleTouchStart = (e) => {
    const touch = e.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e) => {
    const touch = e.changedTouches[0];
    const dx = touch.clientX - touchStartRef.current.x;
    const dy = touch.clientY - touchStartRef.current.y;

    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) handleNext();
      else handlePrev();
    }
  };

  // Subtle 3D desktop card tilt
  const handleCardPointerMove = (e) => {
    if (e.pointerType === "touch") return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;

    gsap.to(el, {
      rotateY: nx * 6,
      rotateX: -ny * 5,
      duration: 0.35,
      ease: "power2.out",
      overwrite: "auto",
    });
  };

  const handleCardPointerLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    gsap.to(el, {
      rotateY: 0,
      rotateX: 0,
      duration: 0.5,
      ease: "power3.out",
      overwrite: "auto",
    });
  };

  return (
    <section
      className="scene-overlay cards-overlay"
      aria-label="Birthday Love Message Cards"
    >
      <div className="cards-header">
        <span className="eyebrow-tag">{eyebrow}</span>
        <p className="cards-personal-detail">{personalDetail}</p>
        <div className="cards-counter">
          <span>
            Note {currentIndex + 1} of {total}
          </span>
          <span className="counter-dot" aria-hidden="true">
            •
          </span>
          <span>
            {remaining === 0
              ? "Final Note ❤️"
              : `${remaining} ${remaining === 1 ? "note" : "notes"} left`}
          </span>
        </div>
      </div>

      {/* Card Stage */}
      <div
        className="card-stage-perspective"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <article
          ref={cardRef}
          onPointerMove={handleCardPointerMove}
          onPointerLeave={handleCardPointerLeave}
          className={`love-card style-${currentCard.style}`}
        >
          <CardDecorations styleType={currentCard.style} />

          <div className="love-card-top">
            <span className="card-tag">{currentCard.tag}</span>
            <span className="card-number">
              #{String(currentCard.id).padStart(2, "0")}
            </span>
          </div>

          <div className="love-card-body">
            <p className="love-card-text">“{currentCard.message}”</p>
          </div>

          <div className="love-card-bottom">
            <div className="auto-progress-track" aria-hidden="true">
              <div
                className="auto-progress-fill"
                style={{ width: `${displayedProgress}%` }}
              />
            </div>
            <span className="swipe-hint">Swipe or use arrows</span>
          </div>
        </article>
      </div>

      {/* Controls */}
      <div className="cards-controls-wrap">
        <div className="cards-controls">
          <button
            type="button"
            className="icon-circle-btn"
            onClick={handlePrev}
            disabled={currentIndex === 0}
            aria-label="Previous message card"
          >
            <ChevronLeft size={20} />
          </button>

          <button
            type="button"
            className="pill-control-btn"
            onClick={() => setIsAutoPlaying((p) => !p)}
            aria-label={isAutoPlaying ? "Pause auto-play" : "Resume auto-play"}
          >
            {isAutoPlaying ? <Pause size={15} /> : <Play size={15} />}
            <span>{isAutoPlaying ? "Pause" : "Resume"}</span>
          </button>

          <button
            type="button"
            className="icon-circle-btn"
            onClick={handleNext}
            disabled={isLastCard}
            aria-label="Next message card"
          >
            <ChevronRight size={20} />
          </button>
        </div>

        {/* Compact progress segments */}
        <div className="card-dots-bar" role="tablist" aria-label="Jump to card">
          {cards.map((card, idx) => (
            <button
              key={card.id}
              type="button"
              role="tab"
              aria-selected={idx === currentIndex}
              aria-label={`Card ${idx + 1}`}
              className={`card-dot-seg ${idx === currentIndex ? "is-active" : ""} ${
                idx < currentIndex ? "is-seen" : ""
              }`}
              onClick={() =>
                goToIndex(idx, idx >= currentIndex ? 1 : -1)
              }
            />
          ))}
        </div>

        {isLastCard ? (
          <div className="cards-complete-cta">
            <p className="personal-whisper">{transitionBeat}</p>
            <button
              type="button"
              className="primary-glow-btn"
              onClick={onComplete}
            >
              <span>{finishButtonText}</span>
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="subtle-skip-link"
            onClick={onComplete}
          >
            Continue to Little Universe 🌌 →
          </button>
        )}
      </div>
    </section>
  );
}
