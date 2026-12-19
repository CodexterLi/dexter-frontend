import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  // Automatic memoization (React Compiler 1.0, via Babel; makes builds slower)
  reactCompiler: true,
  // Opt-in for PPR + `use cache`. Once enabled, dynamic code runs at request time by default
  cacheComponents: true,
  // Partial Prefetching: <Link> prefetches only the target route's static shell (App Shell), without dynamic data.
  // Since Next 16.4 it must be set explicitly when cacheComponents is on; both will be on by default in the next major version.
  partialPrefetching: true,
  experimental: {
    // Cache compiled output to disk across dev restarts (beta)
    turbopackFileSystemCacheForDev: true,
  },
};

export default nextConfig;
