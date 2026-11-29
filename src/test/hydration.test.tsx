import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { renderToString } from "react-dom/server";
import { hydrateRoot, type Root } from "react-dom/client";
import { act } from "react";
import { UniformCircularMotionExperiment } from "@/components/circular-motion-experiment";
import { WaveInterferenceExperiment } from "@/components/wave-interference-experiment";
import { ThemeToggle } from "@/components/theme-toggle";
import { AudioController } from "@/components/audio-controller";
import { getDefaultLearningState, saveStudyNote, markLessonViewed } from "@/lib/learning-store";

describe("SSR to Client Hydration Consistency", () => {
  let root: Root | null = null;
  let container: HTMLDivElement;

  beforeEach(() => {
    container = document.createElement("div");
    document.body.appendChild(container);
  });

  afterEach(() => {
    if (root) {
      act(() => {
        root?.unmount();
      });
      root = null;
    }
    container.remove();
    localStorage.clear();
  });

  it("exposes deterministic default learning state independent of localStorage", () => {
    markLessonViewed(
      "lop-10/co-hoc-phan-1/chu-de-1-gioi-thieu-muc-dich-hoc-tap-mon-vat-ly/bai-1-lam-quen-voi-mon-vat-ly/1-ly-thuyet-lam-quen-voi-mon-vat-ly",
    );
    saveStudyNote("n1", "Ghi chú", "Nội dung");
    const def = getDefaultLearningState();
    expect(def.viewedLessons).toEqual([]);
    expect(def.notes).toEqual({});
    expect(def.preferences.grade).toBe("all");
  });

  it("hydrates UniformCircularMotionExperiment, WaveInterferenceExperiment, AudioController and ThemeToggle cleanly even with reduced-motion enabled", async () => {
    const origMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query.includes("prefers-reduced-motion"),
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    const originalWindow = globalThis.window;
    // Render SSR string in server-like state
    const element = (
      <div>
        <ThemeToggle />
        <AudioController />
        <UniformCircularMotionExperiment />
        <WaveInterferenceExperiment />
      </div>
    );

    const ssrHtml = renderToString(element);
    container.innerHTML = ssrHtml;

    const hydrationErrors: unknown[] = [];
    await act(async () => {
      root = hydrateRoot(container, element, {
        onRecoverableError: (err) => {
          hydrationErrors.push(err);
        },
      });
    });

    expect(originalWindow).toBeDefined();
    expect(hydrationErrors).toEqual([]);
    window.matchMedia = origMatchMedia;
  });
});
