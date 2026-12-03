import { useCallback, useEffect, useRef, useState } from "react";
import confetti from "canvas-confetti";
import Scene3DStage from "./components/Scene3DStage";
import TopBar from "./components/TopBar";
import ChapterNav from "./components/ChapterNav";
import GuideButterfly from "./components/GuideButterfly";
import IntroOverlay from "./components/IntroOverlay";
import RevealOverlay from "./components/RevealOverlay";
import StoryOverlay from "./components/StoryOverlay";
import DreamWorldOverlay from "./components/DreamWorldOverlay";
import CatchButterfliesGame from "./components/CatchButterfliesGame";
import ArtStudioOverlay from "./components/ArtStudioOverlay";
import RobloxWorldOverlay from "./components/RobloxWorldOverlay";
import ChaosCornerOverlay from "./components/ChaosCornerOverlay";
import MemoryGameOverlay from "./components/MemoryGameOverlay";
import HyacinthGardenOverlay from "./components/HyacinthGardenOverlay";
import BouquetOverlay from "./components/BouquetOverlay";
import WishesOverlay from "./components/WishesOverlay";
import LoveCardsDeck from "./components/LoveCardsDeck";
import UniverseOverlay from "./components/UniverseOverlay";
import CakeOverlay from "./components/CakeOverlay";
import FinaleOverlay from "./components/FinaleOverlay";
import { birthdayConfig } from "./config/birthdayConfig";
import { audioEngine } from "./utils/audioEngine";

