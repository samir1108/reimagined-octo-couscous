export const UNIVERSE_TOKENS: Record<string, string> = {
  drishti: "#6ea8ff",
  prana: "#34d399",
  sakshi: "#a78bfa",
  deha: "#fbbf24",
  hridaya: "#f472b6",
  atma: "#fcd34d",
  sankalpa: "#fb923c",
  buddhi: "#22d3ee",
  karma: "#4ade80",
  rasa: "#e879f9",
  swapna: "#c084fc",
  lila: "#f9a8d4",
  smriti: "#93c5fd",
  pratyahara: "#a8a29e",
  dhyana: "#fde68a",
  viveka: "#facc15",
  vairagya: "#bae6fd",
  titiksha: "#f97316",
};

export function applyUniverse(id: string | null | undefined) {
  const root = document.documentElement;
  if (!id || !UNIVERSE_TOKENS[id]) {
    delete root.dataset.universe;
    return;
  }
  root.dataset.universe = id;
}

export function clearUniverse() {
  delete document.documentElement.dataset.universe;
}

export function applyDensity(mode: "comfortable" | "compact") {
  if (mode === "compact") document.documentElement.dataset.density = "compact";
  else delete document.documentElement.dataset.density;
}

export function applyMotion(mode: "full" | "reduced") {
  if (mode === "reduced") document.documentElement.dataset.motion = "reduced";
  else delete document.documentElement.dataset.motion;
}
