import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

function rnAssetRequirePlugin(): Plugin {
  const requireRegex = /require\(\s*(['"])([^'"]+\.(?:png|jpe?g|gif|webp|svg))\1\s*\)/g;
  return {
    name: 'rn-asset-require',
    enforce: 'pre',
    transform(code, id) {
      if (id.includes('node_modules') || !/\.[jt]sx?$/.test(id)) {
        return null;
      }
      if (!requireRegex.test(code)) {
        return null;
      }
      requireRegex.lastIndex = 0;
      const imports: string[] = [];
      let index = 0;
      const nextCode = code.replace(requireRegex, (_match, _quote, assetPath) => {
        const varName = `__rnAsset${index++}`;
        imports.push(`import ${varName} from '${assetPath}';`);
        return varName;
      });
      return {
        code: `${imports.join('\n')}\n${nextCode}`,
        map: null,
      };
    },
  };
}

export default defineConfig({
  plugins: [rnAssetRequirePlugin(), react()],
  define: {
    __DEV__: JSON.stringify(process.env.NODE_ENV !== 'production'),
    global: 'globalThis',
  },
  resolve: {
    alias: {
      'react-native': 'react-native-web',
    },
    extensions: [
      '.web.tsx',
      '.web.ts',
      '.web.jsx',
      '.web.js',
      '.tsx',
      '.ts',
      '.jsx',
      '.js',
    ],
  },
  optimizeDeps: {
    exclude: ['react-native-safe-area-context'],
  },
  server: {
    port: 5173,
    strictPort: true,
    host: 'localhost',
  },
});
