import { defineConfig, devices } from "@playwright/test";

const PORT = 8123;

export default defineConfig({
  testDir: "./e2e",
  timeout: 120_000,
  fullyParallel: false,
  workers: 1,
  reporter: [["list"]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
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
