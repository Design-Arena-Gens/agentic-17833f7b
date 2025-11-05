import { useCallback } from "react";
import useGameStore from "../store/gameStore";

const PauseMenu = () => {
  const isPaused = useGameStore((state) => state.isPaused);
  const setPaused = useGameStore((state) => state.setPaused);
  const toggleSettings = useGameStore((state) => state.toggleSettings);
  const blocks = useGameStore((state) => state.blocks);
  const resetWorld = useGameStore((state) => state.resetWorld);

  const handleSave = useCallback(() => {
    try {
      localStorage.setItem("agentic-world", JSON.stringify({ blocks }));
    } catch (error) {
      console.warn("Failed to save world state", error);
    }
  }, [blocks]);

  const handleExit = () => {
    resetWorld();
    setPaused(false);
  };

  if (!isPaused) return null;

  return (
    <div
      className="overlay overlay-content"
      style={{
        position: "absolute",
        inset: 0,
        backgroundColor: "rgba(8, 10, 12, 0.8)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: "auto"
      }}
    >
      <div
        className="pixel-panel"
        style={{
          width: 320,
          transform: "scale(var(--ui-scale))",
          display: "flex",
          flexDirection: "column",
          gap: 12
        }}
      >
        <h2 className="hud-text" style={{ margin: 0, fontSize: 16, textAlign: "center" }}>
          Game Paused
        </h2>
        <button type="button" className="pixel-button" onClick={() => setPaused(false)}>
          Resume
        </button>
        <button type="button" className="pixel-button" onClick={() => toggleSettings(true)}>
          Settings
        </button>
        <button type="button" className="pixel-button" onClick={handleSave}>
          Save World
        </button>
        <button type="button" className="pixel-button" onClick={handleExit}>
          Exit to Spawn
        </button>
      </div>
    </div>
  );
};

export default PauseMenu;
