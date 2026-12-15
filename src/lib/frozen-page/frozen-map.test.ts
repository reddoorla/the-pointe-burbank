import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { MAP_HIGHLIGHT } from "./frozen-map";
import { highlightNames } from "./map-config";

// The map draws the site's own building larger and in the secondary colour by
// matching MAP_HIGHLIGHT against the portfolio layer's placemark names. A name
// carried over from another site (the Tower's "The Tower") matches nothing and
// silently draws every building alike.
describe("the Burbank map's highlight", () => {
  it("names a placemark in the portfolio layer: the Pointe itself", () => {
    const geo = JSON.parse(
      readFileSync("static/maps/burbank/the-burbank-portfolio.geojson", "utf8"),
    ) as { features: { properties: { name?: string } }[] };
    const names = geo.features.map((f) =>
      String(f.properties.name ?? "")
        .trim()
        .toLowerCase(),
    );
    const wanted = highlightNames(MAP_HIGHLIGHT);
    expect(wanted).toEqual(["the pointe"]);
    for (const name of wanted) expect(names).toContain(name);
  });
});
