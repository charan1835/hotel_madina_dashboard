/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    appDir: true,
  },
  env: {
    NEXT_PUBLIC_BACKEND_API_URL: process.env.NEXT_PUBLIC_BACKEND_API_URL,
    NEXT_PUBLIC_HYGRAPH_TOKEN: process.env.NEXT_PUBLIC_HYGRAPH_TOKEN,
  }
};

export default nextConfig;
