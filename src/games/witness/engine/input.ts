export interface WitnessPointer {
  x: number;
  y: number;
}

export interface WitnessInputState {
  pointer: WitnessPointer;
  down: boolean;
  justDown: boolean;
  justUp: boolean;
  keys: Set<string>;
  pressedKeys: Set<string>;
}

export function createInputState(): WitnessInputState {
  return {
    pointer: { x: 0.5, y: 0.5 },
    down: false,
    justDown: false,
    justUp: false,
    keys: new Set<string>(),
    pressedKeys: new Set<string>(),
  };
}

export function clearFrameFlags(state: WitnessInputState): void {
  state.justDown = false;
  state.justUp = false;
  state.pressedKeys.clear();
}

export function normalizePoint(
  clientX: number,
  clientY: number,
  rect: { left: number; top: number; width: number; height: number },
): WitnessPointer {
  const w = Math.max(1, rect.width);
  const h = Math.max(1, rect.height);
  return {
    x: Math.min(1, Math.max(0, (clientX - rect.left) / w)),
    y: Math.min(1, Math.max(0, (clientY - rect.top) / h)),
  };
}

export function attachInput(el: HTMLElement, state: WitnessInputState): () => void {
  const onDown = (e: PointerEvent) => {
    state.pointer = normalizePoint(e.clientX, e.clientY, el.getBoundingClientRect());
    state.down = true;
    state.justDown = true;
  };
  const onMove = (e: PointerEvent) => {
    state.pointer = normalizePoint(e.clientX, e.clientY, el.getBoundingClientRect());
  };
  const onUp = () => {
    if (!state.down) return;
    state.down = false;
    state.justUp = true;
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.repeat) return;
    state.keys.add(e.key);
    state.pressedKeys.add(e.key);
  };
  const onKeyUp = (e: KeyboardEvent) => {
    state.keys.delete(e.key);
  };

  el.addEventListener("pointerdown", onDown);
  window.addEventListener("pointermove", onMove);
  window.addEventListener("pointerup", onUp);
  window.addEventListener("pointercancel", onUp);
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);

  return () => {
    el.removeEventListener("pointerdown", onDown);
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", onUp);
    window.removeEventListener("pointercancel", onUp);
    window.removeEventListener("keydown", onKeyDown);
    window.removeEventListener("keyup", onKeyUp);
  };
}
