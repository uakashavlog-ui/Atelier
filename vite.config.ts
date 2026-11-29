import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  const hasFirebasePkg = fs.existsSync(
    path.resolve(import.meta.dirname, 'node_modules/firebase/package.json'),
  );

  return {
    plugins: [
      react(),
      tailwindcss(),
      ...(!hasFirebasePkg
        ? [
            {
              name: 'optional-firebase-fallback',
              resolveId(id: string) {
                if (id === 'firebase/app' || id === 'firebase/auth') {
                  return `\0virtual:${id}`;
                }
                return null;
              },
              load(id: string) {
                if (id === '\0virtual:firebase/app') {
                  return 'export const initializeApp = () => null; export const getApps = () => [];';
                }
                if (id === '\0virtual:firebase/auth') {
                  return 'export const getAuth = () => null; export class GoogleAuthProvider { addScope() {} setCustomParameters() {} static credentialFromResult() { return null; } } export const signInWithPopup = async () => { throw new Error("Google Drive OAuth is not configured."); }; export const signOut = async () => {};';
                }
                return null;
              },
            },
          ]
        : []),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(import.meta.dirname, 'dist');
          const srcAssets = path.resolve(import.meta.dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
