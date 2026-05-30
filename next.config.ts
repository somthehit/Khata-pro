import { withSentryConfig } from "@sentry/nextjs";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {};

export default withSentryConfig(nextConfig, {
  org: "divya-agro-farm",
  project: "khatapro-nextjs",
  silent: !process.env.CI,
});
