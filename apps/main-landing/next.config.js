// Load workspace-root .env.* files before Next's app-dir loader runs.
// Without this, NEXT_PUBLIC_BASE_URL is undefined in the dev server and
// libs/shared falls back to the production hardcoded URL. Next will still
// auto-load app-dir env files after this runs; @next/env preserves
// already-set values, so workspace-root wins by default and per-app files
// only take effect when the workspace-root file omits a key.
const path = require('path');
const { loadEnvConfig } = require('@next/env');
const isDev = process.env.NODE_ENV !== 'production';
loadEnvConfig(path.resolve(__dirname, '../..'), isDev);

const { composePlugins, withNx } = require('@nx/next');
/**
 * @type {import('@nx/next/plugins/with-nx').WithNxOptions}
 **/
const nextConfig = {
	// Emit a self-contained server (.next/standalone) for a lean Docker image.
	// outputFileTracingRoot is pinned to the workspace root so the standalone
	// layout is deterministic in the monorepo: standalone/node_modules +
	// standalone/apps/main-landing/server.js (the Dockerfile relies on this).
	output: 'standalone',
	outputFileTracingRoot: path.join(__dirname, '../..'),
	nx: {
		svgr: false,
	},
	devIndicators: {
		buildActivity: false,
	},
	images: {
		unoptimized: true,
		remotePatterns: [
			{
				protocol: 'https',
				hostname: 'images.unsplash.com',
				port: '',
				pathname: '**',
			},
			{
				protocol: 'https',
				hostname: 'github.com',
			},
			{
				protocol: 'https',
				hostname: 'boshoq-ems.s3.eu-north-1.amazonaws.com',
			},
			{
				protocol: 'https',
				hostname: 'edumon.uz',
			},
		],
	},
	typescript: {
		ignoreBuildErrors: true,
	},
	webpack: (config) => {
		config.resolve.alias.canvas = false;
		config.resolve.alias.encoding = false;
		return config;
	},
};

const plugins = [withNx];

module.exports = composePlugins(...plugins)(nextConfig);
