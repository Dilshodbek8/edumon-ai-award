/** @type {import('tailwindcss').Config} */
const { createGlobPatternsForDependencies } = require('@nx/react/tailwind');
const { join } = require('path');

const { fontFamily } = require('tailwindcss/defaultTheme');
import flattenColorPalette from 'tailwindcss/lib/util/flattenColorPalette';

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

module.exports = {
	darkMode: ['class'],
	content: [
		join(
			__dirname,
			'{src,pages,components,app}/**/*!(*.stories|*.spec).{ts,tsx,html}',
		),
		// Explicit static glob for the workspace libs. main-landing is built in
		// Docker via plain `npx next build` (NOT `nx build`), so the Nx project
		// graph is unavailable and createGlobPatternsForDependencies() below
		// returns []. Without this, Tailwind never scans shared-ui/shared and
		// purges classes used only there (e.g. the lang-switcher flag wrapper
		// `h-4 w-4 [&_svg]:size-full`), distorting the flag in prod. This glob
		// is build-tool-agnostic and harmless when the Nx helper also resolves.
		join(
			__dirname,
			'../../libs/{shared-ui,shared}/src/**/*!(*.stories|*.spec).{ts,tsx,html}',
		),
		...createGlobPatternsForDependencies(__dirname),
	],
	theme: {
		container: {
			center: true,
			padding: '1rem',
		},
		screens: {
			sm: '640px',
			md: '900px',
			lg: '1000px',
			xl: '1200px',
			'2xl': '1400px',
		},
		extend: {
			width: {
				500: '500px',
				400: '400px',
				350: '350px',
				300: '300px',
				px: '1px',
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

			colors: {
				border: 'hsl(var(--border))',
				input: 'hsl(var(--input))',
				ring: 'hsl(var(--ring))',
				background: 'hsl(var(--background))',
				foreground: 'hsl(var(--foreground))',
				brand: 'hsl(var(--brand))',
				'brand-foreground': 'hsl(var(--brand-foreground))',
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
			},
			fontSize: {
				xs: '.75rem',
				sm: '.875rem',
				base: '1rem',
				lg: '1.125rem',
				xl: '1.25rem',
				'2xl': '1.5rem',
				'3xl': '1.875rem',
				'4xl': '2.25rem',
				'5xl': '3rem',
				'6xl': '4rem',
				'7xl': '5rem',
				label: '15px',
			},
			fontWeight: {
				thin: 50,
				extralight: 150,
				light: 250,
				normal: 300,
				medium: 350,
				semibold: 500,
				bold: 600,
				extrabold: 700,
				black: 800,
			},
			fontFamily: {
				sans: ['var(--font-sans)', ...fontFamily.sans],
				display: [
					'var(--font-display)',
					'ui-serif',
					'Georgia',
					...fontFamily.serif,
				],
			},
			borderRadius: {
				lg: 'var(--radius)',
				md: 'calc(var(--radius) - 2px)',
				sm: 'calc(var(--radius) - 4px)',
			},
			animation: {
				'accordion-down': 'accordion-down 0.2s ease-out',
				marquee: 'marquee var(--duration) linear infinite',
				'marquee-vertical': 'marquee-vertical var(--duration) linear infinite',
				'accordion-up': 'accordion-up 0.2s ease-out',
				appear: 'appear 0.5s ease-out forwards',
				'appear-zoom': 'appear-zoom 0.8s ease-out forwards',
			},
			keyframes: {
				'accordion-down': {
					from: { height: 0 },
					to: { height: 'var(--radix-accordion-content-height)' },
				},
				'accordion-up': {
					from: { height: 'var(--radix-accordion-content-height)' },
					to: { height: 0 },
				},
				marquee: {
					from: { transform: 'translateX(0)' },
					to: { transform: 'translateX(calc(-100% - var(--gap)))' },
				},
				'marquee-vertical': {
					from: { transform: 'translateY(0)' },
					to: { transform: 'translateY(calc(-100% - var(--gap)))' },
				},
				appear: {
					'0%': {
						opacity: '0',
						transform: 'translateY(10px)',
					},
					'100%': {
						opacity: '1',
						transform: 'translateY(0)',
					},
				},
				'appear-zoom': {
					'0%': {
						opacity: '0',
						transform: 'scale(0.98)',
					},
					'100%': {
						opacity: '1',
						transform: 'scale(1)',
					},
				},
			},
		},
	},
	plugins: [require('tailwindcss-animate'), addVariablesForColors],
};
