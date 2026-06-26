/** @type {import('next').NextConfig} */
const nextConfig = {
  // Timeout do servidor Next.js para respostas longas (IA pode demorar 2-3 min)
  // Valor em segundos — 0 = sem limite
  serverExternalPackages: [],

  async rewrites() {
    const backendUrl = process.env.BACKEND_URL || 'http://72.61.5.219:8080';
    return [
      {
        source: '/api/:path*',
        destination: `${backendUrl}/api/:path*`,
      },
    ];
  },

  // Aumenta o limite de tempo de resposta do servidor Next.js
  // para rotas de API e rewrites (padrão é 30s, IA pode levar mais)
  experimental: {
    proxyTimeout: 300000, // 5 minutos em ms
  },
};

module.exports = nextConfig;
