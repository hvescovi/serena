import type { NextConfig } from "next";

// Faixas de IPs privados RFC 1918 + loopback + mDNS (.local) para acesso em rede local no modo dev.
// No Next.js 16, `*` casa exatamente um segmento separado por ponto (ex.: 192.168.*.*).
const PRIVATE_172_ORIGINS = Array.from(
  { length: 16 },
  (_, index) => `172.${16 + index}.*.*`
);

const nextConfig: NextConfig = {
  allowedDevOrigins: [
    "127.0.0.1",
    "192.168.*.*",
    "10.*.*.*",
    ...PRIVATE_172_ORIGINS,
    "*.local",
  ],
};

export default nextConfig;
