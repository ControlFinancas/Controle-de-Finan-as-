/** @type {import('next').NextConfig} */
const nextConfig = {
  // Exportação estática: gera a pasta out/ com HTML/CSS/JS puros,
  // que o Capacitor empacota dentro do aplicativo Android/iOS.
  output: 'export',
  // Desligado de propósito: a lógica original da página é imperativa
  // (listeners registrados uma única vez em useEffect). Com o StrictMode
  // ligado, o React executaria os efeitos duas vezes em desenvolvimento
  // e os listeners seriam duplicados.
  reactStrictMode: false,
};

module.exports = nextConfig;
