/** Static export: `next build` writes a plain website into the "out" folder. No server needed on Netlify. */
const nextConfig = { output: 'export', images: { unoptimized: true }, reactStrictMode: false };
export default nextConfig;
