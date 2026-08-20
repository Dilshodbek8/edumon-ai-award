import type { AiProviderBalanceView } from '@esm-front/shared';
import { Button } from '@esm-front/shared-ui';
import { LOW_BALANCE_THRESHOLD, formatUsd } from '../utils';

interface Props {
	balance: AiProviderBalanceView;
	/** Primary action: add funds (top-up). */
	onAdd: () => void;
	/** Secondary action: correct the balance to an exact figure (re-sync). */
	onCorrect: () => void;
	/** Open the deposit history for this provider. */
	onHistory: () => void;
}

export const ProviderBalanceCard = ({
	balance,
	onAdd,
	onCorrect,
	onHistory,
}: Props) => {
	const isSet = balance.balance_amount !== null;
	const isLow =
		balance.remaining !== null && balance.remaining < LOW_BALANCE_THRESHOLD;

	return (
		<div className="flex flex-col gap-3 rounded-xl border p-5 shadow-sm">
			<div className="flex items-center justify-between">
				<h3 className="font-semibold text-lg">{balance.provider}</h3>
				{isSet && (
					<button
						type="button"
						onClick={onHistory}
						className="text-muted-foreground text-xs underline-offset-2 hover:underline"
					>
						History
					</button>
				)}
			</div>

			{isSet ? (
				<>
					<p className={`font-bold text-3xl ${isLow ? 'text-red-600' : ''}`}>
						{formatUsd(balance.remaining)}
					</p>
					<p className="text-muted-foreground text-sm">
						Balance {formatUsd(balance.balance_amount)} · spent{' '}
						{formatUsd(balance.spent_since)}
					</p>
					{balance.synced_at && (
						<p className="text-muted-foreground text-xs">
							as of {new Date(balance.synced_at).toLocaleDateString()}
						</p>
					)}
				</>
			) : (
				<p className="text-muted-foreground text-sm">Not set</p>
			)}

			<div className="mt-1 flex gap-2">
				<Button size="sm" onClick={onAdd}>
					Add balance
				</Button>
				{isSet && (
					<Button variant="outline" size="sm" onClick={onCorrect}>
						Correct
					</Button>
				)}
			</div>
		</div>
	);
};