export default function App() {
  const [scene, setScene] = useState("intro");
  const [visitedScenes, setVisitedScenes] = useState(["intro"]);
  const [chaptersOpen, setChaptersOpen] = useState(false);

  const [wishMade, setWishMade] = useState(false);
  const [bouquetAction, setBouquetAction] = useState(null);
  const [bouquetFinished, setBouquetFinished] = useState(false);
  const [bouquetFlowerCount, setBouquetFlowerCount] = useState(0);
  const [bouquetStarted, setBouquetStarted] = useState(false);
  const [bouquetCharmUnlocked, setBouquetCharmUnlocked] = useState(false);
  const [gardenBloom, setGardenBloom] = useState(null);
  const [collectedRobloxStars, setCollectedRobloxStars] = useState([]);
  const [secretsCount, setSecretsCount] = useState(0);
  const [chaosBurstTrigger, setChaosBurstTrigger] = useState(0);

  const [isMuted, setIsMuted] = useState(false);
  const [replayKey, setReplayKey] = useState(0);
  const openingTimerRef = useRef(null);
  const openingConfettiRef = useRef(null);
  const actionCounterRef = useRef(0);

  useEffect(() => {
    document.title = birthdayConfig.siteTitle;
  }, []);

  useEffect(() => {
    return () => {
      clearTimeout(openingTimerRef.current);
      clearTimeout(openingConfettiRef.current);
    };
  }, []);

  const navigateTo = useCallback((nextScene) => {
    clearTimeout(openingTimerRef.current);
    clearTimeout(openingConfettiRef.current);
    setScene(nextScene);
    setVisitedScenes((prev) =>
      prev.includes(nextScene) ? prev : [...prev, nextScene]
    );
  }, []);

  const handleToggleMute = useCallback(async () => {
    const muted = await audioEngine.toggleMute();
    setIsMuted(muted);
  }, []);

  const handleOpenGift = useCallback(() => {
    if (scene !== "intro") return;

    audioEngine.startMusic();
    audioEngine.playGiftOpen();
    setScene("opening");

    const reducedMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    )?.matches;

    if (!reducedMotion) {
      openingConfettiRef.current = setTimeout(() => {
        const centered = window.innerWidth < 760 || window.innerWidth <= window.innerHeight;
        confetti({
          particleCount: 60,
          spread: 80,
          origin: { x: centered ? 0.5 : 0.67, y: 0.45 },
          colors: ["#bae6fd", "#ffffff", "#60a5fa", "#f4d58d"],
        });
      }, 420);
    }

    openingTimerRef.current = setTimeout(() => {
      navigateTo("reveal");
    }, 1850);
  }, [scene, navigateTo]);

  const handleBouquetAction = useCallback((action) => {
    actionCounterRef.current += 1;
    if (action.type === "add") setBouquetFlowerCount((count) => count + 1);
    if (action.type === "reset") setBouquetFlowerCount(0);
    setBouquetAction({
      id: actionCounterRef.current,
      ...action,
    });
  }, []);

  const handleDiscoverSecret = useCallback(() => {
    setSecretsCount((c) => c + 1);
  }, []);

  const handleRobloxStarCollect = useCallback((starIdx) => {
    setCollectedRobloxStars((prev) =>
      prev.includes(starIdx) ? prev : [...prev, starIdx]
    );
    setSecretsCount((c) => c + 1);
  }, []);

  const handleReplay = useCallback(() => {
    setWishMade(false);
    setBouquetFinished(false);
    setBouquetFlowerCount(0);
    setBouquetStarted(false);
    setBouquetAction(null);
    setCollectedRobloxStars([]);
    setReplayKey((k) => k + 1);
    navigateTo("intro");
  }, [navigateTo]);

  const chapterIndex = Math.max(0, birthdayConfig.chapters.findIndex((chapter) => chapter.id === scene));

  return (
    <main className={`app-shell scene-${scene}`}>
      {/* Dreamy Blue & White Sky Backdrops */}
      <div className="ambient-backdrop" aria-hidden="true">
        <div className="world-panorama" />
        <div className="world-light" />
      </div>

      {/* Persistent Interactive 3D World */}
      <Scene3DStage
        scene={scene}
        wishMade={wishMade}
        bouquetAction={bouquetAction}
        bouquetFinished={bouquetFinished}
        bouquetCharmUnlocked={bouquetCharmUnlocked}
        gardenBloom={gardenBloom}
        onGiftClick={handleOpenGift}
        onButterflyTap={handleDiscoverSecret}
        onRobloxStarCollect={handleRobloxStarCollect}
        chaosBurstTrigger={chaosBurstTrigger}
        replayKey={replayKey}
      />

      {/* Minimal Floating Header */}
      <TopBar
        scene={scene}
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
        onOpenChapters={() => setChaptersOpen(true)}
        secretsCount={secretsCount}
      />

      {/* Special Blue Guide Butterfly Companion */}
      <GuideButterfly
        scene={scene}
        onDiscoverSecret={handleDiscoverSecret}
      />

      {/* Chapter Explorer Drawer */}
      <ChapterNav
        isOpen={chaptersOpen}
        onClose={() => setChaptersOpen(false)}
        currentScene={scene}
        visitedScenes={visitedScenes}
        onSelectScene={navigateTo}
      />

      <div className="world-frame" aria-hidden="true" />
      <div className="chapter-progress" aria-hidden="true">
        <span>{String(chapterIndex + 1).padStart(2, "0")}</span>
        <span className="chapter-progress-track" style={{ "--chapter": (chapterIndex + 1) / birthdayConfig.chapters.length }} />
        <span>{birthdayConfig.chapters.length}</span>
      </div>

      {/* 16 Interactive Chapters */}
      {(scene === "intro" || scene === "opening") && (
        <IntroOverlay
          onOpenGift={handleOpenGift}
          isOpening={scene === "opening"}
        />
      )}

      {scene === "reveal" && (
        <RevealOverlay onContinue={() => navigateTo("story")} />
      )}

      {scene === "story" && (
        <StoryOverlay onContinue={() => navigateTo("dreamworld")} />
      )}

      {scene === "dreamworld" && (
        <DreamWorldOverlay
          onContinue={() => navigateTo("catchgame")}
          onDiscoverSecret={handleDiscoverSecret}
        />
      )}

      {scene === "catchgame" && (
        <CatchButterfliesGame onContinue={() => navigateTo("artstudio")} />
      )}

      {scene === "artstudio" && (
        <ArtStudioOverlay onContinue={() => navigateTo("roblox")} />
      )}

      {scene === "roblox" && (
        <RobloxWorldOverlay
          collectedStars={collectedRobloxStars}
          onContinue={() => navigateTo("chaos")}
        />
      )}

      {scene === "chaos" && (
        <ChaosCornerOverlay
          onTriggerBurst={() => setChaosBurstTrigger((n) => n + 1)}
          onContinue={() => navigateTo("memory")}
        />
      )}

      {scene === "memory" && (
        <MemoryGameOverlay onContinue={() => navigateTo("garden")} />
      )}

      {scene === "garden" && (
        <HyacinthGardenOverlay
          charmUnlocked={bouquetCharmUnlocked}
          onBloom={(id) => setGardenBloom({ id })}
          onUnlockCharm={() => setBouquetCharmUnlocked(true)}
          onContinue={() => navigateTo("bouquet")}
        />
      )}

      {scene === "bouquet" && (
        <BouquetOverlay
          onBouquetAction={handleBouquetAction}
          flowerCount={bouquetFlowerCount}
          hasStarted={bouquetStarted}
          onStart={() => setBouquetStarted(true)}
          bouquetFinished={bouquetFinished}
          charmUnlocked={bouquetCharmUnlocked}
          onSetFinished={setBouquetFinished}
          onContinue={() => navigateTo("wishes")}
        />
      )}

      {scene === "wishes" && (
        <WishesOverlay onContinue={() => navigateTo("cards")} />
      )}

      {scene === "cards" && (
        <LoveCardsDeck onComplete={() => navigateTo("universe")} />
      )}

      {scene === "universe" && (
        <UniverseOverlay
          onJumpToScene={navigateTo}
          onContinue={() => navigateTo("cake")}
        />
      )}

      {scene === "cake" && (
        <CakeOverlay
          wishMade={wishMade}
          onMakeWish={() => setWishMade(true)}
          onContinue={() => navigateTo("finale")}
        />
      )}

      {scene === "finale" && (
        <FinaleOverlay
          onReplay={handleReplay}
          onOpenChapters={() => setChaptersOpen(true)}
        />
      )}
    </main>
  );
}
