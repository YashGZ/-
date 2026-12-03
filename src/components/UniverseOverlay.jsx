import { useState } from "react";
import { ArrowRight, Compass, Sparkles } from "lucide-react";
import { birthdayConfig } from "../config/birthdayConfig";
import { audioEngine } from "../utils/audioEngine";

export default function UniverseOverlay({ onJumpToScene, onContinue }) {
  const { universe } = birthdayConfig;
  const [activePlanetId, setActivePlanetId] = useState(universe.planets[0].id);
  const [activeTileId, setActiveTileId] = useState(
    universe.keepsakeTiles[0].id
  );

  const activePlanet =
    universe.planets.find((p) => p.id === activePlanetId) ||
    universe.planets[0];

  const handleSelectPlanet = (planetId) => {
    setActivePlanetId(planetId);
    audioEngine.playStoryChime();
  };

  const handleSelectTile = (tileId) => {
    setActiveTileId(tileId);
    audioEngine.playCardTurn();
  };

  return (
    <section
      className="scene-overlay universe-overlay"
      aria-label="The Little Universe and Keepsakes"
    >
      <div className="universe-panel">
        <span className="eyebrow-tag">{universe.eyebrow}</span>
        <h2 className="game-title">{universe.title}</h2>
        <p className="game-subtitle">{universe.subtitle}</p>

        {/* Interactive Orbiting Planets */}
        <div className="planets-grid">
          {universe.planets.map((planet) => {
            const isSelected = planet.id === activePlanetId;
            return (
              <button
                key={planet.id}
                type="button"
                className={`planet-btn ${isSelected ? "is-active" : ""}`}
                onClick={() => handleSelectPlanet(planet.id)}
              >
                <span
                  className="planet-orb"
                  style={{
                    background: `radial-gradient(circle at 32% 32%, #ffffff, ${planet.color})`,
                    boxShadow: isSelected
                      ? `0 0 24px ${planet.color}`
                      : `0 0 12px ${planet.color}66`,
                  }}
                >
                  {planet.icon}
                </span>
                <span className="planet-name">{planet.name}</span>
              </button>
            );
          })}
        </div>

        <div className="planet-detail-card">
          <p className="planet-detail-msg">“{activePlanet.message}”</p>
          <button
            type="button"
            className="pill-control-btn"
            onClick={() => onJumpToScene(activePlanet.jumpTo)}
          >
            <Compass size={14} />
            <span>{activePlanet.jumpLabel}</span>
          </button>
        </div>

        {/* Glowing Starlit Keepsake Tiles */}
        <div className="keepsake-tiles-section">
          <div className="keepsake-tiles-header">
            <Sparkles size={14} />
            <span>{universe.keepsakeTilesTitle}</span>
          </div>

          <div className="keepsake-tiles-grid">
            {universe.keepsakeTiles.map((tile) => {
              const isLit = tile.id === activeTileId;
              return (
                <button
                  key={tile.id}
                  type="button"
                  className={`keepsake-tile ${isLit ? "is-lit" : ""}`}
                  onClick={() => handleSelectTile(tile.id)}
                >
                  <span className="keepsake-tile-top">
                    <span className="keepsake-tile-badge">{tile.badge}</span>
                    <span className="keepsake-tile-icon" aria-hidden="true">
                      {tile.icon}
                    </span>
                  </span>
                  <span className="keepsake-tile-caption">{tile.caption}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="universe-cta">
          <button
            type="button"
            className="primary-glow-btn"
            onClick={onContinue}
          >
            <span>{universe.buttonText}</span>
            <ArrowRight size={17} />
          </button>
        </div>
      </div>
    </section>
  );
}
