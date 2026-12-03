import { useEffect, useRef, useState } from "react";
import confetti from "canvas-confetti";
import { ArrowRight, RotateCcw } from "lucide-react";
import { birthdayConfig } from "../config/birthdayConfig";
import { audioEngine } from "../utils/audioEngine";

function createShuffledDeck(pairs) {
  const deck = [...pairs, ...pairs].map((item, idx) => ({
    uid: `${item.id}-${idx}-${Math.random()}`,
    pairId: item.id,
    symbol: item.symbol,
    label: item.label,
  }));
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export default function MemoryGameOverlay({ onContinue }) {
  const { memoryGame } = birthdayConfig;
  const [cards, setCards] = useState(() => createShuffledDeck(memoryGame.pairs));
  const [flippedIndices, setFlippedIndices] = useState([]);
  const [matchedIds, setMatchedIds] = useState([]);
  const [moves, setMoves] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const flipTimer = useRef(null);
  useEffect(() => () => clearTimeout(flipTimer.current), []);

  const won = matchedIds.length === memoryGame.pairs.length;

  useEffect(() => {
    if (won) {
      audioEngine.playSuccessFanfare();
      confetti({
        disableForReducedMotion: true,
        particleCount: 75,
        spread: 85,
        origin: { x: 0.5, y: 0.55 },
        colors: ["#bae6fd", "#ffffff", "#60a5fa", "#f4d58d"],
      });
    }
  }, [won]);

  const handleCardClick = (idx) => {
    if (isLocked || won) return;
    if (flippedIndices.includes(idx)) return;
    if (matchedIds.includes(cards[idx].pairId)) return;

    const nextFlipped = [...flippedIndices, idx];
    setFlippedIndices(nextFlipped);
    audioEngine.playCardTurn();

    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1);
      const [firstIdx, secondIdx] = nextFlipped;
      const firstCard = cards[firstIdx];
      const secondCard = cards[secondIdx];

      if (firstCard.pairId === secondCard.pairId) {
        setMatchedIds((prev) => [...prev, firstCard.pairId]);
        setFlippedIndices([]);
        audioEngine.playButterflyCatch(matchedIds.length + 1);
      } else {
        setIsLocked(true);
        flipTimer.current = setTimeout(() => {
          setFlippedIndices([]);
          setIsLocked(false);
        }, 720);
      }
    }
  };

  const handleRestart = () => {
    clearTimeout(flipTimer.current);
    setCards(createShuffledDeck(memoryGame.pairs));
    setFlippedIndices([]);
    setMatchedIds([]);
    setMoves(0);
    setIsLocked(false);
  };

  return (
    <section
      className="scene-overlay memory-overlay"
      aria-label="Momo's Little Memory Game"
    >
      <div className="memory-panel">
        <span className="eyebrow-tag">{memoryGame.eyebrow}</span>
        <h2 className="game-title">{memoryGame.title}</h2>
        <p className="game-subtitle">{memoryGame.instructions}</p>

        <div className="game-hud-row">
          <div className="hud-pill">
            <span>
              Pairs: <strong>{matchedIds.length}</strong> /{" "}
              {memoryGame.pairs.length}
            </span>
          </div>
          <div className="hud-pill">
            <span>
              Moves: <strong>{moves}</strong>
            </span>
          </div>
          <button
            type="button"
            className="pill-control-btn"
            onClick={handleRestart}
          >
            <RotateCcw size={14} />
            <span>Restart</span>
          </button>
        </div>

        {!won ? (
          <div className="memory-grid">
            {cards.map((card, idx) => {
              const isRevealed =
                flippedIndices.includes(idx) || matchedIds.includes(card.pairId);
              const isMatched = matchedIds.includes(card.pairId);

              return (
                <button
                  key={card.uid}
                  type="button"
                  className={`memory-card ${isRevealed ? "is-flipped" : ""} ${
                    isMatched ? "is-matched" : ""
                  }`}
                  onClick={() => handleCardClick(idx)}
                  aria-label={isRevealed ? card.label : "Face down memory card"}
                >
                  <span className="memory-card-inner">
                    <span className="memory-face memory-back">💙</span>
                    <span className="memory-face memory-front">
                      {card.symbol}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="game-win-card">
            <h3 className="win-title">{memoryGame.winTitle}</h3>
            <p className="win-message">
              {memoryGame.winMessage} (Completed in {moves} moves)
            </p>
            <div className="win-actions">
              <button
                type="button"
                className="secondary-glass-btn"
                onClick={handleRestart}
              >
                <RotateCcw size={15} />
                <span>Play Again</span>
              </button>
              <button
                type="button"
                className="primary-glow-btn"
                onClick={onContinue}
              >
                <span>{memoryGame.buttonText}</span>
                <ArrowRight size={17} />
              </button>
            </div>
          </div>
        )}

        {!won && (
          <button
            type="button"
            className="subtle-skip-link"
            onClick={onContinue}
          >
            Continue to Hyacinth Garden →
          </button>
        )}
      </div>
    </section>
  );
}
