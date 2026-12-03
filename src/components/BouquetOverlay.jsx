import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import confetti from "canvas-confetti";
import { ArrowRight, RotateCcw, Sparkles } from "lucide-react";
import { birthdayConfig } from "../config/birthdayConfig";
import { audioEngine } from "../utils/audioEngine";

export default function BouquetOverlay({
  onBouquetAction,
  bouquetFinished,
  charmUnlocked,
  onSetFinished,
  onContinue,
}) {
  const { bouquet } = birthdayConfig;
  const [hasStarted, setHasStarted] = useState(false);
  const [flowerCount, setFlowerCount] = useState(0);
  const containerRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".bouquet-enter",
        { y: 18, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.85, stagger: 0.14, ease: "power3.out" }
      );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (!bouquetFinished) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".bouquet-reveal-msg",
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          stagger: 0.22,
          ease: "power3.out",
          delay: 0.15,
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, [bouquetFinished]);

  const handleStartBuilder = () => {
    setHasStarted(true);
    audioEngine.playFlowerBloom(0);
  };

  const handleAddFlower = (flowerId) => {
    if (bouquetFinished || flowerCount >= bouquet.maxFlowers) return;
    if (!hasStarted) setHasStarted(true);

    const nextCount = flowerCount + 1;
    setFlowerCount(nextCount);
    audioEngine.playFlowerBloom(nextCount);
    onBouquetAction({ type: "add", flowerType: flowerId });
  };

  const handleFinishBouquet = () => {
    if (flowerCount === 0 || bouquetFinished) return;
    onBouquetAction({ type: "finish" });
    onSetFinished(true);
    audioEngine.playStoryChime();

    const reducedMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    )?.matches;

    if (!reducedMotion) {
      confetti({
        particleCount: 55,
        spread: 75,
        origin: { x: 0.5, y: 0.58 },
        colors: ["#bae6fd", "#ffffff", "#93c5fd", "#f4d58d"],
      });
    }
  };

  const handleReplayBouquet = () => {
    setFlowerCount(0);
    setHasStarted(true);
    onSetFinished(false);
    onBouquetAction({ type: "reset" });
    audioEngine.playCardTurn();
  };

  return (
    <section
      ref={containerRef}
      className="scene-overlay bouquet-overlay"
      aria-label="Interactive 3D Flower Bouquet"
    >
      <div className="bouquet-header bouquet-enter">
        <span className="eyebrow-tag">{bouquet.eyebrow}</span>
        <h2 className="bouquet-title">
          {bouquetFinished ? bouquet.finishedTitle : bouquet.title}
        </h2>
        {charmUnlocked && !bouquetFinished && (
          <p className="bouquet-charm-badge">
            ✨ Silver Star Garden Charm attached to your vase!
          </p>
        )}
        {!bouquetFinished && hasStarted && (
          <p className="bouquet-subtitle">
            {flowerCount >= bouquet.maxFlowers
              ? "Your vase is brimming with blooms — tie the ribbon to finish!"
              : `${bouquet.promptHint} (${flowerCount}/${bouquet.maxFlowers})`}
          </p>
        )}
      </div>

      {/* Center spacer so the 3D vase & blooming flowers stay unobscured */}
      <div className="bouquet-stage-window" aria-hidden="true" />

      <div className="bouquet-footer bouquet-enter">
        {!hasStarted && !bouquetFinished && (
          <button
            type="button"
            className="primary-glow-btn"
            onClick={handleStartBuilder}
          >
            <span>{bouquet.startButtonText}</span>
          </button>
        )}

        {hasStarted && !bouquetFinished && (
          <div className="bouquet-builder-panel">
            <div className="flower-picker-grid" role="group" aria-label="Choose flowers">
              {bouquet.flowerChoices.map((flower) => (
                <button
                  key={flower.id}
                  type="button"
                  className="flower-choice-btn"
                  onClick={() => handleAddFlower(flower.id)}
                  disabled={flowerCount >= bouquet.maxFlowers}
                >
                  <span className="flower-emoji" aria-hidden="true">
                    {flower.emoji}
                  </span>
                  <span className="flower-label">{flower.label}</span>
                </button>
              ))}
            </div>

            <div className="bouquet-builder-actions">
              <button
                type="button"
                className="primary-glow-btn"
                onClick={handleFinishBouquet}
                disabled={flowerCount === 0}
              >
                <Sparkles size={17} />
                <span>{bouquet.completeButtonText}</span>
              </button>
            </div>
          </div>
        )}

        {bouquetFinished && (
          <div className="bouquet-complete-panel">
            <p className="bouquet-msg-primary bouquet-reveal-msg">
              {bouquet.finishedMessagePrimary}
            </p>
            <p className="bouquet-msg-secondary bouquet-reveal-msg">
              {bouquet.finishedMessageSecondary}
            </p>

            <div className="bouquet-complete-actions bouquet-reveal-msg">
              <button
                type="button"
                className="secondary-glass-btn"
                onClick={handleReplayBouquet}
              >
                <RotateCcw size={15} />
                <span>{bouquet.replayButtonText}</span>
              </button>

              <button
                type="button"
                className="primary-glow-btn"
                onClick={onContinue}
              >
                <span>{bouquet.continueButtonText}</span>
                <ArrowRight size={17} />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
