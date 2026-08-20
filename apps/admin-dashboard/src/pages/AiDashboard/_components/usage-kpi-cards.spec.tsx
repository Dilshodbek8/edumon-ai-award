import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { UsageKpiCards } from './usage-kpi-cards';

const totals = {
	input_tokens: 1000,
	output_tokens: 500,
	real_cost: 25,
	client_revenue: 25,
	admin_cost: 5,
	client_cost: 20,
	profit: 0,
	client_margin: 5,
	admin_would_be: 5,
};

describe('UsageKpiCards', () => {
	it('renders the five money KPIs formatted as USD', () => {
		render(<UsageKpiCards totals={totals} remaining={300} />);
		expect(screen.getByText('Real cost')).toBeInTheDocument();
		expect(screen.getByText('Profit')).toBeInTheDocument();
		expect(screen.getByText('Admin (internal) cost')).toBeInTheDocument();
		expect(screen.getAllByText('$25.00').length).toBeGreaterThanOrEqual(2);
		expect(screen.getAllByText('$5.00').length).toBeGreaterThanOrEqual(1);
	});

	it('shows the balance-usage line', () => {
		render(<UsageKpiCards totals={totals} remaining={300} />);
		expect(screen.getByText(/Spent this period/i)).toBeInTheDocument();
		expect(screen.getByText(/\$300\.00/)).toBeInTheDocument();
	});
});
