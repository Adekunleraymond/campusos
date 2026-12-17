import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "CampusOS — Your Student Life, Connected",
    short_name: "CampusOS",
    description: "A connected digital home for learning, opportunities and student life.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#090b18",
    theme_color: "#090b18",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }
    ]
  };
}
