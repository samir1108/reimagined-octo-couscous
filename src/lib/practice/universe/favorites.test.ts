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
    writeFavorites(["observation:L0:1", "bhakti-yoga:L2:1", "observation:L0:1"]);
    expect(readFavorites()).toEqual(["observation:L0:1", "bhakti-yoga:L2:1"]);
  });

  it("ignores corrupt data", () => {
    window.localStorage.setItem("consciousos:practice-universe:favorites:v1", "{bad");
    expect(readFavorites()).toEqual([]);
  });
});
