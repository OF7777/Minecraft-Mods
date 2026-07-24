/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.modrinth.com',
      },
      {
        protocol: 'https',
        hostname: 'staging-cdn.modrinth.com',
      },
      {
        protocol: 'https',
        hostname: 'media.forgecdn.net',
      },
      {
        protocol: 'https',
        hostname: 'avatars.curseforge.com',
      },
    ],
  },
};

export default nextConfig;
