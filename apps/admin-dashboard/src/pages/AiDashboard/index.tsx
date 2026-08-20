import type { AiProviderBalanceView } from '@esm-front/shared';
import { useAiProviderBalanceControllerGetBalances } from '@esm-front/shared';
import { Wrapper } from '@esm-front/shared-ui';
import { useState } from 'react';
import { AddBalanceDialog } from './_components/add-balance-dialog';
import { AiUsageSection } from './_components/ai-usage-section';
import { ProviderBalanceCard } from './_components/provider-balance-card';
import { TopUpHistoryDialog } from './_components/topup-history-dialog';
import { UpdateBalanceDialog } from './_components/update-balance-dialog';

type DialogKind = 'add' | 'correct' | 'history';

const AiDashboard = () => {
	const { data: balances, isLoading } =
		useAiProviderBalanceControllerGetBalances();

	const [active, setActive] = useState<{
		balance: AiProviderBalanceView;
		kind: DialogKind;
	} | null>(null);

	const open = (balance: AiProviderBalanceView, kind: DialogKind) =>
		setActive({ balance, kind });
	const close = () => setActive(null);

	return (
		<Wrapper>
			<h1 className="mb-6 font-semibold text-xl">AI Dashboard</h1>
			{isLoading ? (
				<p className="text-muted-foreground text-sm">Loading...</p>
			) : (
				<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
					{(balances ?? []).map((balance) => (
						<ProviderBalanceCard
							key={balance.provider}
							balance={balance}
							onAdd={() => open(balance, 'add')}
							onCorrect={() => open(balance, 'correct')}
							onHistory={() => open(balance, 'history')}
						/>
					))}
				</div>
			)}

			<AiUsageSection />

			{active?.kind === 'add' && (
				<AddBalanceDialog
					balance={active.balance}
					open
					onOpenChange={(o) => !o && close()}
				/>
			)}
			{active?.kind === 'correct' && (
				<UpdateBalanceDialog
					balance={active.balance}
					open
					onOpenChange={(o) => !o && close()}
				/>
			)}
			{active?.kind === 'history' && (
				<TopUpHistoryDialog
					balance={active.balance}
					open
					onOpenChange={(o) => !o && close()}
				/>
			)}
		</Wrapper>
	);
};

export default AiDashboard;
