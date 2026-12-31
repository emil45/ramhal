import { randomUUID } from "node:crypto";

import { withPayload } from "@payloadcms/next/withPayload";
import type { NextConfig } from "next";
import { PHASE_PRODUCTION_BUILD } from "next/constants";

import { readAppEnvironment } from "./src/lib/platform/appEnvironment";
import { SITE_VERSION_HEADER } from "./src/lib/platform/siteVersion";

// Names this build. Every build gets a new name, even of the same commit, because a page opened before a
// publish cannot refresh its forms after it. Kept in the environment because the build reads this file in
// several processes, which must all agree.
const siteVersion = (process.env.SITE_VERSION ??= randomUUID());

const remoteMediaPattern = process.env.S3_PUBLIC_URL
  ? new URL(`${process.env.S3_PUBLIC_URL.replace(/\/$/, "")}/**`)
  : null;

const youtubeThumbnailPattern = {
  protocol: "https" as const,
  hostname: "i.ytimg.com",
  port: "",
  pathname: "/vi/**",
  search: "",
};

const nextConfig: NextConfig = {
  // Recorded into the build so the server can refuse to start under a
  // different APP_ENV than the one its prerendered pages were built for
  // (src/lib/platform/appEnvironment.ts). Also makes a build without APP_ENV fail here.
  env: { BUILT_FOR_APP_ENV: readAppEnvironment(), SITE_VERSION: siteVersion },
  headers: async () => [{ source: "/admin/:path*", headers: [{ key: SITE_VERSION_HEADER, value: siteVersion }] }],
  images: {
    // Cloudflare resizes 5,000 different picture and width pairs a month for free and refuses the rest. Next's own
    // sixteen widths would use that up on a few hundred pictures; no stored picture is wider than 1600.
    deviceSizes: [640, 828, 1200, 1920],
    imageSizes: [48, 96, 128, 256, 384],
    // Restrict Next's image proxy to this deployment's own media bucket. Local
    // development uses same-origin files and therefore needs no remote pattern.
    remotePatterns: remoteMediaPattern
      ? [remoteMediaPattern, youtubeThumbnailPattern]
      : [youtubeThumbnailPattern],
  },
};

// The database adapter's schema generator: 5 MB that only `npm run migrate:create` uses, on the development
// server. Left in the published site, Cloudflare reads all of it each time it starts a server.
const WITHOUT_SCHEMA_GENERATOR: NextConfig = {
  turbopack: { resolveAlias: { "drizzle-kit/api": "./src/lib/platform/schemaGeneratorLeftOut.ts" } },
};

const configForPhase = (phase: string): NextConfig =>
  withPayload(phase === PHASE_PRODUCTION_BUILD ? { ...nextConfig, ...WITHOUT_SCHEMA_GENERATOR } : nextConfig);

export default configForPhase;
