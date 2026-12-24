// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// Never set ssr.external or resolve.external: the Worker has no runtime module resolution, so
// the build fails. Never add compression (compressPublicAssets, vite-plugin-compression):
// hosting already compresses at the edge.
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { VitePWA } from "vite-plugin-pwa";
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  vite: { plugins: [VitePWA({ registerType: "autoUpdate", injectRegister: null, outDir: "dist/client", devOptions: { enabled: false }, manifest: false, workbox: { navigateFallback: null, globPatterns: ["**/*.{js,css,png,svg,woff2}"], runtimeCaching: [{ urlPattern: ({request,url}) => request.mode === "navigate" && !url.pathname.startsWith("/~oauth") && !url.pathname.startsWith("/_serverFn") && !url.pathname.startsWith("/dashboard") && !url.pathname.startsWith("/favourites") && !url.pathname.startsWith("/auth") && !url.pathname.startsWith("/reset-password"), handler: "NetworkFirst" }] } })] },
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});
