import { useState } from "react";
import { audioEngine } from "../utils/audioEngine";

const GUIDE_WHISPERS = {
  intro: "Tap the blue & white box — something special is inside! 💙",
  reveal: "5 December belongs to you, Gurman! ✨",
  story: "Two stars met on 27 April... 💙",
  dreamworld: "Tap the sky butterflies to see them sparkle! 🦋",
  catchgame: "Catch 10 butterflies — take your time, Momo!",
  artstudio: "Try the 30-second doodle challenge or stamp a butterfly! 🎨",
  roblox: "Look for 5 golden stars hiding on the islands! ⭐",
  chaos: "Press 'Reveal Momo Fact' for instant chaos 😂",
  memory: "Find all 8 blue & white matching pairs!",
  garden: "Tap every Hyacinth to unlock a bouquet charm! 🪻",
  bouquet: "Blue & White Hyacinths look gorgeous together!",
  wishes: "Tap any wish star or flower to read it up close ✨",
  cards: "Swipe or use arrows — every note is for you, Gummu.",
  universe: "Each planet holds a piece of your favourite worlds 🌌",
  cake: "16 candles waiting for your birthday wish! 🎂",
  finale:
    "Happy 16th Birthday, Gurman! You can revisit any chapter from the top menu 💙",
};

const ANCHOR_POS = {
  intro: { right: "12%", bottom: "22%" },
  reveal: { right: "10%", top: "24%" },
  story: { left: "10%", bottom: "22%" },
  dreamworld: { right: "14%", top: "28%" },
  catchgame: { left: "8%", top: "18%" },
  artstudio: { right: "7%", top: "17%" },
  roblox: { left: "9%", bottom: "24%" },
  chaos: { right: "9%", top: "18%" },
  memory: { left: "8%", top: "20%" },
  garden: { right: "11%", top: "22%" },
  bouquet: { left: "10%", bottom: "26%" },
  wishes: { right: "8%", top: "18%" },
  cards: { right: "10%", bottom: "25%" },
  universe: { left: "9%", top: "20%" },
  cake: { right: "12%", bottom: "25%" },
  finale: { right: "12%", top: "20%" },
};

export default function GuideButterfly({ scene, onDiscoverSecret }) {
  const [bubbleScene, setBubbleScene] = useState(null);
  const [flutterBoost, setFlutterBoost] = useState(false);

  const showBubble = bubbleScene === scene;

  const handleTap = () => {
    audioEngine.playButterflyCatch(3);
    setFlutterBoost(true);
    setBubbleScene((prev) => (prev === scene ? null : scene));
    if (onDiscoverSecret) onDiscoverSecret();
    setTimeout(() => setFlutterBoost(false), 900);
  };

  if (scene === "opening") return null;

  const posStyle = ANCHOR_POS[scene] || { right: "10%", bottom: "22%" };
  const whisper = GUIDE_WHISPERS[scene] || "Follow the blue butterfly 💙";

  return (
    <div className="guide-butterfly-wrap" style={posStyle}>
      {showBubble && (
        <div className="guide-bubble" role="status">
          {whisper}
        </div>
      )}

      <button
        type="button"
        className={`guide-butterfly-btn ${flutterBoost ? "is-fluttering" : ""}`}
        onClick={handleTap}
        aria-label="Tap the blue guide butterfly for a hint"
        title="Tap me!"
      >
        <svg viewBox="0 0 64 64" className="guide-butterfly-svg" aria-hidden="true">
          <defs>
            <linearGradient id="wingBlue" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="45%" stopColor="#bae6fd" />
              <stop offset="100%" stopColor="#60a5fa" />
            </linearGradient>
          </defs>
          <g className="wing-left">
            <path
              d="M31 31 C19 13, 4 14, 8 30 C11 39, 23 36, 31 33 Z"
              fill="url(#wingBlue)"
              stroke="#e0f2fe"
              strokeWidth="1.2"
            />
            <path
              d="M31 34 C20 37, 11 49, 19 54 C26 57, 30 44, 31 36 Z"
              fill="url(#wingBlue)"
              opacity="0.9"
            />
          </g>
          <g className="wing-right">
            <path
              d="M33 31 C45 13, 60 14, 56 30 C53 39, 41 36, 33 33 Z"
              fill="url(#wingBlue)"
              stroke="#e0f2fe"
              strokeWidth="1.2"
            />
            <path
              d="M33 34 C44 37, 53 49, 45 54 C38 57, 34 44, 33 36 Z"
              fill="url(#wingBlue)"
              opacity="0.9"
            />
          </g>
          <rect x="30.5" y="24" width="3" height="19" rx="1.5" fill="#f8fcff" />
        </svg>
      </button>
    </div>
  );
}
