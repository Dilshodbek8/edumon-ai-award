import { MinimalTiptapEditor } from '../ui/minimal-tiptap';

import type { Meta, StoryObj } from '@storybook/react';

const meta: Meta<typeof MinimalTiptapEditor> = {
	title: 'Minimal Tiptap Editor',
	component: MinimalTiptapEditor,
	tags: ['autodocs'],
};

type Story = StoryObj<typeof MinimalTiptapEditor>;

export default meta;

export const Default: Story = {};

export const WithoutToolbar: Story = {
	args: {
		hideToolbar: true,
	},
};

export const ReadOnly: Story = {
	args: {
		readOnly: true,
	},
};

export const WithMarkdown: Story = {
	args: {
		value: `
    <p>
      Markdown shortcuts make it easy to format the text while typing.
    </p>
    <p>
      To test that, start a new line and type <code>#</code> followed by a space to get a heading. Try <code>#</code>, <code>##</code>, <code>###</code>, <code>####</code>, <code>#####</code>, <code>######</code> for different levels.
    </p>
    <p>
      Those conventions are called input rules in Tiptap. Some of them are enabled by default. Try <code>></code> for blockquotes, <code>*</code>, <code>-</code> or <code>+</code> for bullet lists, or <code>\`foobar\`</code> to highlight code, <code>~~tildes~~</code> to strike text, or <code>==equal signs==</code> to highlight text.
    </p>
    <p>
      You can overwrite existing input rules or add your own to nodes, marks and extensions.
    </p>
    <p>
      For example, we added the <code>Typography</code> extension here. Try typing <code>(c)</code> to see how it’s converted to a proper © character. You can also try <code>-></code>, <code>>></code>, <code>1/2</code>, <code>!=</code>, or <code>--</code>.
    </p>
    `,
	},
};
