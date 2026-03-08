/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  images: {
    unoptimized: true,
  },
  distDir: 'out',
  assetPrefix: '/',
  basePath: '',
  experimental: {
    forceSwcTransforms: true,
  }
};

module.exports = nextConfig;
