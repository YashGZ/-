import { useEffect, useRef, useState } from "react";
import ButterflyArt from "./ButterflyArt";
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

  const timeout = useRef(null);
  useEffect(() => () => clearTimeout(timeout.current), []);
  const showBubble = bubbleScene === scene;

  const handleTap = () => {
    audioEngine.playButterflyCatch(3);
    setFlutterBoost(true);
    setBubbleScene((prev) => (prev === scene ? null : scene));
    if (onDiscoverSecret) onDiscoverSecret();
    clearTimeout(timeout.current);
    timeout.current = setTimeout(() => setFlutterBoost(false), 900);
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
        <ButterflyArt />
      </button>
    </div>
  );
}
