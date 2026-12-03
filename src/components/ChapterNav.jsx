import { X, Check, Lock } from "lucide-react";
import { birthdayConfig } from "../config/birthdayConfig";

export default function ChapterNav({
  isOpen,
  onClose,
  currentScene,
  visitedScenes,
  onSelectScene,
}) {
  if (!isOpen) return null;

  return (
    <div className="chapter-drawer-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Chapters Menu">
      <div className="chapter-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="chapter-drawer-head">
          <div>
            <span className="eyebrow-tag">Gurman's Journey</span>
            <h3 className="chapter-drawer-title">All 16 Chapters 💙</h3>
          </div>
          <button
            type="button"
            className="icon-circle-btn"
            onClick={onClose}
            aria-label="Close chapters menu"
          >
            <X size={18} />
          </button>
        </div>

        <p className="chapter-drawer-sub">
          Jump to any chapter anytime or revisit your favourite moments.
        </p>

        <div className="chapter-grid">
          {birthdayConfig.chapters.map((ch, idx) => {
            const active = ch.id === currentScene;
            const visited = visitedScenes.includes(ch.id);
            return (
              <button
                key={ch.id}
                type="button"
                className={`chapter-item-btn ${active ? "is-active" : ""} ${
                  visited ? "is-visited" : ""
                }`}
                onClick={() => {
                  onSelectScene(ch.id);
                  onClose();
                }}
              >
                <span className="chapter-num">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span className="chapter-name">{ch.label}</span>
                <span className="chapter-status-icon" aria-hidden="true">
                  {active ? "✨" : visited ? <Check size={13} /> : <Lock size={12} opacity={0.4} />}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
