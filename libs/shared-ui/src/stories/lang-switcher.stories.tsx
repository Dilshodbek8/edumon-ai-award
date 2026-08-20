import { i18n } from '@esm-front/shared';
import type { Meta, StoryFn } from '@storybook/react';
import { I18nextProvider } from 'react-i18next';
import { LanguageSwitcher } from '../ui/language-switcher';

const meta: Meta<typeof LanguageSwitcher> = {
	title: 'LanguageSwitcher',
	component: LanguageSwitcher,
	argTypes: {
		className: { control: 'text' },
	},
};

export default meta;

i18n.init();

const Template: StoryFn<typeof LanguageSwitcher> = (args) => (
	<I18nextProvider i18n={i18n}>
		<div className="flex justify-center p-4">
			<LanguageSwitcher {...args} />
		</div>
	</I18nextProvider>
);

export const Default = Template.bind({});
Default.args = {};
