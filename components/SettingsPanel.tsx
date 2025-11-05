import { useEffect, useState } from "react";
import useGameStore from "../store/gameStore";

const SettingsPanel = () => {
  const showSettings = useGameStore((state) => state.showSettings);
  const toggleSettings = useGameStore((state) => state.toggleSettings);
  const keybindings = useGameStore((state) => state.keybindings);
  const setKeybinding = useGameStore((state) => state.setKeybinding);
  const uiScale = useGameStore((state) => state.uiScale);
  const setUiScale = useGameStore((state) => state.setUiScale);
  const setPaused = useGameStore((state) => state.setPaused);

  const [waitingFor, setWaitingFor] = useState<string | null>(null);

  useEffect(() => {
    if (!waitingFor) return;
    const capture = (event: KeyboardEvent) => {
      event.preventDefault();
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      setKeybinding(waitingFor, key);
      setWaitingFor(null);
    };
    window.addEventListener("keydown", capture, { once: true });
    return () => {
      window.removeEventListener("keydown", capture);
    };
  }, [waitingFor, setKeybinding]);

  useEffect(() => {
    if (showSettings) {
      setPaused(true);
    }
  }, [setPaused, showSettings]);

  if (!showSettings) return null;

  return (
    <div
      className="overlay overlay-content"
      style={{
        backgroundColor: "rgba(10, 12, 14, 0.75)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: "auto"
      }}
    >
      <div
        className="pixel-panel"
        style={{
          width: "min(640px, 90vw)",
          maxHeight: "80vh",
          overflowY: "auto",
          transform: "scale(var(--ui-scale))",
          display: "flex",
          flexDirection: "column",
          gap: 16
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h2 className="hud-text" style={{ margin: 0, fontSize: 16 }}>
            Settings
          </h2>
          <button
            type="button"
            className="pixel-button"
            onClick={() => {
              setWaitingFor(null);
              toggleSettings(false);
            }}
          >
            Close
          </button>
        </div>

        <section>
          <h3 className="hud-text" style={{ fontSize: 14, marginBottom: 12 }}>
            UI Scaling
          </h3>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <input
              type="range"
              min={0.5}
              max={2}
              step={0.1}
              value={uiScale}
              onChange={(event) => setUiScale(Number(event.target.value))}
            />
            <div style={{ fontSize: 12 }}>{uiScale.toFixed(1)}×</div>
          </div>
        </section>

        <section>
          <h3 className="hud-text" style={{ fontSize: 14, marginBottom: 12 }}>
            Keybindings
          </h3>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 12
            }}
          >
            {keybindings.map((binding) => (
              <div
                key={binding.action}
                className="pixel-panel"
                style={{ background: "rgba(12, 15, 18, 0.6)" }}
              >
                <div style={{ fontSize: 12, marginBottom: 8, color: "var(--text-muted)" }}>
                  {binding.label}
                </div>
                <button
                  type="button"
                  className="pixel-button"
                  onClick={() => setWaitingFor(binding.action)}
                  style={{
                    width: "100%",
                    backgroundColor: waitingFor === binding.action ? "#f6b26b" : undefined
                  }}
                >
                  {waitingFor === binding.action
                    ? "Press Any Key"
                    : binding.key === " " || binding.key === "Spacebar"
                    ? "Space"
                    : binding.key.charAt(0).toUpperCase() + binding.key.slice(1)}
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default SettingsPanel;
