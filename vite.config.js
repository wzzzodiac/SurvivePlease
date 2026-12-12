import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const { VITE_WS_URL } = loadEnv(mode, process.cwd(), "VITE_WS_URL");
  const url = new URL(VITE_WS_URL || "ws://localhost:3001");
  if (!/^wss?:\/\/(?:[a-z0-9._-]+|\[[a-f0-9:]+\])(?::\d+)?$/i.test(url.origin)) {
    throw new Error("VITE_WS_URL must point to a WebSocket server");
  }
  return {
    base: "./",
    plugins: [{
      name: "game-websocket-csp",
      transformIndexHtml(html) {
        return html.replace("ws://localhost:3001", url.origin);
      },
    }],
  };
});
