import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PointerLockControls, Stats } from "@react-three/drei";
import * as THREE from "three";
import clamp from "lodash.clamp";
import dynamic from "next/dynamic";
import useGameStore, { Block, BlockType } from "../store/gameStore";
import { BLOCK_DEFS } from "../lib/constants";

const CAMERA_HEIGHT = 1.8;
const BASE_SPEED = 3.6;
const SPRINT_MULTIPLIER = 1.7;
const JUMP_STRENGTH = 4.5;
const GRAVITY = 9.8;

interface ControlsState {
  forward: boolean;
  backward: boolean;
  left: boolean;
  right: boolean;
  jump: boolean;
  sprint: boolean;
}

const createBlockTexture = (colors: [string, string, string]) => {
  const size = 32;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return new THREE.MeshStandardMaterial({ color: colors[0] });
  }

  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, size, size);

  ctx.fillStyle = colors[1];
  for (let y = 0; y < size; y += 4) {
    for (let x = (y / 4) % 2 === 0 ? 0 : 4; x < size; x += 8) {
      ctx.fillRect(x, y, 4, 4);
    }
  }

  ctx.fillStyle = colors[2];
  for (let y = 2; y < size; y += 8) {
    for (let x = 2; x < size; x += 8) {
      ctx.fillRect(x, y, 2, 2);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;

  return new THREE.MeshStandardMaterial({
    map: texture,
    roughness: 0.9,
    metalness: 0.05
  });
};

const useMaterials = () => {
  return useMemo(() => {
    const entries: [BlockType, THREE.MeshStandardMaterial][] = BLOCK_DEFS.map((def) => [
      def.id,
      createBlockTexture(def.colors)
    ]);
    const map = new Map<BlockType, THREE.MeshStandardMaterial>(entries);
    return map;
  }, []);
};

const MovementController = ({
  controlsState
}: {
  controlsState: React.MutableRefObject<ControlsState>;
}) => {
  const keybindings = useGameStore((state) => state.keybindings);
  const togglePause = useGameStore((state) => state.togglePause);
  const toggleCrafting = useGameStore((state) => state.toggleCrafting);
  const setSelectedHotbarIndex = useGameStore((state) => state.setSelectedHotbarIndex);
  const keyMap = useMemo(() => {
    const map = new Map<string, string>();
    keybindings.forEach((binding) => {
      map.set(binding.key.toLowerCase(), binding.action);
    });
    return map;
  }, [keybindings]);

  useEffect(() => {
    const down = (event: KeyboardEvent) => {
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      const action = keyMap.get(key);
      if (!action) {
        if (event.key >= "1" && event.key <= "8") {
          setSelectedHotbarIndex(Number(event.key) - 1);
        }
        return;
      }

      switch (action) {
        case "moveForward":
          controlsState.current.forward = true;
          break;
        case "moveBackward":
          controlsState.current.backward = true;
          break;
        case "moveLeft":
          controlsState.current.left = true;
          break;
        case "moveRight":
          controlsState.current.right = true;
          break;
        case "jump":
          controlsState.current.jump = true;
          break;
        case "sprint":
          controlsState.current.sprint = true;
          break;
        case "togglePause":
          event.preventDefault();
          togglePause();
          break;
        case "toggleCrafting":
          event.preventDefault();
          toggleCrafting();
          break;
        default:
          break;
      }
    };

    const up = (event: KeyboardEvent) => {
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      const action = keyMap.get(key);
      switch (action) {
        case "moveForward":
          controlsState.current.forward = false;
          break;
        case "moveBackward":
          controlsState.current.backward = false;
          break;
        case "moveLeft":
          controlsState.current.left = false;
          break;
        case "moveRight":
          controlsState.current.right = false;
          break;
        case "jump":
          controlsState.current.jump = false;
          break;
        case "sprint":
          controlsState.current.sprint = false;
          break;
        default:
          break;
      }
    };

    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, [controlsState, keyMap, togglePause, toggleCrafting, setSelectedHotbarIndex]);

  return null;
};

interface BlockWorldProps {
  blocks: Block[];
  materials: Map<BlockType, THREE.MeshStandardMaterial>;
  groupRef: React.MutableRefObject<THREE.Group | null>;
}

const BlockWorld = ({ blocks, materials, groupRef }: BlockWorldProps) => {
  return (
    <group ref={groupRef}>
      {blocks.map((block) => (
        <mesh key={block.id} position={block.position} material={materials.get(block.type)}>
          <boxGeometry args={[1, 1, 1]} />
        </mesh>
      ))}
    </group>
  );
};

const FirstPersonRig = ({
  controlsState,
  blockGroupRef
}: {
  controlsState: React.MutableRefObject<ControlsState>;
  blockGroupRef: React.MutableRefObject<THREE.Group | null>;
}) => {
  const addBlock = useGameStore((state) => state.addBlock);
  const removeBlockAt = useGameStore((state) => state.removeBlockAt);
  const selectedHotbarIndex = useGameStore((state) => state.selectedHotbarIndex);
  const isPaused = useGameStore((state) => state.isPaused);
  const showCrafting = useGameStore((state) => state.showCrafting);
  const showSettings = useGameStore((state) => state.showSettings);

  const { camera, gl } = useThree();
  const velocity = useRef(new THREE.Vector3());
  const direction = useRef(new THREE.Vector3());
  const verticalVelocity = useRef(0);
  const raycaster = useRef(new THREE.Raycaster());

  const selectedBlock = BLOCK_DEFS[selectedHotbarIndex] ?? BLOCK_DEFS[0];

  useEffect(() => {
    camera.position.set(0, CAMERA_HEIGHT, 6);
  }, [camera]);

  useEffect(() => {
    const canvas = gl.domElement;
    const lockOnClick = () => {
      if (isPaused || showCrafting || showSettings) return;
      if (document.pointerLockElement !== canvas) {
        canvas.requestPointerLock();
      }
    };
    canvas.addEventListener("click", lockOnClick);
    return () => {
      canvas.removeEventListener("click", lockOnClick);
    };
  }, [gl, isPaused, showCrafting, showSettings]);

  useEffect(() => {
    if (isPaused || showCrafting || showSettings) {
      if (document.pointerLockElement === gl.domElement) {
        document.exitPointerLock();
      }
    }
  }, [gl.domElement, isPaused, showCrafting, showSettings]);

  useEffect(() => {
    const handleMouseDown = (event: MouseEvent) => {
      if (isPaused || showCrafting || showSettings) return;

      const { pointerLockElement: lockedElement } = document;
      if (lockedElement !== gl.domElement) return;

      const cameraDirection = new THREE.Vector3();
      camera.getWorldDirection(cameraDirection);
      raycaster.current.set(camera.position, cameraDirection);

      const intersections = blockGroupRef.current
        ? raycaster.current.intersectObjects(blockGroupRef.current.children, false)
        : [];

      if (event.button === 0) {
        if (intersections.length > 0) {
          const point = intersections[0].object.position;
          removeBlockAt([point.x, point.y, point.z]);
        }
      } else if (event.button === 2) {
        event.preventDefault();
        const INTERSECTION_DISTANCE = 5;
        let placePosition: THREE.Vector3 | null = null;

        if (intersections.length > 0) {
          const hit = intersections[0];
          placePosition = hit.point.clone().add(hit.face?.normal || new THREE.Vector3());
          placePosition.set(
            Math.round(placePosition.x - 0.5),
            Math.round(placePosition.y - 0.5),
            Math.round(placePosition.z - 0.5)
          );
        } else {
          placePosition = camera.position.clone().add(cameraDirection.multiplyScalar(2));
          placePosition.set(
            Math.round(placePosition.x),
            Math.round(placePosition.y) - 1,
            Math.round(placePosition.z)
          );
        }

        if (placePosition && camera.position.distanceTo(placePosition) < INTERSECTION_DISTANCE) {
          addBlock({
            type: selectedBlock.id,
            position: [placePosition.x, placePosition.y, placePosition.z]
          });
        }
      }
    };

    const preventContextMenu = (event: MouseEvent) => {
      if (event.button === 2) {
        event.preventDefault();
      }
    };

    window.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("contextmenu", preventContextMenu);
    return () => {
      window.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("contextmenu", preventContextMenu);
    };
  }, [addBlock, blockGroupRef, camera, gl.domElement, removeBlockAt, selectedBlock, isPaused, showCrafting, showSettings]);

  useFrame((_state, delta) => {
    const canvasLocked = document.pointerLockElement === gl.domElement;
    if (!canvasLocked) {
      controlsState.current = {
        forward: false,
        backward: false,
        left: false,
        right: false,
        jump: false,
        sprint: false
      };
      verticalVelocity.current = 0;
      return;
    }

    const move = controlsState.current;
    direction.current.set(
      Number(move.right) - Number(move.left),
      0,
      Number(move.backward) - Number(move.forward)
    );
    if (direction.current.lengthSq() > 0) {
      direction.current.normalize();
    }

    const speed = BASE_SPEED * (move.sprint ? SPRINT_MULTIPLIER : 1);
    velocity.current.copy(direction.current).applyEuler(camera.rotation);
    velocity.current.y = 0;
    velocity.current.normalize();
    velocity.current.multiplyScalar(speed * delta);

    camera.position.add(velocity.current);

    camera.position.x = clamp(camera.position.x, -32, 32);
    camera.position.z = clamp(camera.position.z, -32, 32);

    const isOnGround = camera.position.y <= CAMERA_HEIGHT;
    if (isOnGround) {
      camera.position.y = CAMERA_HEIGHT;
      verticalVelocity.current = 0;
    }
    if (move.jump && isOnGround) {
      verticalVelocity.current = JUMP_STRENGTH;
    }

    verticalVelocity.current -= GRAVITY * delta;
    camera.position.y += verticalVelocity.current * delta;
    if (camera.position.y < CAMERA_HEIGHT) {
      camera.position.y = CAMERA_HEIGHT;
      verticalVelocity.current = 0;
    }
  });

  return null;
};

const GameScene = () => {
  const blocks = useGameStore((state) => state.blocks);
  const controlsState = useRef<ControlsState>({
    forward: false,
    backward: false,
    left: false,
    right: false,
    jump: false,
    sprint: false
  });
  const blockGroupRef = useRef<THREE.Group | null>(null);
  const materials = useMaterials();

  return (
    <>
      <color attach="background" args={["#384240"]} />
      <fog attach="fog" args={["#384240", 10, 70]} />
      <hemisphereLight args={["#9fb6ba", "#283233", 0.5]} />
      <directionalLight position={[8, 12, 6]} intensity={0.7} castShadow shadow-camera-far={30} />
      <MovementController controlsState={controlsState} />
      <FirstPersonRig controlsState={controlsState} blockGroupRef={blockGroupRef} />
      <BlockWorld blocks={blocks} materials={materials} groupRef={blockGroupRef} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.51, 0]} receiveShadow>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#2d312f" />
      </mesh>
      <Stats className="overlay-content" />
    </>
  );
};

const GameCanvas = () => {
  return (
    <Canvas
      shadows
      camera={{ position: [0, CAMERA_HEIGHT, 6], fov: 75 }}
      gl={{ antialias: false }}
      style={{ width: "100%", height: "100%" }}
    >
      <PointerLockControls />
      <GameScene />
    </Canvas>
  );
};

export default dynamic(() => Promise.resolve(GameCanvas), { ssr: false });
