import { describe, expect, it } from "vitest";
import {
  THPT_LABS,
  computeLabMeasurementStats,
  countLabsByGrade,
  getLabById,
  getLabsByDomain,
  getLabsByGrade,
} from "@/lib/thpt-labs";
import { SIMULATION_DOMAINS } from "@/lib/physics-simulations";
import { FORMULA_DATABASE } from "@/data/formulas";
import { getLessonByPath } from "@/data/curriculum";

describe("THPT Physics Labs Catalog (thpt-labs)", () => {
  it("contains valid, uniquely identified labs across grades 10, 11, and 12", () => {
    expect(THPT_LABS.length).toBeGreaterThanOrEqual(8);

    const ids = new Set(THPT_LABS.map((l) => l.id));
    expect(ids.size).toBe(THPT_LABS.length);

    const validDomains = new Set(SIMULATION_DOMAINS.map((d) => d.id));
    for (const lab of THPT_LABS) {
      expect(validDomains.has(lab.domain)).toBe(true);
      expect(lab.objectives.length).toBeGreaterThan(0);
      expect(lab.procedure.length).toBeGreaterThan(0);
      expect(lab.estimatedMinutes).toBeGreaterThan(0);
    }

    const counts = countLabsByGrade();
    expect(counts["Lớp 10"]).toBeGreaterThan(0);
    expect(counts["Lớp 11"]).toBeGreaterThan(0);
    expect(counts["Lớp 12"]).toBeGreaterThan(0);
    expect(counts["Lớp 10"] + counts["Lớp 11"] + counts["Lớp 12"]).toBe(THPT_LABS.length);
  });

  it("filters labs by grade, domain, and id", () => {
    const grade10 = getLabsByGrade("Lớp 10");
    expect(grade10.every((l) => l.grade === "Lớp 10")).toBe(true);

    const opticsLabs = getLabsByDomain("quang-hoc");
    expect(opticsLabs.length).toBeGreaterThan(0);
    expect(opticsLabs.every((l) => l.domain === "quang-hoc")).toBe(true);

    const found = getLabById("lab-10-nem-xien");
    expect(found?.title).toContain("ném xiên");
    expect(getLabById("non-existent-lab")).toBeUndefined();
  });

  it("computes THPT lab measurement uncertainty statistics accurately", () => {
    expect(computeLabMeasurementStats([])).toBeNull();

    const stats = computeLabMeasurementStats([9.78, 9.82, 9.8, 9.84, 9.76], 0.02);
    expect(stats).not.toBeNull();
    expect(stats!.count).toBe(5);
    expect(stats!.mean).toBeCloseTo(9.8, 5);
    expect(stats!.meanAbsoluteError).toBeCloseTo(0.024, 5);
    expect(stats!.totalAbsoluteError).toBeCloseTo(0.044, 5);
    expect(stats!.relativeErrorPercent).toBeCloseTo((0.044 / 9.8) * 100, 4);
  });

  it("ensures every formula in FORMULA_DATABASE defines a non-empty siUnit", () => {
    for (const formula of FORMULA_DATABASE) {
      expect(formula.siUnit.trim().length).toBeGreaterThan(0);
    }
  });
  it("exposes measurement metadata used by the /thi-nghiem-thpt page", () => {
    for (const lab of THPT_LABS) {
      expect(lab.measurementName.trim().length).toBeGreaterThan(0);
      expect(lab.measurementUnit.trim().length).toBeGreaterThan(0);
      expect(lab.defaultInstrumentError).toBeGreaterThanOrEqual(0);
      expect(lab.sampleReadings.length).toBeGreaterThanOrEqual(3);
      expect(lab.sampleReadings.every((v) => Number.isFinite(v))).toBe(true);

      // Every sample dataset must produce a usable uncertainty report.
      const stats = computeLabMeasurementStats(lab.sampleReadings, lab.defaultInstrumentError);
      expect(stats).not.toBeNull();
      expect(stats!.count).toBe(lab.sampleReadings.length);
      expect(stats!.relativeErrorPercent).toBeGreaterThan(0);
      expect(stats!.relativeErrorPercent).toBeLessThan(100);
    }
  });

  it("links every relatedLessonPath to a real lesson in the 777-lesson curriculum", () => {
    const linked = THPT_LABS.filter((l) => l.relatedLessonPath);
    expect(linked.length).toBeGreaterThanOrEqual(5);

    for (const lab of linked) {
      const lesson = getLessonByPath(lab.relatedLessonPath!);
      expect(lesson, `broken relatedLessonPath for ${lab.id}`).toBeDefined();
      expect(lab.grade).toBe(lesson!.grade);
    }
  });
});
