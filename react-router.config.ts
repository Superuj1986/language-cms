import type { Config } from "@react-router/dev/config";
import { PUBLIC_ORIGIN } from "./app/config/site";

export default {
  ssr: true,
  // React Router checks the host before invoking the route's full origin check.
  allowedActionOrigins: [new URL(PUBLIC_ORIGIN).host],
} satisfies Config;
