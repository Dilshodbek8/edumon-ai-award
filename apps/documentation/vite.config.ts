/// <reference types='vitest' />
import { resolve } from 'node:path';
import { nxCopyAssetsPlugin } from '@nx/vite/plugins/nx-copy-assets.plugin';
import { nxViteTsPaths } from '@nx/vite/plugins/nx-tsconfig-paths.plugin';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig(() => ({
	root: __dirname,
	envDir: resolve(__dirname, '../..'),
	cacheDir: '../../node_modules/.vite/apps/documentation',
	server: {
		port: 4100,
		host: 'localhost',
	},
	preview: {
		port: 4100,
		host: 'localhost',
	},
	plugins: [react(), nxViteTsPaths(), nxCopyAssetsPlugin(['*.md'])],
	// Uncomment this if you are using workers.
	// worker: {
	//  plugins: [ nxViteTsPaths() ],
	// },
	build: {
		outDir: '../../dist/apps/documentation',
		emptyOutDir: true,
		reportCompressedSize: true,
		commonjsOptions: {
			transformMixedEsModules: true,
		},
	},
}));
