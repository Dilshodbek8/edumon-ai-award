/** @type {import('tailwindcss').Config} */

const { createGlobPatternsForDependencies } = require('@nx/react/tailwind');
const { join } = require('path');
const { screens, fontFamily } = require('tailwindcss/defaultTheme');
const {
	default: flattenColorPalette,
} = require('tailwindcss/lib/util/flattenColorPalette');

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
				border: 'hsl(var(--border))',
				input: 'hsl(var(--input))',
				ring: 'hsl(var(--ring))',
				background: 'hsl(var(--background))',
				foreground: 'hsl(var(--foreground))',
				'layout-background': 'hsl(var(--layout-background))',
				active: 'hsl(var(--active))',
				'vibrant-orange': 'hsl(var(--vibrant-orange))',
				veil: 'hsl(var(--veil))',
				'breadcrumb-inactive': 'hsl(var(--breadcrumb-inactive))',
				lavender: 'hsl(var(--lavender))',
				primary: {
					DEFAULT: 'hsl(var(--primary))',
					foreground: 'hsl(var(--primary-foreground))',
				},
				secondary: {
					DEFAULT: 'hsl(var(--secondary))',
					foreground: 'hsl(var(--secondary-foreground))',
				},
				destructive: {
					DEFAULT: 'hsl(var(--destructive))',
					foreground: 'hsl(var(--destructive-foreground))',
				},
				muted: {
					DEFAULT: 'hsl(var(--muted))',
					foreground: 'hsl(var(--muted-foreground))',
				},
				accent: {
					DEFAULT: 'hsl(var(--accent))',
					foreground: 'hsl(var(--accent-foreground))',
				},
				popover: {
					DEFAULT: 'hsl(var(--popover))',
					foreground: 'hsl(var(--popover-foreground))',
				},
				card: {
					DEFAULT: 'hsl(var(--card))',
					foreground: 'hsl(var(--card-foreground))',
				},
				sidebar: {
					background: 'hsl(var(--sidebar-background))',
					foreground: 'hsl(var(--sidebar-foreground))',
					primary: 'hsl(var(--sidebar-primary))',
					'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
					accent: 'hsl(var(--sidebar-accent))',
					'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
					border: 'hsl(var(--sidebar-border))',
					ring: 'hsl(var(--sidebar-ring))',
				},
			},

			fontFamily: {
				mono: ['IBM Plex Mono', ...fontFamily.mono],
			},

			borderRadius: {
				lg: 'var(--radius)',
				md: 'calc(var(--radius) - 2px)',
				sm: 'calc(var(--radius) - 4px)',
				px: '1px',
			},

			width: {
				500: '500px',
				400: '400px',
				350: '350px',
				300: '300px',
				px: '1px',
				sidebar: 'var(--sidebar-width)',
				'sidebar-mobile': 'var(--sidebar-width-mobile)',
			},

			height: {
				500: '500px',
				400: '400px',
				300: '300px',
				350: '350px',
				px: '1px',
			},

			minWidth: {
				500: '500px',
				400: '400px',
				350: '350px',
				300: '300px',
				px: '1px',
			},

			maxWidth: {
				500: '500px',
				400: '400px',
				350: '350px',
				300: '300px',
				px: '1px',
			},

			maxHeight: {
				500: '500px',
				400: '400px',
				350: '350px',
				300: '300px',
				px: '1px',
			},

			spacing: {
				px: '1px',
			},

			borderWidth: {
				px: '1px',
			},

			inset: {
				px: '1px',
			},

			margin: {
				px: '1px',
			},

			outlineWidth: {
				px: '1px',
			},

			ringWidth: {
				px: '1px',
			},
			keyframes: {
				'accordion-down': {
					from: { height: '0' },
					to: { height: 'var(--radix-accordion-content-height)' },
				},
				'accordion-up': {
					from: { height: 'var(--radix-accordion-content-height)' },
					to: { height: '0' },
				},
				'caret-blink': {
					'0%,70%,100%': { opacity: '1' },
					'20%,50%': { opacity: '0' },
				},
			},

			// Defining custom animations using the keyframes defined above
			animation: {
				'accordion-down': 'accordion-down 0.2s ease-out',
				'accordion-up': 'accordion-up 0.2s ease-out',
				'caret-blink': 'caret-blink 1.25s ease-out infinite',
			},
		},

		// Extending the screen breakpoints with a custom 'xs' size
		screens: {
			xs: '475px',
			'responsive:md-mobile': { max: '600px' },
			'responsive-mobile': { max: '768px' },
			'responsive-xs': { max: '550px' },
			...screens,
		},
	},
	plugins: [require('tailwindcss-animate'), addVariablesForColors],
};

// This plugin adds each Tailwind color as a global CSS variable, e.g. var(--gray-200).
function addVariablesForColors({ addBase, theme }) {
	const allColors = flattenColorPalette(theme('colors'));
	const newVars = Object.fromEntries(
		Object.entries(allColors)
			// Skip colors already defined via a CSS variable (e.g. the semantic
			// shadcn tokens `hsl(var(--popover))`). Re-emitting those here produces
			// a circular `--popover: hsl(var(--popover))` that resolves to an
			// invalid (transparent) color whenever it wins the cascade — which is
			// what made popovers/dropdowns render transparent in production.
			.filter(([, val]) => typeof val !== 'string' || !val.includes('var(--'))
			.map(([key, val]) => [`--${key}`, val]),
	);

	addBase({
		':root': newVars,
	});
}
