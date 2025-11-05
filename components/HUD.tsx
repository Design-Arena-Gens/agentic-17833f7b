import useGameStore from "../store/gameStore";
import { BLOCK_DEFS } from "../lib/constants";

const Bar = ({ value, label }: { value: number; label: string }) => {
  const segments = Array.from({ length: 10 });
  return (
    <div className="hud-text" style={{ marginBottom: 8 }}>
      <div style={{ fontSize: 12, marginBottom: 4 }}>{label}</div>
      <div style={{ display: "flex", gap: 4 }}>
        {segments.map((_, index) => {
          const filled = value / 2 > index;
          return (
            <div
              key={index}
              style={{
                width: 16,
                height: 16,
                border: "2px solid #000",
                background: filled ? "#d74d4d" : "#2a2e31",
                boxShadow: "inset -2px -2px 0 #611f1f, inset 2px 2px 0 #f58b8b"
              }}
            />
          );
        })}
      </div>
    </div>
  );
};

const HUD = () => {
  const vitals = useGameStore((state) => state.playerVitals);
  const selectedHotbarIndex = useGameStore((state) => state.selectedHotbarIndex);
  const selectedBlock = BLOCK_DEFS[selectedHotbarIndex] ?? BLOCK_DEFS[0];

  return (
    <>
      <div
        className="overlay overlay-content"
        style={{
          display: "flex",
          justifyContent: "space-between",
          padding: "16px",
          pointerEvents: "none"
        }}
      >
        <div className="pixel-panel" style={{ transform: "scale(var(--ui-scale))" }}>
          <Bar value={vitals.health} label="HEALTH" />
          <Bar value={vitals.hunger} label="HUNGER" />
        </div>
        <div
          className="pixel-panel hud-text"
          style={{
            fontSize: 12,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            minWidth: 140,
            transform: "scale(var(--ui-scale))"
          }}
        >
          Holding: {selectedBlock.label}
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          width: 16,
          height: 16,
          transform: "translate(-50%, -50%)",
          pointerEvents: "none",
          display: "flex",
          alignItems: "center",
          justifyContent: "center"
        }}
      >
        <div
          style={{
            width: 2,
            height: 12,
            backgroundColor: "#f0f0e6",
            boxShadow: "0 0 0 2px #000"
          }}
        />
        <div
          style={{
            position: "absolute",
            width: 12,
            height: 2,
            backgroundColor: "#f0f0e6",
            boxShadow: "0 0 0 2px #000"
          }}
        />
      </div>
    </>
  );
};

export default HUD;
