/// <reference types='vitest' />
import { resolve } from 'node:path';
import { nxViteTsPaths } from '@nx/vite/plugins/nx-tsconfig-paths.plugin';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Telegram Mini App local testing.
//
// Telegram only opens Mini Apps over HTTPS, so the dev server is reached
// through a tunnel (ngrok / cloudflared). That breaks the normal dev setup
// in one specific way: the page is then served from `https://<tunnel>` while
// VITE_BASE_URL still points at `http://localhost:5000`, and an HTTPS page
// may not call an HTTP origin (mixed content). On a phone `localhost` isn't
// this machine at all.
//
// Setting TUNNEL_URL fixes both: API calls are pointed back at the tunnel
// origin (same-origin, so no mixed content) and the proxy below forwards
// them to the local gateway. Leave TUNNEL_URL unset and nothing changes —
// normal `nx serve parent-dashboard` behaves exactly as before.
//
//   TUNNEL_URL=https://xxxx.ngrok-free.app npx nx serve parent-dashboard
const tunnelUrl = process.env.TUNNEL_URL;
const API_TARGET = process.env.API_TARGET || 'http://localhost:5000';

export default defineConfig({
	root: __dirname,
	envDir: resolve(__dirname, '../..'),
	cacheDir: '../../node_modules/.vite/apps/parent-dashboard',
	// Only rewritten while tunnelling; otherwise the value from
	// .env.development is used untouched.
	define: tunnelUrl
		? { 'import.meta.env.VITE_BASE_URL': JSON.stringify(tunnelUrl) }
		: {},
	server: {
		port: 4250,
		// Bind all interfaces when tunnelling so the tunnel agent (and a
		// phone on the same LAN) can reach the dev server.
		host: tunnelUrl ? true : 'localhost',
		// Forward API + websocket traffic to the local gateway so the
		// Mini App can talk to the backend over the single HTTPS tunnel.
		// Harmless when not tunnelling: nothing requests a relative /api
		// while VITE_BASE_URL is absolute.
		proxy: {
			'/api': { target: API_TARGET, changeOrigin: true },
			'/socket.io': { target: API_TARGET, changeOrigin: true, ws: true },
		},
		// Allow tunnel-provider domains so the Telegram Mini App
		// (or remote browser) can reach the dev server via ngrok /
		// cloudflared / localtunnel. Wildcard pattern starting with
		// `.` matches any subdomain — no need to update on every
		// tunnel restart that hands out a new random subdomain.
		allowedHosts: [
			'.ngrok-free.app',
			'.ngrok.app',
			'.ngrok.io',
			'.trycloudflare.com',
			'.loca.lt',
		],
		fs: {
			allow: [resolve(__dirname, '../..')],
		},
	},

	preview: {
		port: 4350,
		host: 'localhost',
	},

	plugins: [react(), nxViteTsPaths()],

	build: {
		outDir: '../../dist/apps/parent-dashboard',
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
			reportsDirectory: '../../coverage/apps/parent-dashboard',
			provider: 'v8',
		},
	},

	optimizeDeps: {
		exclude: ['@nx/react/typings/cssmodule.d.ts', '@nx/react/typings/image.d.ts'],
	},
});
