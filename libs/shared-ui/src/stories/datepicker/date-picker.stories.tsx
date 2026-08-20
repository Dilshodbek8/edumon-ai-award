import type { Meta, StoryObj } from '@storybook/react';
import { parseAsString, useQueryState } from 'nuqs';
import { useState } from 'react';
import { DatePicker } from '../../ui/date-picker/date-picker';

export default {
	title: 'DatePicker',
	component: DatePicker,
	argTypes: {
		onSelect: { action: 'date selected' },
	},
} as Meta;

type Story = StoryObj<typeof DatePicker>;

// Default DatePicker
export const Default: Story = {
	args: {
		selected: null,
		onSelect: () => {},
		placeholderText: 'Sanani belgilang',
		popoverPlacement: 'bottom',
	},
};

// DatePicker with selected date
export const WithSelectedDate: Story = {
	args: {
		selected: new Date(),
		onSelect: () => {},
		placeholderText: 'Sanani belgilang',
		popoverPlacement: 'bottom',
	},
};

// Disabled DatePicker
export const Disabled: Story = {
	args: {
		disabled: true,
		selected: new Date(),
		onSelect: () => {},
		placeholderText: 'Sanani belgilang',
		popoverPlacement: 'bottom',
	},
};

// DatePicker with custom placement
export const CustomPlacement: Story = {
	render: () => (
		<div className="w-auto max-w-52">
			<DatePicker
				selected={null}
				onSelect={() => {}}
				placeholderText="Sanani belgilang"
				popoverPlacement="right"
				align="end"
			/>
		</div>
	),
	parameters: {
		layout: 'centered',
	},
};

// DatePicker with disabled dates
export const DisabledDates: Story = {
	args: {
		selected: null,
		onSelect: () => {},
		placeholderText: 'Sanani belgilang',
		popoverPlacement: 'bottom',
		calendarDisabled: [
			{ from: new Date(2025, 0, 10), to: new Date(2025, 0, 20) }, // Disable specific date range
			{ before: new Date() }, // Disable all past dates
		],
	},
};

export function UsageWithStateExample() {
	const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
	return (
		<div className="w-auto max-w-52">
			<DatePicker
				selected={selectedDate}
				onSelect={(date) => setSelectedDate(date)}
				placeholderText="Sanani belgilang"
				popoverPlacement="bottom"
			/>
		</div>
	);
}

export function UsageWithQueryParams() {
	const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
	const [, setDate] = useQueryState('date', parseAsString);

	return (
		<div className="w-auto max-w-52">
			<DatePicker
				selected={selectedDate}
				onSelect={(date) => {
					setSelectedDate(date);
					setDate(date?.toISOString() ?? null);
				}}
				placeholderText="Sanani belgilang"
				popoverPlacement="bottom"
				removeFromQuery={() => setDate(null)}
			/>
		</div>
	);
}
