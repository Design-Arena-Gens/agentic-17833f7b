import useGameStore from "../store/gameStore";
import { BLOCK_DEFS, HOTBAR_SIZE } from "../lib/constants";

const slotStyle = (colors: [string, string, string]) => ({
  background: `linear-gradient(135deg, ${colors[0]}, ${colors[1]})`,
  border: "3px solid #000",
  boxShadow: "inset -4px -4px 0 rgba(0,0,0,0.45), inset 4px 4px 0 rgba(255,255,255,0.15)"
});

const Hotbar = () => {
  const selected = useGameStore((state) => state.selectedHotbarIndex);
  const setSelected = useGameStore((state) => state.setSelectedHotbarIndex);

  return (
    <div
      className="overlay overlay-content"
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "flex-end",
        paddingBottom: 32,
        pointerEvents: "none"
      }}
    >
      <div
        className="pixel-panel"
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${HOTBAR_SIZE}, minmax(48px, 1fr))`,
          gap: 8,
          padding: 12,
          transform: "scale(calc(var(--ui-scale) * 1.05))",
          pointerEvents: "auto"
        }}
      >
        {BLOCK_DEFS.slice(0, HOTBAR_SIZE).map((block, index) => {
          const isSelected = index === selected;
          return (
            <button
              key={block.id}
              type="button"
              onClick={() => setSelected(index)}
              className="pixel-button"
              style={{
                ...slotStyle(block.colors),
                border: isSelected ? "3px solid #f8e16c" : "3px solid #000",
                transform: isSelected ? "scale(1.05)" : "scale(1)",
                transition: "transform 0.1s ease",
                padding: 6,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 6,
                fontSize: 10
              }}
            >
              <span style={{ fontSize: 8 }}>{index + 1}</span>
              <div
                style={{
                  width: 32,
                  height: 32,
                  border: "2px solid rgba(0,0,0,0.6)",
                  background: `repeating-linear-gradient(
                    45deg,
                    ${block.colors[0]},
                    ${block.colors[0]} 8px,
                    ${block.colors[1]} 8px,
                    ${block.colors[1]} 16px
                  )`
                }}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default Hotbar;
