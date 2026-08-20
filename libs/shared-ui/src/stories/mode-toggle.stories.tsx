import type { JSX } from 'react/jsx-runtime';
import { DarkModeSwitcher } from '../ui/dark-mode-switcher';

export default {
	title: 'Mode Toggle',
	component: DarkModeSwitcher,
};

const Template = (args: JSX.IntrinsicAttributes) => (
	<DarkModeSwitcher {...args} />
);

export const Default = Template.bind({});
