import {
	type AiModelProviders,
	type AiProviderBalanceView,
	getAiProviderBalanceControllerGetBalancesQueryKey,
	handleApiError,
	useAiProviderBalanceControllerAdd,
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
import { formatUsd } from '../utils';

interface Props {
	balance: AiProviderBalanceView;
	open: boolean;
	onOpenChange: (open: boolean) => void;
}

export const AddBalanceDialog = ({ balance, open, onOpenChange }: Props) => {
	const [amount, setAmount] = useState<string>('');
	const mutation = useAiProviderBalanceControllerAdd();

	const parsed = Number(amount);
	const valid = amount !== '' && !Number.isNaN(parsed) && parsed > 0;
	const projected =
		valid && balance.remaining !== null ? balance.remaining + parsed : null;

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		if (!valid) return;

		mutation.mutate(
			{
				data: {
					provider: balance.provider as AiModelProviders,
					amount: parsed,
				},
			},
			{
				onSuccess: () => {
					toast.success('Balance added');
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
					<DialogTitle>Add balance — {balance.provider}</DialogTitle>
				</DialogHeader>
				<form onSubmit={handleSubmit} className="flex flex-col gap-4">
					<div className="flex flex-col gap-1.5">
						<Label htmlFor="add-amount">Amount to add (USD)</Label>
						<Input
							id="add-amount"
							type="number"
							min={0}
							step="any"
							value={amount}
							onChange={(e) => setAmount(e.target.value)}
							placeholder="e.g. 50.00"
						/>
						<p className="text-muted-foreground text-xs">
							Funds you just added to the provider account. Added to the current
							remaining
							{projected !== null ? ` → new balance ${formatUsd(projected)}` : '.'}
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
						<Button type="submit" loading={mutation.isPending} disabled={!valid}>
							Add
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
};
