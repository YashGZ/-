import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX, Map, Mic } from "lucide-react";
import { birthdayConfig } from "../config/birthdayConfig";
import { audioEngine } from "../utils/audioEngine";

export default function TopBar({
  scene,
  isMuted,
  onToggleMute,
  onOpenChapters,
  secretsCount,
}) {
  const [voiceUrl, setVoiceUrl] = useState(null);
  const [isPlayingVoice, setIsPlayingVoice] = useState(false);
  const voiceAudioRef = useRef(null);

  useEffect(() => {
    let mounted = true;
    audioEngine.checkVoiceNote().then((url) => {
      if (mounted && url) setVoiceUrl(url);
    });
    return () => {
      mounted = false;
      if (voiceAudioRef.current) {
        voiceAudioRef.current.pause();
      }
    };
  }, []);

  const chapters = birthdayConfig.chapters;
  const activeIdx = chapters.findIndex((c) => c.id === scene);
  const activeLabel =
    scene === "opening"
      ? "Unwrapping..."
      : activeIdx >= 0
      ? `${activeIdx + 1}/${chapters.length} • ${chapters[activeIdx].short}`
      : "Birthday World";

  const handleToggleVoice = () => {
    if (!voiceUrl) return;
    if (!voiceAudioRef.current) {
      const audio = new Audio(voiceUrl);
      audio.onended = () => setIsPlayingVoice(false);
      voiceAudioRef.current = audio;
    }
    if (isPlayingVoice) {
      voiceAudioRef.current.pause();
      setIsPlayingVoice(false);
    } else {
      voiceAudioRef.current.play().catch(() => {});
      setIsPlayingVoice(true);
    }
  };

  return (
    <header className="top-bar">
      <button
        type="button"
        className="scene-pill scene-pill-btn"
        onClick={onOpenChapters}
        aria-label="Open chapters menu"
      >
        <Map size={14} className="pill-icon" />
        <span>{activeLabel}</span>
      </button>

      <div className="top-bar-right">
        {secretsCount > 0 && (
          <div className="secret-count-pill" title="Hidden butterfly & star secrets discovered">
            <span>🦋 {secretsCount}</span>
          </div>
        )}

        {voiceUrl && (
          <button
            type="button"
            className={`music-toggle ${isPlayingVoice ? "is-active" : ""}`}
            onClick={handleToggleVoice}
            aria-label="Play voice recording"
          >
            <Mic size={15} />
            <span>{isPlayingVoice ? "Pause Voice" : "Voice Note"}</span>
          </button>
        )}

        <button
          type="button"
          className={`music-toggle ${!isMuted ? "is-active" : ""}`}
          onClick={onToggleMute}
          aria-label={isMuted ? "Turn music on" : "Turn music off"}
        >
          {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          <span>{isMuted ? "Sound Off" : "Music On"}</span>
        </button>
      </div>
    </header>
  );
}
