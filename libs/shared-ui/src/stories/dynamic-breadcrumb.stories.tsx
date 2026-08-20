import type { Meta } from '@storybook/react';
import { type BreadcrumbItemProps, DynamicBreadcrumbs } from '../ui/breadcrumb';

export default {
	title: 'DynamicBreadcrumbs',
	component: DynamicBreadcrumbs,

	argTypes: {
		limitSubItems: {
			control: {
				type: 'number',
			},
			description: 'Limit for the number of subItems before showing a dropdown',
		},
		className: {
			control: {
				type: 'text',
			},
			description: 'Custom class name for the breadcrumb container',
		},
	},
} as Meta<typeof DynamicBreadcrumbs>;

const Template: Story<{
	items: BreadcrumbItemProps[];
	limitSubItems?: number;
	className?: string;
}> = (args) => <DynamicBreadcrumbs {...args} />;

export const Default = Template.bind({});
Default.args = {
	items: [
		{ title: 'Home', link: '/', itemOptions: {} },
		{ title: 'Documents', link: '/documents' },
		{ title: 'Reports', link: '/reports' },
	],
};

export const WithIconsAndSubItems = Template.bind({});
WithIconsAndSubItems.args = {
	items: [
		{
			title: 'Dashboard',
			link: '/dashboard',
			itemOptions: {},
		},
		{
			title: 'Projects',
			link: '/projects',
			subItems: [
				{
					title: 'Project A',
					link: '/projects/a',
					itemOptions: {},
				},
				{
					title: 'Project B',
					link: '/projects/b',
					itemOptions: {},
				},
				{
					title: 'Project C',
					link: '/projects/c',
					itemOptions: {},
				},
			],
		},
		{
			title: 'Documentation',
			link: '/documentation',
			subItems: [
				{
					title: 'API Guide',
					link: '/documentation/api',
					itemOptions: {},
				},
				{
					title: 'User Manual',
					link: '/documentation/user',
					itemOptions: {},
				},
				{
					title: 'FAQ',
					link: '/documentation/faq',
					itemOptions: {},
				},
			],
		},
	],
	limitSubItems: 2,
};

export const OverflowWithDropdown = Template.bind({});
OverflowWithDropdown.args = {
	items: [
		{
			title: 'Main',
			link: '/main',
			subItems: [
				{ title: 'Section 1', link: '/main/section1' },
				{ title: 'Section 2', link: '/main/section2' },
				{ title: 'Section 3', link: '/main/section3' },
				{ title: 'Section 4', link: '/main/section4' },
			],
		},
		{
			title: 'Category',
			link: '/category',
			subItems: [
				{ title: 'Type A', link: '/category/type-a' },
				{ title: 'Type B', link: '/category/type-b' },
				{ title: 'Type C', link: '/category/type-c' },
				{ title: 'Type D', link: '/category/type-d' },
			],
		},
	],
	limitSubItems: 3,
};

export const CustomStyling = Template.bind({});
CustomStyling.args = {
	items: [
		{ title: 'Styled', link: '/styled', itemOptions: {} },
		{ title: 'Breadcrumb', link: '/breadcrumb' },
		{ title: 'Example', link: '/example' },
	],
	className:
		'bg-gradient-to-r from-blue-500 to-purple-500 text-white px-4 py-2 rounded shadow-lg',
};
