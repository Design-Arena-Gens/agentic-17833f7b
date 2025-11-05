import { nanoid } from "nanoid";
import { create } from "zustand";

export type BlockType =
  | "grass"
  | "stone"
  | "plank"
  | "sand"
  | "brick"
  | "water"
  | "soil"
  | "glass";

export interface Block {
  id: string;
  type: BlockType;
  position: [number, number, number];
}

export interface Keybinding {
  action: string;
  label: string;
  key: string;
}

export interface PlayerVitals {
  health: number;
  hunger: number;
}

interface GameState {
  blocks: Block[];
  selectedHotbarIndex: number;
  keybindings: Keybinding[];
  uiScale: number;
  playerVitals: PlayerVitals;
  showCrafting: boolean;
  showSettings: boolean;
  isPaused: boolean;
  setSelectedHotbarIndex: (index: number) => void;
  addBlock: (block: Omit<Block, "id">) => void;
  removeBlockAt: (position: [number, number, number]) => void;
  setUiScale: (scale: number) => void;
  setKeybinding: (action: string, key: string) => void;
  toggleCrafting: (value?: boolean) => void;
  toggleSettings: (value?: boolean) => void;
  setPaused: (value: boolean) => void;
  togglePause: () => void;
  updateVitals: (vitals: Partial<PlayerVitals>) => void;
  resetWorld: () => void;
}

const defaultKeybindings: Keybinding[] = [
  { action: "moveForward", label: "Move Forward", key: "w" },
  { action: "moveBackward", label: "Move Backward", key: "s" },
  { action: "moveLeft", label: "Move Left", key: "a" },
  { action: "moveRight", label: "Move Right", key: "d" },
  { action: "jump", label: "Jump", key: " " },
  { action: "sprint", label: "Sprint", key: "shift" },
  { action: "toggleCrafting", label: "Open Crafting", key: "e" },
  { action: "togglePause", label: "Pause Menu", key: "Escape" }
];

const createGround = (): Block[] => {
  const blocks: Block[] = [];
  const size = 16;
  for (let x = -size / 2; x < size / 2; x += 1) {
    for (let z = -size / 2; z < size / 2; z += 1) {
      blocks.push({
        id: nanoid(),
        type: (Math.random() > 0.8 ? "soil" : "grass") as BlockType,
        position: [x, 0, z]
      });
    }
  }
  return blocks;
};

const useGameStore = create<GameState>((set) => ({
  blocks: createGround(),
  selectedHotbarIndex: 0,
  keybindings: defaultKeybindings,
  uiScale: 1,
  playerVitals: { health: 20, hunger: 20 },
  showCrafting: false,
  showSettings: false,
  isPaused: false,
  setSelectedHotbarIndex: (index) => set({ selectedHotbarIndex: index }),
  addBlock: (block) =>
    set((state) => ({
      blocks: [...state.blocks, { ...block, id: nanoid() }]
    })),
  removeBlockAt: (position) =>
    set((state) => ({
      blocks: state.blocks.filter(
        (block) =>
          !(
            block.position[0] === position[0] &&
            block.position[1] === position[1] &&
            block.position[2] === position[2]
          )
      )
    })),
  setUiScale: (scale) => set({ uiScale: Math.max(0.5, Math.min(scale, 2)) }),
  setKeybinding: (action, key) =>
    set((state) => ({
      keybindings: state.keybindings.map((binding) =>
        binding.action === action ? { ...binding, key } : binding
      )
    })),
  toggleCrafting: (value) =>
    set((state) => ({
      showCrafting: typeof value === "boolean" ? value : !state.showCrafting
    })),
  toggleSettings: (value) =>
    set((state) => ({
      showSettings: typeof value === "boolean" ? value : !state.showSettings
    })),
  setPaused: (value) => set({ isPaused: value }),
  togglePause: () =>
    set((state) => ({
      isPaused: !state.isPaused
    })),
  updateVitals: (vitals) =>
    set((state) => ({
      playerVitals: { ...state.playerVitals, ...vitals }
    })),
  resetWorld: () =>
    set({
      blocks: createGround()
    })
}));

export default useGameStore;
