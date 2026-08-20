/** @type {import('tailwindcss').Config} */

const { createGlobPatternsForDependencies } = require('@nx/react/tailwind');
const { join } = require('path');
const { screens, fontFamily } = require('tailwindcss/defaultTheme');

module.exports = {
	darkMode: ['class'],

	content: [
		join(
			__dirname,
			'{src,pages,components,app}/**/*!(*.stories|*.spec).{ts,tsx,html}',
		),
		// Explicit static glob for the workspace libs. Cloudflare Pages builds
		// this dashboard with `cd apps/<app> && npx vite build` (direct Vite, no
		// Nx project graph), so createGlobPatternsForDependencies() below returns
		// [] and Tailwind never scans shared-ui/shared — purging classes used
		// only there (e.g. `bg-popover`, `no-scrollbar`), which made popovers and
		// dropdowns render with a transparent background in production. This glob
		// is build-tool-agnostic and harmless when the Nx helper also resolves.
		join(
			__dirname,
			'../../libs/{shared-ui,shared}/src/**/*!(*.stories|*.spec).{ts,tsx,html}',
		),
		...createGlobPatternsForDependencies(__dirname),
	],

	theme: {
		extend: {
			colors: {
				bg: 'var(--bg-base)',
				surface: 'var(--surface)',
				surface2: 'var(--surface-2)',
				hairline: 'var(--hairline)',
				ink: 'var(--ink)',
				ink2: 'var(--ink-2)',
				muted: 'var(--muted)',
				neon: 'var(--neon)',
				'neon-glow': 'var(--neon-glow)',
				'neon-ink': 'var(--neon-ink)',
				lavender: 'var(--lavender)',
				success: 'var(--success)',
				warn: 'var(--warn)',
				danger: 'var(--danger)',
				chart1: '#855CD9',
				chart2: '#5DD0B5',
				chart3: '#F2B85C',
				chart4: '#B8A6F3',
			},

			fontFamily: {
				sans: ['Geist', ...fontFamily.sans],
				mono: ['Geist Mono', ...fontFamily.mono],
			},

			borderRadius: {
				glass: '16px',
				'glass-lg': '18px',
			},

			boxShadow: {
				neon: '0 8px 24px rgba(133,92,217,0.45)',
				'card-hover': '0 18px 50px rgba(0,0,0,0.45)',
			},

			backdropBlur: {
				glass: '18px',
			},

			letterSpacing: {
				eyebrow: '0.05em',
				display: '-0.04em',
			},

			keyframes: {
				pulse: {
					'0%,100%': { opacity: '1' },
					'50%': { opacity: '0.4' },
				},
				'fade-in': {
					from: { opacity: '0', transform: 'translateY(4px)' },
					to: { opacity: '1', transform: 'translateY(0)' },
				},
			},

			animation: {
				pulse: 'pulse 1.6s ease-in-out infinite',
				'fade-in': 'fade-in 0.16s ease-out',
			},
		},

		screens: {
			xs: '475px',
			...screens,
		},
	},
	plugins: [require('tailwindcss-animate')],
};
