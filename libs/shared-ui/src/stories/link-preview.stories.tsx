import type { Meta, StoryFn } from '@storybook/react';
import { LinkPreview, type LinkPreviewProps } from '../ui/link-preview';

export default {
	title: 'LinkPreview',
	component: LinkPreview,
	argTypes: {
		url: { control: 'text' },
		children: { control: 'text' },
		className: { control: 'text' },
		isStatic: { control: 'boolean' },
		imageSrc: { control: 'text' },
	},
} as Meta;

const Template: StoryFn<LinkPreviewProps> = (args) => <LinkPreview {...args} />;

export const DynamicImagePreview = Template.bind({});
DynamicImagePreview.args = {
	url: 'https://example.com',
	children: 'Preview with Dynamic Image',
};
