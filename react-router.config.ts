import type { Config } from "@react-router/dev/config";
import { publicOrigin } from "./app/origin.server";

export default {
  ssr: true,
  // React Router checks the host before invoking the route's full origin check.
  allowedActionOrigins: [new URL(publicOrigin).host],
} satisfies Config;
