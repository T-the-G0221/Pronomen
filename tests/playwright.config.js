import { defineConfig, devices } from "@playwright/test";

const PORT = 8123;

export default defineConfig({
  testDir: "./e2e",
  timeout: 120_000,
  // Jeder Test hat einen eigenen Browser-Kontext (eigene IndexedDB, eigener Service Worker)
  // → Tests teilen keinen Zustand und dürfen parallel laufen.
  fullyParallel: true,
  workers: process.env.CI ? 4 : "50%",
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    // Trace nur bei Wiederholung: Aufzeichnen kostet bei jedem Test viel CPU
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    // css/animation.css kürzt dann alle Animationen auf 0,01 ms; Konfetti/Funken entfallen
    reducedMotion: "reduce",
  },
  webServer: {
    command: `node tools/server.mjs ${PORT}`,
    cwd: "..",
    url: `http://localhost:${PORT}/index.html`,
    reuseExistingServer: true,
  },
  // Ziel ist WebKit (Safari-Engine). Notlösung, falls WebKit nicht installiert werden kann:
  //   E2E_BROWSER=msedge npm run test:e2e   (installierter Edge, gleiches iPad-Format)
  projects: process.env.E2E_BROWSER === "msedge"
    ? [
        { name: "edge-ipad-hoch", use: { ...devices["iPad (gen 7)"], browserName: "chromium", channel: "msedge" } },
        { name: "edge-ipad-quer", use: { ...devices["iPad (gen 7) landscape"], browserName: "chromium", channel: "msedge" } },
        { name: "edge-iphone", use: { ...devices["iPhone 13"], browserName: "chromium", channel: "msedge" } },
      ]
    : [
        { name: "ipad-hoch", use: { ...devices["iPad (gen 7)"], browserName: "webkit" } },
        { name: "ipad-quer", use: { ...devices["iPad (gen 7) landscape"], browserName: "webkit" } },
        { name: "iphone", use: { ...devices["iPhone 13"] } },
        { name: "iphone-se", use: { ...devices["iPhone SE"] } },
      ],
});
