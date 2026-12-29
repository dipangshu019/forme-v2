import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.svg"],
      manifest: {
        name: "FORME — Personal Fitness OS",
        short_name: "FORME",
        description: "Your private fitness and body transformation tracker.",
        theme_color: "#0b100e",
        background_color: "#0b100e",
        display: "standalone",
        orientation: "portrait",
        icons: [
          { src: "/pwa-192.svg", sizes: "192x192", type: "image/svg+xml", purpose: "any maskable" },
          { src: "/pwa-512.svg", sizes: "512x512", type: "image/svg+xml", purpose: "any maskable" }
        ]
      },
      workbox: {
        navigateFallback: "/index.html",
        runtimeCaching: [
          {
            urlPattern: ({ request }) => request.destination === "image",
            handler: "CacheFirst",
            options: { cacheName: "forme-images", expiration: { maxEntries: 40, maxAgeSeconds: 2592000 } }
          }
        ]
      }
    })
  ]
});