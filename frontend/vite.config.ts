import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),

    VitePWA({

      registerType: "autoUpdate",

      includeAssets: [
        "favicon.svg",
        "robots.txt",
        "apple-touch-icon.png"
      ],

      manifest: {

        name: "SiteManager OS",

        short_name: "SiteManager",

        description:
          "Gestion de chantier, inspections et maintenance",

        theme_color: "#0f172a",

        background_color: "#0f172a",

        display: "standalone",

        orientation: "portrait",

        start_url: "/",

        icons: [

          {
            src: "/icon-192.png",
            sizes: "192x192",
            type: "image/png"
          },

          {
            src: "/icon-512.png",
            sizes: "512x512",
            type: "image/png"
          }

        ]

      }

    })

  ]

});