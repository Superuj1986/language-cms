import { type RouteConfig, index, route } from "@react-router/dev/routes";
export default [
  index("routes/home.tsx"),
  route("account", "routes/account.tsx"),
  route("admin/users", "routes/users.tsx"),
  route("data/users", "routes/users-data.ts"),
  route(":mode", "routes/auth.tsx"),
] satisfies RouteConfig;
