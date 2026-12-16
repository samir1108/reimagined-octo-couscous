import { APP_GOLD_ORB_PALETTE, DEFAULT_ORB_PALETTE, orbPaletteForGate, orbPaletteForTheme } from "./palettes";

describe("main consciousness orb palette", () => {
  it("uses the app's gold palette for every daily gate", () => {
    expect(DEFAULT_ORB_PALETTE).toEqual(APP_GOLD_ORB_PALETTE);
    for (const gate of ["morning", "midday", "evening", "night"] as const) {
      expect(orbPaletteForGate(gate)).toEqual(APP_GOLD_ORB_PALETTE);
    }
  });
});

describe("theme token palette", () => {
  it("dark resolves the token stops", () => {
    expect(orbPaletteForTheme("dark")).toEqual([
      "var(--orb-core)",
      "var(--orb-glow)",
      "var(--orb-body)",
      "var(--orb-rim)",
    ]);
  });

  it("light swaps only the body stop", () => {
    expect(orbPaletteForTheme("light")[2]).toBe("var(--orb-body-light)");
    expect(orbPaletteForTheme("light")[0]).toBe("var(--orb-core)");
  });

  it("missing mode falls back to dark", () => {
    expect(orbPaletteForTheme(undefined)[2]).toBe("var(--orb-body)");
  });
});
