/// <reference types='vitest' />
import { resolve } from 'node:path';
import { nxViteTsPaths } from '@nx/vite/plugins/nx-tsconfig-paths.plugin';
import react from '@vitejs/plugin-react';
import ReactComponentName from 'react-scan/react-component-name/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	root: __dirname,
	envDir: resolve(__dirname, '../..'),
	cacheDir: '../../node_modules/.vite/apps/user-dashboard',
	server: {
		port: 4200,
		host: 'localhost',
	},

	preview: {
		port: 4300,
		host: 'localhost',
	},

	plugins: [react(), nxViteTsPaths(), ReactComponentName({})],

	build: {
		outDir: '../../dist/apps/user-dashboard',
		reportCompressedSize: true,
		commonjsOptions: {
			transformMixedEsModules: true,
		},
	},

	test: {
		globals: true,
		environment: 'jsdom',
		include: ['src/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],

		reporters: ['default'],
		coverage: {
			reportsDirectory: '../../coverage/apps/user-dashboard',
			provider: 'v8',
		},
	},

	optimizeDeps: {
		exclude: ['@nx/react/typings/cssmodule.d.ts', '@nx/react/typings/image.d.ts'],
	},
});
