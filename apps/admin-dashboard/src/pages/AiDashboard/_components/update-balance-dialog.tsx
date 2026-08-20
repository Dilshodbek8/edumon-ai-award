import {
	type AiModelProviders,
	type AiProviderBalanceView,
	getAiProviderBalanceControllerGetBalancesQueryKey,
	handleApiError,
	useAiProviderBalanceControllerUpsert,
} from '@esm-front/shared';
import {
	Button,
	Dialog,
	DialogContent,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	Input,
	Label,
} from '@esm-front/shared-ui';
import { useState } from 'react';
import { toast } from 'react-toastify';
import { queryClient } from '../../../main';

interface Props {
	balance: AiProviderBalanceView;
	open: boolean;
	onOpenChange: (open: boolean) => void;
}

export const UpdateBalanceDialog = ({ balance, open, onOpenChange }: Props) => {
	const [amount, setAmount] = useState<string>(
		balance.balance_amount !== null ? String(balance.balance_amount) : '',
	);

	const mutation = useAiProviderBalanceControllerUpsert();

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		const parsed = Number(amount);
		if (Number.isNaN(parsed) || parsed < 0) return;

		mutation.mutate(
			{
				data: {
					provider: balance.provider as AiModelProviders,
					balance_amount: parsed,
				},
			},
			{
				onSuccess: () => {
					toast.success('Balance corrected');
					queryClient.invalidateQueries({
						queryKey: getAiProviderBalanceControllerGetBalancesQueryKey(),
					});
					onOpenChange(false);
				},
				onError: (error) => handleApiError(error),
			},
		);
	};

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>Correct balance — {balance.provider}</DialogTitle>
				</DialogHeader>
				<form onSubmit={handleSubmit} className="flex flex-col gap-4">
					<div className="flex flex-col gap-1.5">
						<Label htmlFor="balance-amount">Exact balance (USD)</Label>
						<Input
							id="balance-amount"
							type="number"
							min={0}
							step="any"
							value={amount}
							onChange={(e) => setAmount(e.target.value)}
							placeholder="e.g. 20.00"
						/>
						<p className="text-muted-foreground text-xs">
							Sets the balance to this exact figure (read it from the provider console)
							to correct drift.
						</p>
					</div>
					<DialogFooter>
						<Button
							type="button"
							variant="outline"
							onClick={() => onOpenChange(false)}
						>
							Cancel
						</Button>
						<Button
							type="submit"
							loading={mutation.isPending}
							disabled={amount === '' || Number.isNaN(Number(amount))}
						>
							Save
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
};
