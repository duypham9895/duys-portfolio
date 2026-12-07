import { describe, it, expect } from "vitest";
import { experiences } from "../../src/data/experiences";
import { seasonStrip } from "../../src/lib/seasonStrip";

describe("seasonStrip for explicit end date (Oct 2020 – Dec 2026)", () => {
  const strip = seasonStrip(experiences, new Date("2027-03-01T00:00:00Z"));

  it("runs chronologically: Bizzi, gap, Ringkas SWE, Ringkas PM", () => {
    expect(strip.segments.map((s) => s.kind)).toEqual(["role", "gap", "role", "role"]);
    expect(strip.segments.map((s) => s.label)).toEqual([
      "Bizzi Vietnam · Software Engineer",
      "SEP–NOV 2022",
      "Ringkas · Software Engineer",
      "Ringkas · Product Manager",
    ]);
  });

  it("uses month-start boundaries with Dec 2026 ending inclusively on 2027-01-01", () => {
    const [bizzi, gap, swe, pm] = strip.segments;
    expect([bizzi.start, bizzi.end]).toEqual(["2020-10-01", "2022-09-01"]);
    expect([gap.start, gap.end]).toEqual(["2022-09-01", "2022-12-01"]);
    expect([swe.start, swe.end]).toEqual(["2022-12-01", "2024-08-01"]);
    expect([pm.start, pm.end]).toEqual(["2024-08-01", "2027-01-01"]);
  });

  it("sums all segment widths to 100 and freezes at Dec 2026 regardless of build date", () => {
    const stripLater = seasonStrip(experiences, new Date("2028-06-01T00:00:00Z"));
    expect(strip.segments.map((s) => s.width)).toEqual(stripLater.segments.map((s) => s.width));
    expect(strip.segments.reduce((sum, s) => sum + s.width, 0)).toBeCloseTo(100, 6);
  });

  it("ends ticks on Dec 2026 and keeps intermediate year ticks clear of both ends", () => {
    expect(strip.ticks.map((t) => t.label)).toEqual(["Oct 2020", "2022", "2023", "2024", "2025", "2026", "Dec 2026"]);
    expect(strip.ticks[0].position).toBe(0);
    expect(strip.ticks.at(-1)?.position).toBe(100);
    strip.ticks
      .filter((t) => t.position > 0 && t.position < 100)
      .forEach((t) => {
        expect(t.position).toBeGreaterThan(6);
        expect(100 - t.position).toBeGreaterThan(6);
      });
  });
});

describe("seasonStrip when a role has endDate: null", () => {
  const activeExperiences = experiences.map((exp, i) => (i === 0 ? { ...exp, endDate: null } : exp));

  it("expands dynamically up to now and ends with Now tick", () => {
    const earlier = seasonStrip(activeExperiences, new Date("2026-10-25T00:00:00Z"));
    const later = seasonStrip(activeExperiences, new Date("2027-03-01T00:00:00Z"));
    expect(earlier.ticks.at(-1)?.label).toBe("Now");
    expect(later.ticks.at(-1)?.label).toBe("Now");
    expect(later.segments[3].width).toBeGreaterThan(earlier.segments[3].width);
    expect(later.segments.reduce((sum, s) => sum + s.width, 0)).toBeCloseTo(100, 6);
  });
});
