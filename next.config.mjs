import { isAbsolute, resolve } from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url"
import { withSentryConfig } from "@sentry/nextjs/config"

const projectRoot = fileURLToPath(new URL(".", import.meta.url))

export function resolveObservationApiUrl(configuredUrl, isProduction) {
  const fallback = isProduction
    ? "https://minariviz-api.onrender.com"
    : "http://localhost:8000"
  const value = configuredUrl?.trim()
  if (!value) return fallback

  const url = new URL(value)
  const isLoopback = url.hostname === "localhost"
    || url.hostname.endsWith(".localhost")
    || url.hostname.startsWith("127.")
    || url.hostname === "[::1]"
    || url.hostname === "0.0.0.0"

  // Development dotenv settings must never send hosted traffic to localhost.
  if (isProduction && isLoopback) return fallback
  if (!["http:", "https:"].includes(url.protocol)) {
    throw new Error("NEXT_PUBLIC_API_URL must use HTTP or HTTPS")
  }
  return value.replace(/\/+$/, "")
}

/** @type {import('next').NextConfig} */
const handoffSourceMaps = process.env.SENTRY_MAP_HANDOFF === "true";

async function injectServerDebugIds({ distDir }) {
  const cli = process.env.SENTRY_HANDOFF_CLI;
  if (!cli || !isAbsolute(cli)) {
    throw new Error("Missing the verified Sentry CLI for the source-map handoff.");
  }
  execFileSync(cli, ["sourcemaps", "inject", "."], {
    cwd: resolve(distDir, "server"),
    env: { HOME: process.env.RUNNER_TEMP, NODE_ENV: "production" },
    stdio: "inherit",
  });
}

const nextConfig = {
  ...(process.env.NEXT_R2 === "true"
    ? { assetPrefix: "https://assets-minariviz.tsilva.eu/site-assets/next" }
    : {}),
  productionBrowserSourceMaps: handoffSourceMaps,
  ...(handoffSourceMaps ? { compiler: { runAfterProductionCompile: injectServerDebugIds } } : {}),
  async rewrites() {
    const apiUrl = resolveObservationApiUrl(
      process.env.NEXT_PUBLIC_API_URL,
      process.env.NODE_ENV === "production",
    )
    return [{ source: "/api/:path*", destination: `${apiUrl}/api/:path*` }]
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  turbopack: {
    ...(handoffSourceMaps ? { debugIds: true } : {}),
    root: projectRoot,
  },
}

const isHostedBuild = process.env.VERCEL === "1" && Boolean(process.env.VERCEL_DEPLOYMENT_ID)

const sentryWebpackPluginOptions = {
  org: process.env.SENTRY_ORG ?? "tsilva",
  project: process.env.SENTRY_PROJECT ?? "minariviz",
  silent: !process.env.CI,
  bundleSizeOptimizations: { excludeDebugStatements: true },
  useRunAfterProductionCompileHook: isHostedBuild && !handoffSourceMaps ? undefined : false,
  webpack: { disableSentryConfig: !isHostedBuild },
  sourcemaps: { disable: handoffSourceMaps || !isHostedBuild || !process.env.SENTRY_AUTH_TOKEN },
  ...(isHostedBuild && !handoffSourceMaps && process.env.SENTRY_AUTH_TOKEN
    ? {
        authToken: process.env.SENTRY_AUTH_TOKEN,
        widenClientFileUpload: true,
      }
    : {}),
}

export default withSentryConfig(nextConfig, sentryWebpackPluginOptions)
