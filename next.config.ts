import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  // 自动 memo 化（React Compiler 1.0，经由 Babel，构建会变慢）
  reactCompiler: true,
  // PPR + `use cache` 的 opt-in。开启后 dynamic 代码默认在请求时执行
  cacheComponents: true,
  // Partial Prefetching：<Link> 只预取目标路由的静态外壳（App Shell），不带动态数据。
  // Next 16.4 起开启 cacheComponents 时必须显式设置；下个大版本两者都会默认开启。
  partialPrefetching: true,
  experimental: {
    // 把 dev 重启时的编译产物缓存到磁盘（beta）
    turbopackFileSystemCacheForDev: true,
  },
};

export default nextConfig;
