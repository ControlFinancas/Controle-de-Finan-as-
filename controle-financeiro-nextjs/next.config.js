/** @type {import('next').NextConfig} */
const nextConfig = {
  // Desligado de propósito: a lógica original da página é imperativa
  // (listeners registrados uma única vez em useEffect). Com o StrictMode
  // ligado, o React executaria os efeitos duas vezes em desenvolvimento
  // e os listeners seriam duplicados.
  reactStrictMode: false,
};

module.exports = nextConfig;
