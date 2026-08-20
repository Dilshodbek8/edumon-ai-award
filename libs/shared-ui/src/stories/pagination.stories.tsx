import type { Meta, StoryFn } from '@storybook/react';
import { Pagination } from '../ui/pagination';

const meta: Meta<typeof Pagination> = {
	title: 'Pagination',
	component: Pagination,
	argTypes: {
		total: { control: { type: 'number' } },
		isRowsAdjustable: { control: { type: 'boolean' } },
		dataPerPage: { control: { type: 'select', options: ['10', '25', '50'] } },
	},
};

export default meta;

const Template: StoryFn<typeof Pagination> = (args) => <Pagination {...args} />;

export const Default = Template.bind({});
Default.args = {
	total: 100,
};

export const CustomRowsPerPage = Template.bind({});
CustomRowsPerPage.args = {
	total: 200,
	dataPerPage: ['5', '15', '30', '50'],
};

export const NoRowAdjustment = Template.bind({});
NoRowAdjustment.args = {
	total: 150,
	isRowsAdjustable: false,
};

export const LargeDataset = Template.bind({});
LargeDataset.args = {
	total: 1000,
};

export const SmallDataset = Template.bind({});
SmallDataset.args = {
	total: 15,
};

export const InitialPageState = Template.bind({});
InitialPageState.args = {
	total: 300,
};
