import type { MetadataRoute } from "next";
import { EMPRESA } from "@/lib/empresa";

/** Manifesto do app instalável (Android e iPhone), com o nome e os ícones da empresa desta instalação. */
export default function manifest(): MetadataRoute.Manifest {
  const pasta = EMPRESA.pastaMarca;
  return {
    id: "/",
    name: EMPRESA.app,
    short_name: EMPRESA.curto,
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#1b3f7d",
    theme_color: "#1b3f7d",
    icons: [
      { src: `${pasta}/icon-192.png`, sizes: "192x192", type: "image/png", purpose: "any" },
      { src: `${pasta}/icon-512.png`, sizes: "512x512", type: "image/png", purpose: "any" },
      { src: `${pasta}/icon-maskable-512.png`, sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: EMPRESA.logo, sizes: "any", type: "image/svg+xml" },
    ],
  };
}
