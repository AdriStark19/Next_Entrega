import path from 'node:path'
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  turbopack: {
    // La raíz es esta carpeta. Sin esto Next busca lockfiles hacia arriba y encuentra uno
    // suelto en la carpeta de usuario.
    root: path.join(__dirname),
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
  // src/lib/modelos.ts lee src/data/modelos.json con fs en tiempo de ejecución: nos aseguramos de que
  // el JSON viaja con las funciones del servidor al desplegar en Vercel.
  outputFileTracingIncludes: {
    '/**': ['./src/data/**/*.json'],
  },
}

export default nextConfig
