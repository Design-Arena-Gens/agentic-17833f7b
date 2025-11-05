import useGameStore from "../store/gameStore";
import { BLOCK_DEFS } from "../lib/constants";

const recipes = [
  {
    name: "Workbench",
    pattern: [
      ["plank", "plank"],
      ["plank", "plank"]
    ],
    result: "Craft Table"
  },
  {
    name: "Stone Pickaxe",
    pattern: [
      ["stone", "stone", "stone"],
      [null, "plank", null],
      [null, "plank", null]
    ],
    result: "Stone Pickaxe"
  },
  {
    name: "Glass Pane",
    pattern: [
      ["glass", "glass", "glass"],
      ["glass", "glass", "glass"]
    ],
    result: "Glass Pane x16"
  }
];

const resolveColor = (id: string | null) => {
  if (!id) return "#1b1f21";
  const block = BLOCK_DEFS.find((def) => def.id === id);
  return block ? block.colors[0] : "#1b1f21";
};

const CraftingPanel = () => {
  const showCrafting = useGameStore((state) => state.showCrafting);
  const toggleCrafting = useGameStore((state) => state.toggleCrafting);

  if (!showCrafting) return null;

  return (
    <div
      className="overlay overlay-content"
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: "auto",
        backgroundColor: "rgba(10, 12, 14, 0.75)"
      }}
    >
      <div
        className="pixel-panel"
        style={{
          width: "min(680px, 90vw)",
          maxHeight: "80vh",
          overflowY: "auto",
          transform: "scale(var(--ui-scale))"
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h2 className="hud-text" style={{ margin: 0, fontSize: 16 }}>
            Crafting Table
          </h2>
          <button type="button" className="pixel-button" onClick={() => toggleCrafting(false)}>
            Close
          </button>
        </div>
        <p style={{ fontSize: 12, color: "var(--text-muted)" }}>
          Select a recipe to preview its grid pattern. Crafting uses a 3×3 grid layout.
        </p>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: 16
          }}
        >
          {recipes.map((recipe) => (
            <div
              key={recipe.name}
              className="pixel-panel"
              style={{
                background: "rgba(12, 15, 18, 0.65)"
              }}
            >
              <div className="hud-text" style={{ fontSize: 14, marginBottom: 12 }}>
                {recipe.name}
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: `repeat(${recipe.pattern[0].length}, 56px)`,
                  gap: 4,
                  justifyContent: "center",
                  marginBottom: 12
                }}
              >
                {recipe.pattern.flat().map((cell, idx) => (
                  <div
                    key={idx}
                    style={{
                      width: 56,
                      height: 56,
                      border: "3px solid #000",
                      background: `linear-gradient(160deg, ${resolveColor(cell)}, #1e2426)`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 10,
                      color: "#f4f4e2"
                    }}
                  >
                    {cell ? cell.toUpperCase() : ""}
                  </div>
                ))}
              </div>
              <div style={{ fontSize: 12, color: "#d6d7d0" }}>Output: {recipe.result}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CraftingPanel;
