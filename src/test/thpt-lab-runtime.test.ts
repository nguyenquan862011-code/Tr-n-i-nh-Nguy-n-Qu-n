import { describe, expect, it } from "vitest";
import {
  LAB_RUNTIME,
  clampLabParam,
  computeLabIdeal,
  defaultLabParams,
  formatLabNumber,
  getLabRuntime,
  simulateReading,
} from "@/lib/thpt-lab-runtime";
import { THPT_LABS, countLabsByGrade, type ThptLab } from "@/lib/thpt-labs";

describe("THPT lab runtime (thpt-lab-runtime)", () => {
  it("provides a runnable model for every lab in the catalog", () => {
    for (const lab of THPT_LABS) {
      const runtime = getLabRuntime(lab.id);
      expect(runtime, `missing runtime for ${lab.id}`).not.toBeNull();
      expect(runtime!.params.length).toBeGreaterThanOrEqual(3);
      expect(typeof runtime!.compute).toBe("function");
    }
    expect(Object.keys(LAB_RUNTIME).length).toBe(THPT_LABS.length);
  });

  it("keeps every param spec self-consistent (min < default ≤ max, positive step)", () => {
    for (const lab of THPT_LABS) {
      const runtime = getLabRuntime(lab.id)!;
      for (const p of runtime.params) {
        expect(p.min, `${lab.id}/${p.key} min`).toBeLessThan(p.max);
        expect(p.defaultVal, `${lab.id}/${p.key} default`).toBeGreaterThanOrEqual(p.min);
        expect(p.defaultVal, `${lab.id}/${p.key} default`).toBeLessThanOrEqual(p.max);
        expect(p.step, `${lab.id}/${p.key} step`).toBeGreaterThan(0);
      }
      const defaults = defaultLabParams(lab.id);
      expect(Object.keys(defaults).length).toBe(runtime.params.length);
    }
  });

  it("runs every model with default parameters and produces finite metrics", () => {
    for (const lab of THPT_LABS) {
      const result = computeLabIdeal(lab.id, defaultLabParams(lab.id));
      expect(result, `no result for ${lab.id}`).not.toBeNull();
      expect(Number.isFinite(result!.measuredValue)).toBe(true);
      expect(result!.metrics.length).toBeGreaterThan(0);
      for (const metric of result!.metrics) {
        expect(Number.isFinite(metric.value), `${lab.id}/${metric.label}`).toBe(true);
      }
      expect(result!.note.length).toBeGreaterThan(0);
    }
  });

  it("returns physically correct values for key experiments", () => {
    // Ném xiên α = 45°, v0 = 20 m/s, g = 10 m/s² → L = v0²/g = 40 m
    const projectile = computeLabIdeal("lab-10-nem-xien", { v0: 20, alpha: 45, g: 10, h0: 0 });
    expect(projectile!.measuredValue).toBeCloseTo(40, 5);

    // Con lắc lò xo m = 0,4 kg; k = 100 N/m → T = 2π√(0,004) ≈ 0,3974 s
    const spring = computeLabIdeal("lab-11-con-lac-lo-xo", { m: 0.4, k: 100, A: 10 });
    expect(spring!.measuredValue).toBeCloseTo(2 * Math.PI * Math.sqrt(0.004), 6);

    // Khí lý tưởng n = 1 mol, T = 300 K, V = 25 L → R ≈ 8,314
    const gas = computeLabIdeal("lab-12-khi-ly-tuong", { n: 1, T: 300, V: 25 });
    expect(gas!.measuredValue).toBeCloseTo(8.314, 3);

    // Định luật Ohm: E = 12 V, r = 1 Ω, R_N = 5 Ω → I = 2 A
    const ohm = computeLabIdeal("lab-11-dinh-luat-ohm", { E: 12, r: 1, RN: 5 });
    expect(ohm!.measuredValue).toBeCloseTo(2, 6);

    // Giao thoa Young: i = 1 mm, a = 1,2 mm, D = 2 m → λ = 0,6 μm
    const young = computeLabIdeal("lab-11-giao-thoa-young", { i: 1, a: 1.2, D: 2 });
    expect(young!.measuredValue).toBeCloseTo(0.6, 6);

    // Thấu kính: f = 10 cm, d = 20 cm → d′ = 20 cm → f đo lại = 10 cm
    const lens = computeLabIdeal("lab-11-thau-kinh-mong", { fTrue: 10, d: 20, h: 4 });
    expect(lens!.measuredValue).toBeCloseTo(10, 6);
  });

  it("keeps simulated readings within the instrument error band", () => {
    const lab: ThptLab = THPT_LABS[0]!;
    const params = defaultLabParams(lab.id);
    const ideal = computeLabIdeal(lab.id, params)!;
    const error = 0.05;

    for (let idx = 0; idx < 200; idx++) {
      const reading = simulateReading(lab.id, params, error)!;
      expect(Math.abs(reading.measuredValue - ideal.measuredValue)).toBeLessThanOrEqual(error + 1e-9);
    }

    // Δ_dc = 0 ⇒ kết quả tất định, trùng mô hình lý tưởng
    const deterministic = simulateReading(lab.id, params, 0)!;
    expect(deterministic.measuredValue).toBeCloseTo(ideal.measuredValue, 10);
  });

  it("clamps parameters to their declared range and formats numbers", () => {
    const spec = getLabRuntime("lab-10-nem-xien")!.params[1]!; // alpha 10..85
    expect(clampLabParam(spec, -50)).toBe(spec.min);
    expect(clampLabParam(spec, 500)).toBe(spec.max);
    expect(clampLabParam(spec, Number.NaN)).toBe(spec.defaultVal);

    expect(formatLabNumber(Number.POSITIVE_INFINITY)).toBe("∞");
    expect(formatLabNumber(1.23456, 2)).toContain("1,23");
  });

  it("returns null for unknown labs instead of throwing", () => {
    expect(getLabRuntime("khong-ton-tai")).toBeNull();
    expect(computeLabIdeal("khong-ton-tai", {})).toBeNull();
    expect(simulateReading("khong-ton-tai", {}, 0.1)).toBeNull();
    expect(countLabsByGrade()["Lớp 11"]).toBeGreaterThan(0);
  });
});
