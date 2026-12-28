import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { QueryClient } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// End to end through the real router, loaders and query client (only the network is faked).
// The first render waits for lazily loaded chunks, which a cold transform can make slow.
const LOAD = { timeout: 20_000 };

let activeClient: QueryClient | undefined;

// resetModules gives each test a fresh i18n instance: load its catalogues like main.tsx does.
async function loadApp() {
  await (await import("@/i18n/i18n")).initI18n();
  activeClient = (await import("./query-client")).queryClient;
  return (await import("./App")).App;
}
describe("App", () => {
  afterEach(async () => {
    // Background track queries (useTracks) may still be resolving when a test ends; cancel them
    // so they cannot log from a torn-down vmThreads context.
    await activeClient?.cancelQueries();
    activeClient = undefined;
  });

  beforeEach(() => {
    localStorage.clear();
    vi.resetModules();
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request) => {
        const url = String(input instanceof Request ? input.url : input);
        const body = url.endsWith("/firmware/index.json")
          ? { envs: [] }
          : { env: "none", about: "", files: [] };
        return new Response(JSON.stringify(body));
      }),
    );
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        observe() {}
        disconnect() {}
      },
    );
  });

  it("opens a lesson from its URL and remembers a ticked step", async () => {
    window.location.hash = "#/lessons/02";
    const App = await loadApp();
    render(<App />);
    expect(
      await screen.findByRole("heading", { name: "An LED on the breadboard" }, LOAD),
    ).toBeTruthy();

    const first = screen.getAllByRole("checkbox")[0]!;
    await userEvent.click(first);
    expect(JSON.parse(localStorage.getItem("esp-ticks") ?? "{}")).toEqual({ "02-0": true });
    expect(localStorage.getItem("esp-lesson")).toBe('"02"');
  });

  it("shows a 404 for an unknown lesson", async () => {
    window.location.hash = "#/lessons/Z9";
    const App = await loadApp();
    render(<App />);
    expect(await screen.findByText("Nothing on this pin.", undefined, LOAD)).toBeTruthy();
  });

  it("opens on the labs map, with the last lesson one click away", async () => {
    localStorage.setItem("esp-lesson", '"02"');
    window.location.hash = "#/";
    const App = await loadApp();
    render(<App />);
    expect(await screen.findByRole("heading", { name: "All labs" }, LOAD)).toBeTruthy();
    expect(screen.getByText("Pick up where you left off")).toBeTruthy();
    expect(screen.getByRole("link", { name: /Continue the lab/ }).getAttribute("href")).toBe(
      "#/lessons/02",
    );
  });

  it("opens a shared link in Portuguese (Brazil)", async () => {
    window.location.hash = "#/?lang=pt";
    const App = await loadApp();
    render(<App />);
    expect(await screen.findByRole("heading", { name: "Todos os laboratórios" }, LOAD)).toBeTruthy();
    expect(document.documentElement.lang).toBe("pt-BR");
    expect(document.documentElement.dir).toBe("ltr");
    expect(localStorage.getItem("esp-locale")).toBe('"pt"');
  });

  // Last: the language it switches to outlives the test (its router keeps the page URL).
  it("opens a shared link in its language, then keeps the language in the URL", async () => {
    window.location.hash = "#/lessons/02?lang=fr";
    const App = await loadApp();
    render(<App />);
    expect(
      await screen.findByRole("heading", { name: "Une LED sur la plaque d'essai" }, LOAD),
    ).toBeTruthy();
    expect(document.documentElement.lang).toBe("fr");
    expect(localStorage.getItem("esp-locale")).toBe('"fr"');

    // An in-app link carries no ?lang: the URL gets it back once the page has loaded.
    await (await import("./router")).router.navigate("/lessons/01");
    await vi.waitFor(() => expect(window.location.hash).toBe("#/lessons/01?lang=fr"));
  });

  it("opens a shared link in Persian and applies RTL direction", async () => {
    window.location.hash = "#/lessons/02?lang=fa";
    const App = await loadApp();
    render(<App />);
    expect(
      await screen.findByRole("heading", { name: "یک LED روی بردبورد" }, LOAD),
    ).toBeTruthy();
    expect(document.documentElement.lang).toBe("fa");
    expect(document.documentElement.dir).toBe("rtl");
    expect(localStorage.getItem("esp-locale")).toBe('"fa"');
  });
});
