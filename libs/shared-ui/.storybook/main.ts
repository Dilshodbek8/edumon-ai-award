import type { StorybookConfig } from '@storybook/react-vite';

const config: StorybookConfig = {
	stories: ['../src/stories/**/*.@(mdx|stories.@(tsx|jsx|js|ts|md|mdx))'],
	addons: ['@nx/react/plugins/storybook', '@chromatic-com/storybook'],
	framework: {
		name: '@storybook/react-vite',
		options: {},
	},
	logLevel: 'debug', // Configures Storybook's logs in the browser terminal. Useful for debugging.
};

export default config;
