/** @type {import('next').NextConfig} */

// O GitHub Pages serve o site sob /<repositorio>/. Quando BASE_PATH está definido
// (build de deploy), o Next.js gera uma exportação estática (out/) com o caminho
// base correto. Em desenvolvimento local o BASE_PATH não é definido e o site
// continua na raiz.
const nextConfig = {
  reactStrictMode: false,
  basePath: process.env.BASE_PATH || "",
  output: process.env.BASE_PATH ? "export" : undefined,
};

export default nextConfig;
