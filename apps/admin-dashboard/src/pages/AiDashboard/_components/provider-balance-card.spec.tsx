import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { formatUsd } from '../utils';
import { ProviderBalanceCard } from './provider-balance-card';

describe('formatUsd', () => {
	it('formats a number as USD', () => {
		expect(formatUsd(1234.5)).toBe('$1,234.50');
	});
	it('renders a dash for null', () => {
		expect(formatUsd(null)).toBe('—');
	});
});

describe('ProviderBalanceCard', () => {
	const base = {
		provider: 'OPENAI' as const,
		spent_since: 0,
		synced_at: null,
		updated_at: null,
	};

	const handlers = { onAdd: vi.fn(), onCorrect: vi.fn(), onHistory: vi.fn() };

	it('shows "Not set" state when balance is null', () => {
		render(
			<ProviderBalanceCard
				balance={{ ...base, balance_amount: null, remaining: null }}
				{...handlers}
			/>,
		);
		expect(screen.getByText(/not set/i)).toBeInTheDocument();
		// Add balance is always available; Correct/History only when set
		expect(screen.getByText(/add balance/i)).toBeInTheDocument();
		expect(screen.queryByText(/correct/i)).not.toBeInTheDocument();
		expect(screen.queryByText(/history/i)).not.toBeInTheDocument();
	});

	it('shows the remaining amount and Correct/History when set', () => {
		render(
			<ProviderBalanceCard
				balance={{
					...base,
					balance_amount: 100,
					remaining: 75,
					spent_since: 25,
					synced_at: new Date('2026-06-01').toISOString() as unknown as Date,
				}}
				{...handlers}
			/>,
		);
		expect(screen.getByText('$75.00')).toBeInTheDocument();
		expect(screen.getByText(/correct/i)).toBeInTheDocument();
		expect(screen.getByText(/history/i)).toBeInTheDocument();
	});
});
