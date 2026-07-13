/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "cdn.diginacape.co.ke" },
      { protocol: "https", hostname: "cdn.capedigital.co.ke" },
    ],
  },
};
export default nextConfig;
