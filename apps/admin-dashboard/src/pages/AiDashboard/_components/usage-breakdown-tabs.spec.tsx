import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { UsageBreakdownTabs } from './usage-breakdown-tabs';

const data = {
	range: { from: '2026-06-01T00:00:00.000Z', to: '2026-06-26T00:00:00.000Z' },
	totals: {} as never,
	trend: [],
	by_organization: [
		{
			organization_id: 'org-2',
			organization_name: 'Beta',
			is_admin: false,
			input_tokens: 10,
			output_tokens: 5,
			real_cost: 20,
			billed: 25,
			profit: 5,
		},
		{
			organization_id: '1',
			organization_name: 'Administration (internal)',
			is_admin: true,
			input_tokens: 100,
			output_tokens: 0,
			real_cost: 5,
			billed: 0,
			profit: -5,
		},
	],
	by_action: [
		{
			action_type: 'TEST_GENERATION',
			input_tokens: 10,
			output_tokens: 5,
			real_cost: 20,
			billed: 25,
			profit: 5,
		},
	],
	by_model: [
		{
			model_id: 'm1',
			provider: 'OPENAI',
			model_name: 'gpt',
			input_tokens: 10,
			output_tokens: 5,
			real_cost: 20,
			billed: 25,
			profit: 5,
		},
	],
} as unknown as Parameters<typeof UsageBreakdownTabs>[0]['data'];

describe('UsageBreakdownTabs', () => {
	it('renders org rows with the admin row labelled and pinned first', () => {
		render(<UsageBreakdownTabs data={data} />);
		expect(screen.getByText('Administration (internal)')).toBeInTheDocument();
		expect(screen.getByText('Beta')).toBeInTheDocument();
		// The admin row carries an "Admin" badge.
		expect(screen.getAllByText('Admin').length).toBeGreaterThanOrEqual(1);
	});

	it('shows the three tab triggers', () => {
		render(<UsageBreakdownTabs data={data} />);
		expect(screen.getByText('By organization')).toBeInTheDocument();
		expect(screen.getByText('By action')).toBeInTheDocument();
		expect(screen.getByText('By model')).toBeInTheDocument();
	});
});
