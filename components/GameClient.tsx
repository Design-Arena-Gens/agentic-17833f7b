import { useEffect } from "react";
import GameCanvas from "./GameCanvas";
import HUD from "./HUD";
import Hotbar from "./Hotbar";
import CraftingPanel from "./CraftingPanel";
import PauseMenu from "./PauseMenu";
import SettingsPanel from "./SettingsPanel";
import useGameStore from "../store/gameStore";

const GameClient = () => {
  const setPaused = useGameStore((state) => state.setPaused);
  const togglePause = useGameStore((state) => state.togglePause);
  const toggleCrafting = useGameStore((state) => state.toggleCrafting);
  const toggleSettings = useGameStore((state) => state.toggleSettings);
  const showCrafting = useGameStore((state) => state.showCrafting);
  const showSettings = useGameStore((state) => state.showSettings);
  const updateVitals = useGameStore((state) => state.updateVitals);

  useEffect(() => {
    const saved = localStorage.getItem("agentic-world");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.blocks)) {
          // replace blocks with saved ones
          useGameStore.setState({ blocks: parsed.blocks });
        }
      } catch (error) {
        console.warn("Failed to parse world state", error);
      }
    }
  }, []);

  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden) {
        setPaused(true);
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [setPaused]);

  useEffect(() => {
    let hunger = 20;
    let health = 20;
    const interval = window.setInterval(() => {
      hunger = Math.max(0, hunger - 0.02);
      if (hunger <= 1) {
        health = Math.max(0, health - 0.05);
      } else if (health < 20 && hunger > 10) {
        health = Math.min(20, health + 0.03);
      }
      updateVitals({ hunger, health });
    }, 250);
    return () => window.clearInterval(interval);
  }, [updateVitals]);

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (showCrafting) {
          toggleCrafting(false);
          event.preventDefault();
        } else if (showSettings) {
          toggleSettings(false);
          event.preventDefault();
        } else {
          togglePause();
        }
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [showCrafting, toggleCrafting, showSettings, toggleSettings, togglePause]);

  useEffect(() => {
    const handleResize = () => {
      document.body.style.setProperty("--viewport-width", `${window.innerWidth}px`);
      document.body.style.setProperty("--viewport-height", `${window.innerHeight}px`);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <div className="screen">
      <GameCanvas />
      <HUD />
      <Hotbar />
      <CraftingPanel />
      <SettingsPanel />
      <PauseMenu />
    </div>
  );
};

export default GameClient;
