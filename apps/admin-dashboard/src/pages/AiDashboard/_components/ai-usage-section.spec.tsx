import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@esm-front/shared', async (importActual) => ({
	// Keep all real exports (shared-ui constants depend on e.g. WordType);
	// override only the two data hooks the section calls.
	...(await importActual<typeof import('@esm-front/shared')>()),
	useAiUsageAnalyticsControllerGetAnalytics: () => ({
		data: {
			range: { from: '2026-06-01T00:00:00.000Z', to: '2026-06-26T00:00:00.000Z' },
			totals: {
				input_tokens: 1000,
				output_tokens: 500,
				real_cost: 25,
				client_revenue: 25,
				admin_cost: 5,
				client_cost: 20,
				profit: 0,
				client_margin: 5,
				admin_would_be: 5,
			},
			trend: [],
			by_organization: [],
			by_action: [],
			by_model: [],
		},
		isLoading: false,
	}),
	useAiProviderBalanceControllerGetBalances: () => ({
		data: [
			{
				provider: 'OPENAI',
				remaining: 300,
				balance_amount: 320,
				spent_since: 20,
				synced_at: null,
				updated_at: null,
			},
		],
		isLoading: false,
	}),
}));

import { AiUsageSection } from './ai-usage-section';

describe('AiUsageSection', () => {
	it('renders the heading and KPI labels when data is loaded', () => {
		render(<AiUsageSection />);
		expect(screen.getByText(/Usage & profit/i)).toBeInTheDocument();
		expect(screen.getByText('Real cost')).toBeInTheDocument();
		expect(screen.getByText('Profit')).toBeInTheDocument();
	});
});
