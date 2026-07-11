/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Static export so the bundle is plain HTML/JS that the sites.pplx.app
  // proxy can serve under a prefixed path. The previous `output: 'standalone'`
  // produced absolute /_next/* paths that 404 under the proxy.
  output: 'export',
  trailingSlash: true,
  // Note: assetPrefix omitted. Absolute `/_next/...` paths work in both
  // the local static server and the deploy_website proxy (which rewrites
  // asset paths at deploy time).
  // Avoid Next image optimizer (no server runtime in static export).
  images: {
    unoptimized: true,
    remotePatterns: [{ protocol: 'https', hostname: '**' }],
  },
  transpilePackages: [
    'three',
    '@react-three/fiber',
    '@react-three/drei',
    '@react-three/postprocessing',
  ],
  webpack: (config) => {
    config.module.rules.push({
      test: /\.(glsl|vs|fs|vert|frag)$/,
      type: 'asset/source',
    });
    return config;
  },
};

module.exports = nextConfig;
