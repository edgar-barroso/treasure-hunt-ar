import type { NextConfig } from "next";

const isDevelopment = process.env.NODE_ENV === 'development';

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    remotePatterns: [
      // Em produção, adicione o domínio real do seu servidor de imagens
      // Ex: { protocol: 'https', hostname: 'seu-dominio.com' }
      ...(isDevelopment ? [
        {
          protocol: 'http' as const,
          hostname: 'localhost',
          port: '9000',
        }
      ] : []),
    ],
    // Em produção, as imagens devem estar em um CDN/Storage público (S3, Cloudinary, etc)
    // Em desenvolvimento, desabilitamos otimização para permitir localhost
    unoptimized: isDevelopment,
  },
};

export default nextConfig;
