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
  const [bouquetCharmUnlocked, setBouquetCharmUnlocked] = useState(false);
  const [collectedRobloxStars, setCollectedRobloxStars] = useState([]);
  const [secretsCount, setSecretsCount] = useState(0);
  const [chaosBurstTrigger, setChaosBurstTrigger] = useState(0);

  const [isMuted, setIsMuted] = useState(false);
  const [replayKey, setReplayKey] = useState(0);
  const openingTimerRef = useRef(null);
  const actionCounterRef = useRef(0);

  useEffect(() => {
    document.title = birthdayConfig.siteTitle;
  }, []);

  useEffect(() => {
    return () => {
      if (openingTimerRef.current) clearTimeout(openingTimerRef.current);
    };
  }, []);

  const navigateTo = useCallback((nextScene) => {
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
      setTimeout(() => {
        confetti({
          particleCount: 60,
          spread: 80,
          origin: { x: 0.5, y: 0.52 },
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
    if (openingTimerRef.current) clearTimeout(openingTimerRef.current);
    setWishMade(false);
    setBouquetFinished(false);
    setBouquetAction(null);
    setCollectedRobloxStars([]);
    setReplayKey((k) => k + 1);
    navigateTo("intro");
  }, [navigateTo]);

  return (
    <main className={`app-shell scene-${scene}`}>
      {/* Dreamy Blue & White Sky Backdrops */}
      <div className="ambient-backdrop" aria-hidden="true">
        <div className="aurora aurora-pink" />
        <div className="aurora aurora-lavender" />
        <div className="aurora aurora-gold" />
      </div>

      {/* Persistent Interactive 3D World */}
      <Scene3DStage
        scene={scene}
        wishMade={wishMade}
        bouquetAction={bouquetAction}
        bouquetFinished={bouquetFinished}
        bouquetCharmUnlocked={bouquetCharmUnlocked}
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
          onUnlockCharm={() => setBouquetCharmUnlocked(true)}
          onContinue={() => navigateTo("bouquet")}
        />
      )}

      {scene === "bouquet" && (
        <BouquetOverlay
          onBouquetAction={handleBouquetAction}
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
