import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Download,
  Eraser,
  Paintbrush,
  RotateCcw,
  Timer,
  Trash2,
} from "lucide-react";
import { birthdayConfig } from "../config/birthdayConfig";
import { audioEngine } from "../utils/audioEngine";

const PALETTE = [
  { name: "Sky Blue", hex: "#3b82f6" },
  { name: "Baby Blue", hex: "#7dd3fc" },
  { name: "Midnight", hex: "#1e3a8a" },
  { name: "Lavender", hex: "#a78bfa" },
  { name: "Blush Pink", hex: "#f472b6" },
  { name: "Gold", hex: "#eab308" },
];

const STAMPS = [
  { id: "butterfly", label: "🦋" },
  { id: "flower", label: "🪻" },
  { id: "heart", label: "💙" },
  { id: "star", label: "⭐" },
];

export default function ArtStudioOverlay({ onContinue }) {
  const { artStudio } = birthdayConfig;
  const canvasRef = useRef(null);
  const historyRef = useRef([]);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef(null);

  const [color, setColor] = useState(PALETTE[0].hex);
  const [brushSize, setBrushSize] = useState(6);
  const [tool, setTool] = useState("brush"); // "brush" | "eraser" | "stamp"
  const [activeStamp, setActiveStamp] = useState(STAMPS[0].label);

  const [challengeSeconds, setChallengeSeconds] = useState(null);
  const [challengeDone, setChallengeDone] = useState(false);

  const saveSnapshot = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    const snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);
    historyRef.current.push(snapshot);
    if (historyRef.current.length > 16) historyRef.current.shift();
  }, []);

  const fillSketchbookBase = useCallback((ctx, w, h) => {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);

    // Soft pastel watercolor corner washes & subtle sketchbook doodles
    const g1 = ctx.createRadialGradient(0, 0, 5, 0, 0, 140);
    g1.addColorStop(0, "rgba(186, 230, 253, 0.32)");
    g1.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, w, h);

    const g2 = ctx.createRadialGradient(w, h, 5, w, h, 150);
    g2.addColorStop(0, "rgba(221, 214, 254, 0.28)");
    g2.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, w, h);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    fillSketchbookBase(ctx, canvas.width, canvas.height);
    historyRef.current = [];
    saveSnapshot();
  }, [fillSketchbookBase, saveSnapshot]);

  // Optional 30-second drawing challenge timer
  useEffect(() => {
    if (challengeSeconds === null || challengeSeconds <= 0) return;
    const timer = setTimeout(() => {
      if (challengeSeconds === 1) {
        setChallengeSeconds(0);
        setChallengeDone(true);
        audioEngine.playSuccessFanfare();
      } else {
        setChallengeSeconds((s) => s - 1);
      }
    }, 1000);
    return () => clearTimeout(timer);
  }, [challengeSeconds]);

  const getCanvasPoint = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture?.(e.pointerId);
    const pt = getCanvasPoint(e);
    const ctx = canvas.getContext("2d", { willReadFrequently: true });

    if (tool === "stamp") {
      ctx.save();
      ctx.font = `${Math.max(24, brushSize * 3.8)}px serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(activeStamp, pt.x, pt.y);
      ctx.restore();
      audioEngine.playCardTurn();
      saveSnapshot();
      return;
    }

    isDrawingRef.current = true;
    lastPointRef.current = pt;

    ctx.beginPath();
    ctx.arc(
      pt.x,
      pt.y,
      (tool === "eraser" ? brushSize * 1.9 : brushSize) / 2,
      0,
      Math.PI * 2
    );
    ctx.fillStyle = tool === "eraser" ? "#ffffff" : color;
    ctx.fill();
  };

  const handlePointerMove = (e) => {
    if (!isDrawingRef.current || tool === "stamp") return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    const pt = getCanvasPoint(e);
    const prev = lastPointRef.current || pt;

    ctx.beginPath();
    ctx.moveTo(prev.x, prev.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.strokeStyle = tool === "eraser" ? "#ffffff" : color;
    ctx.lineWidth = tool === "eraser" ? brushSize * 2 : brushSize;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();

    lastPointRef.current = pt;
  };

  const handlePointerUp = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    lastPointRef.current = null;
    saveSnapshot();
  };

  const handleUndo = () => {
    const canvas = canvasRef.current;
    if (!canvas || historyRef.current.length <= 1) return;
    historyRef.current.pop();
    const prev = historyRef.current[historyRef.current.length - 1];
    canvas.getContext("2d").putImageData(prev, 0, 0);
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    fillSketchbookBase(ctx, canvas.width, canvas.height);
    saveSnapshot();
  };

  const handleSave = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = "gurman-sketchbook-art.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
    audioEngine.playSuccessFanfare();
  };

  const startTimerChallenge = () => {
    setChallengeDone(false);
    setChallengeSeconds(30);
  };

  return (
    <section
      className="scene-overlay artstudio-overlay"
      aria-label="Her Little Art Studio"
    >
      <div className="studio-header">
        <span className="eyebrow-tag">{artStudio.eyebrow}</span>
        <h2 className="game-title">{artStudio.title}</h2>
        <p className="studio-quote">“{artStudio.subtitle}”</p>
      </div>

      <div className="sketchbook-frame">
        {/* Decorative artist header */}
        <div className="sketchbook-topbar">
          <span className="sketch-doodle">✏️ Gurman's Sketchbook</span>
          <button
            type="button"
            className="challenge-btn"
            onClick={startTimerChallenge}
          >
            <Timer size={14} />
            <span>
              {challengeSeconds > 0
                ? `${challengeSeconds}s left!`
                : challengeDone
                ? "Time's up! Cute masterpiece 💙"
                : artStudio.challengeTitle}
            </span>
          </button>
        </div>

        <canvas
          ref={canvasRef}
          width={680}
          height={420}
          className="sketch-canvas"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
        />

        {/* Brush Palette & Stamps */}
        <div className="studio-toolbar">
          <div className="palette-row" role="group" aria-label="Brush Colors">
            {PALETTE.map((swatch) => (
              <button
                key={swatch.hex}
                type="button"
                className={`swatch-btn ${
                  tool === "brush" && color === swatch.hex ? "is-active" : ""
                }`}
                style={{ backgroundColor: swatch.hex }}
                onClick={() => {
                  setColor(swatch.hex);
                  setTool("brush");
                }}
                aria-label={swatch.name}
              />
            ))}

            <button
              type="button"
              className={`tool-chip ${tool === "brush" ? "is-active" : ""}`}
              onClick={() => setTool("brush")}
              aria-label="Paintbrush"
            >
              <Paintbrush size={15} />
            </button>

            <button
              type="button"
              className={`tool-chip ${tool === "eraser" ? "is-active" : ""}`}
              onClick={() => setTool("eraser")}
              aria-label="Eraser"
            >
              <Eraser size={15} />
            </button>
          </div>

          <div className="palette-row">
            {[
              { size: 3, label: "S" },
              { size: 7, label: "M" },
              { size: 14, label: "L" },
            ].map((b) => (
              <button
                key={b.label}
                type="button"
                className={`tool-chip ${brushSize === b.size ? "is-active" : ""}`}
                onClick={() => setBrushSize(b.size)}
              >
                {b.label}
              </button>
            ))}

            {STAMPS.map((s) => (
              <button
                key={s.id}
                type="button"
                className={`tool-chip ${
                  tool === "stamp" && activeStamp === s.label ? "is-active" : ""
                }`}
                onClick={() => {
                  setActiveStamp(s.label);
                  setTool("stamp");
                }}
                aria-label={`Stamp ${s.id}`}
              >
                {s.label}
              </button>
            ))}

            <button
              type="button"
              className="tool-chip"
              onClick={handleUndo}
              aria-label="Undo"
            >
              <RotateCcw size={14} />
            </button>
            <button
              type="button"
              className="tool-chip"
              onClick={handleClear}
              aria-label="Clear canvas"
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>
      </div>

      <div className="studio-actions">
        <button
          type="button"
          className="secondary-glass-btn"
          onClick={handleSave}
        >
          <Download size={15} />
          <span>{artStudio.saveButtonText}</span>
        </button>

        <button
          type="button"
          className="primary-glow-btn"
          onClick={onContinue}
        >
          <span>{artStudio.buttonText}</span>
          <ArrowRight size={17} />
        </button>
      </div>
    </section>
  );
}
