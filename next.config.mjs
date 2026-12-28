/** @type {import('next').NextConfig} */
// Vercel'in görsel optimizasyon kotası (Hobby 5K/ay) dolunca /_next/image 402 döndürüyor
// ve ürün görselleri kırılıyor. Görseller kaynağından doğrudan sunulur.
const nextConfig = {
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'amarecdn.azureedge.net',
        port: '',
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;
