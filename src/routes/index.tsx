import { createFileRoute } from "@tanstack/react-router";
import App from "@/csrt/App";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "C.S.R.T. School Management" },
      { name: "description", content: "Plateforme de gestion scolaire du Complexe Scolaire Renaissance de Tondo." },
      { property: "og:title", content: "C.S.R.T. School Management" },
      { property: "og:description", content: "Plateforme de gestion scolaire du Complexe Scolaire Renaissance de Tondo." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: App,
});
