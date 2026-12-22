/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: 'export', // Static export için
  images: {
    unoptimized: true, // Static export için gerekli
  },
  // Trailing slashes ekle
  trailingSlash: true,
};

export default nextConfig;
