/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  experimental: {
    // Compile only the parts of these libraries that are imported, not whole packages.
    optimizePackageImports: ["motion", "@supabase/supabase-js", "@supabase/ssr"],
  },
};

export default nextConfig;
