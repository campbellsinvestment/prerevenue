/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [
      {
        source: "/preview",
        destination: "/",
        permanent: false,
      },
    ];
  },
};

module.exports = nextConfig;
