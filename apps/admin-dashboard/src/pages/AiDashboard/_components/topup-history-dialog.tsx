import {
	type AiProviderBalanceView,
	useAiProviderBalanceControllerGetTopUps,
} from '@esm-front/shared';
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from '@esm-front/shared-ui';
import { formatUsd } from '../utils';

interface Props {
	balance: AiProviderBalanceView;
	open: boolean;
	onOpenChange: (open: boolean) => void;
}

export const TopUpHistoryDialog = ({ balance, open, onOpenChange }: Props) => {
	const { data: topUps, isLoading } = useAiProviderBalanceControllerGetTopUps(
		{ provider: balance.provider },
		{ query: { enabled: open } },
	);

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>Top-up history — {balance.provider}</DialogTitle>
				</DialogHeader>
				{isLoading ? (
					<p className="text-muted-foreground text-sm">Loading...</p>
				) : (topUps ?? []).length === 0 ? (
					<p className="text-muted-foreground text-sm">No top-ups yet.</p>
				) : (
					<ul className="flex flex-col divide-y">
						{(topUps ?? []).map((t) => (
							<li key={t.id} className="flex items-center justify-between py-2.5">
								<span className="font-medium">+{formatUsd(t.amount)}</span>
								<span className="text-muted-foreground text-sm">
									{new Date(t.created_at).toLocaleString()}
								</span>
							</li>
						))}
					</ul>
				)}
			</DialogContent>
		</Dialog>
	);
};
