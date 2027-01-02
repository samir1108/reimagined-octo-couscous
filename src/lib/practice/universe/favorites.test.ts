import { beforeEach, describe, expect, it } from "vitest";
import { readFavorites, writeFavorites } from "./favorites";

describe("practice favorites", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("starts empty", () => {
    expect(readFavorites()).toEqual([]);
  });

  it("writes and reads unique ids", () => {
    writeFavorites(["ramana:L0:1", "chaitanya:L2:1", "ramana:L0:1"]);
    expect(readFavorites()).toEqual(["ramana:L0:1", "chaitanya:L2:1"]);
  });

  it("ignores corrupt data", () => {
    window.localStorage.setItem("consciousos:practice-universe:favorites:v1", "{bad");
    expect(readFavorites()).toEqual([]);
  });
});
