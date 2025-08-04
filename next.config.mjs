/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ['pdf-parse', 'pdfjs-dist'],
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        path: false,
        crypto: false,
        canvas: false,
        stream: false,
        util: false,
      }
    }
    
    // Configuration pour pdfjs-dist
    config.module.rules.push({
      test: /pdfjs-dist/,
      type: 'javascript/auto',
    })
    
    // Ignorer les modules problématiques côté serveur
    if (isServer) {
      config.externals.push({
        canvas: 'commonjs canvas',
        'canvas-prebuilt': 'commonjs canvas-prebuilt',
      })
    }
    
    return config
  },
}

export default nextConfig


