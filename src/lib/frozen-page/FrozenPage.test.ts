import { render, cleanup, waitFor } from "@testing-library/svelte";
import { describe, it, expect, afterEach } from "vitest";
import FrozenPage from "./FrozenPage.svelte";
import { GLIDE_CLASS } from "./glide";

afterEach(() => cleanup());

describe("FrozenPage", () => {
  it("substitutes text + background-image slots, leaks no token", () => {
    const { container } = render(FrozenPage, {
      props: {
        template: `<div class="frozen-root"><h1>⟦t:s0.t0⟧</h1><div class="bg" style="background-image:url(⟦i:s0.i0⟧)"></div></div>`,
        styleCss: ".x{color:red}",
        slots: [
          { key: "s0.t0", kind: "text", text: "Distinguished Design" },
          { key: "s0.i0", kind: "image", url: "https://img.prismic.io/x.jpg" },
        ],
      },
    });
    expect(container.querySelector("h1")?.textContent).toBe("Distinguished Design");
    expect(container.querySelector(".bg")?.getAttribute("style")).toContain(
      "url('https://img.prismic.io/x.jpg')",
    );
    expect(container.innerHTML).not.toContain("⟦");
    // The freeze's stylesheet lands in the head: without it the page renders
    // unstyled and nothing else here would notice.
    expect(document.head.innerHTML).toContain(".x{color:red}");
  });

  it("lets in-page links glide once the page has loaded, and only while it is up", async () => {
    const root = document.documentElement;
    const { unmount } = render(FrozenPage, {
      props: { template: `<div class="frozen-root"></div>`, styleCss: "", slots: [] },
    });
    await waitFor(() => expect(root.classList.contains(GLIDE_CLASS)).toBe(true));
    unmount();
    expect(root.classList.contains(GLIDE_CLASS)).toBe(false);
  });

  it("renders missing slots as empty without leaving a raw token", () => {
    const { container } = render(FrozenPage, {
      props: {
        template: `<div class="frozen-root"><p>⟦t:absent⟧</p></div>`,
        styleCss: "",
        slots: [],
      },
    });
    expect(container.innerHTML).not.toContain("⟦");
  });
});
