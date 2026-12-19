import {
  type RouteConfig,
  index,
  layout,
  route,
} from "@react-router/dev/routes";
export default [
  index("routes/home.tsx"),
  route("account", "routes/account.tsx"),
  route("admin/users", "routes/users.tsx"),
  route("data/users", "routes/users-data.ts"),
  route("contact", "routes/contact.tsx"),
  route("admin/reading", "routes/editor.tsx"),
  route("data/reading/*", "routes/reading-data.ts"),
  layout("routes/reading.tsx", [
    route("learn", "routes/catalog.tsx", { id: "learn" }),
    route("practice", "routes/catalog.tsx", { id: "practice" }),
    route("progress", "routes/progress.tsx"),
    route("practice/:id", "routes/attempt.tsx", { id: "play" }),
    route("results/:id", "routes/attempt.tsx", { id: "results" }),
    route("results/:id/explanation/:number?", "routes/attempt.tsx", {
      id: "explain",
    }),
  ]),
  route(":mode", "routes/auth.tsx"),
] satisfies RouteConfig;
