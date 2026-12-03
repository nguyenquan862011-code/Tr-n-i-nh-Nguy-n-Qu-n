import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { LabWorkbench } from "@/components/lab-workbench";
import { THPT_LABS } from "@/lib/thpt-labs";
import { computeLabIdeal, defaultLabParams } from "@/lib/thpt-lab-runtime";

function renderLab(index: number, onAdd = vi.fn(), onApply = vi.fn()) {
  const lab = THPT_LABS[index]!;
  render(
    <LabWorkbench
      lab={lab}
      instrumentError={lab.defaultInstrumentError}
      onInstrumentErrorChange={vi.fn()}
      readings={[]}
      onAddReading={onAdd}
      onClearReadings={vi.fn()}
      onLoadSampleData={vi.fn()}
      onApplyAllReadings={onApply}
    />,
  );
  return { lab, onAdd, onApply };
}

describe("LabWorkbench — máy chạy thí nghiệm cho 9 bài THPT", () => {
  beforeEach(() => {
    // Nhiễu ngẫu nhiên không cần thiết để kiểm tra luồng ghi số liệu
    vi.spyOn(Math, "random").mockReturnValue(0.5);
  });

  it("renders a dedicated workbench for every lab in the catalog", () => {
    for (const lab of THPT_LABS) {
      const { unmount } = render(
        <LabWorkbench
          lab={lab}
          instrumentError={lab.defaultInstrumentError}
          onInstrumentErrorChange={vi.fn()}
          readings={[]}
          onAddReading={vi.fn()}
          onClearReadings={vi.fn()}
          onLoadSampleData={vi.fn()}
          onApplyAllReadings={vi.fn()}
        />,
      );
      expect(screen.getByText("Máy chạy thí nghiệm")).toBeInTheDocument();
      expect(screen.getByText(/Sổ ghi số liệu/)).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /Đo 1 lần/ })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /Đo 10 lần/ })).toBeInTheDocument();

      // Mỗi bài phải hiển thị đúng nhãn đại lượng đo của nó
      expect(screen.getAllByText(new RegExp(lab.measurementName)).length).toBeGreaterThan(0);
      unmount();
    }
  });

  it("shows one slider per declared lab parameter", () => {
    for (const lab of THPT_LABS) {
      const { unmount } = render(
        <LabWorkbench
          lab={lab}
          instrumentError={lab.defaultInstrumentError}
          onInstrumentErrorChange={vi.fn()}
          readings={[]}
          onAddReading={vi.fn()}
          onClearReadings={vi.fn()}
          onLoadSampleData={vi.fn()}
          onApplyAllReadings={vi.fn()}
        />,
      );
      const sliders = screen.getAllByRole("slider");
      const expected = Object.keys(defaultLabParams(lab.id)).length;
      expect(sliders.length, `${lab.id} slider count`).toBe(expected);
      unmount();
    }
  });

  it("records a reading when 'Đo 1 lần' is pressed (α = 45°, noise = 0)", () => {
    const onAdd = vi.fn();
    const lab = THPT_LABS[0]!;
    render(
      <LabWorkbench
        lab={lab}
        instrumentError={0}
        onInstrumentErrorChange={vi.fn()}
        readings={[]}
        onAddReading={onAdd}
        onClearReadings={vi.fn()}
        onLoadSampleData={vi.fn()}
        onApplyAllReadings={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /Đo 1 lần/ }));

    expect(onAdd).toHaveBeenCalledTimes(1);
    const ideal = computeLabIdeal(lab.id, defaultLabParams(lab.id))!;
    expect(onAdd.mock.calls[0]![0]).toBeCloseTo(ideal.measuredValue, 3);
  });

  it("fills the log with exactly 10 readings when 'Đo 10 lần' is pressed", () => {
    const onApply = vi.fn();
    const lab = THPT_LABS[2]!; // con lắc lò xo
    render(
      <LabWorkbench
        lab={lab}
        instrumentError={0.001}
        onInstrumentErrorChange={vi.fn()}
        readings={[]}
        onAddReading={vi.fn()}
        onClearReadings={vi.fn()}
        onLoadSampleData={vi.fn()}
        onApplyAllReadings={onApply}
      />,
    );

    act(() => {
      fireEvent.click(screen.getByRole("button", { name: /Đo 10 lần/ }));
    });

    expect(onApply).toHaveBeenCalledTimes(1);
    const values = onApply.mock.calls[0]![0] as number[];
    expect(values).toHaveLength(10);
    expect(values.every((v) => Number.isFinite(v))).toBe(true);
  });

  it("renders recorded readings in the log and disables clearing when empty", () => {
    const lab = THPT_LABS[5]!;
    const { unmount } = render(
      <LabWorkbench
        lab={lab}
        instrumentError={0.01}
        onInstrumentErrorChange={vi.fn()}
        readings={[]}
        onAddReading={vi.fn()}
        onClearReadings={vi.fn()}
        onLoadSampleData={vi.fn()}
        onApplyAllReadings={vi.fn()}
      />,
    );
    expect(screen.getByRole("button", { name: /Xóa số liệu/ })).toBeDisabled();
    unmount();

    render(
      <LabWorkbench
        lab={lab}
        instrumentError={0.01}
        onInstrumentErrorChange={vi.fn()}
        readings={[2.4, 2.38, 2.41]}
        onAddReading={vi.fn()}
        onClearReadings={vi.fn()}
        onLoadSampleData={vi.fn()}
        onApplyAllReadings={vi.fn()}
      />,
    );
    expect(screen.getByText("Đã ghi 3 số liệu")).toBeInTheDocument();
    expect(screen.getAllByText("2,400").length).toBeGreaterThan(0);
  });
});
