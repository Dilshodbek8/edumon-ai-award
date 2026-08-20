import { useTranslationHook } from '@esm-front/shared/hooks';
import { parseAsString, useQueryState } from 'nuqs';
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@esm-front/shared-ui';
import type { TransactionsCategory } from '@esm-front/shared/types';

interface Props {
	data: TransactionsCategory[];
	isLoading?: boolean;
}

export function TransactionsFilter({ data, isLoading }: Props) {
	const [transactionsCategory, setTransactionsCategory] = useQueryState('transactionsCategory', parseAsString);
	const transactions_category =
		transactionsCategory || (data && `${data[0]?.id}`);

	const { translate } = useTranslationHook();

	if (isLoading) {
		return (
			<div className="w-full max-w-xs">
				<div className="h-10 w-full animate-pulse rounded-md bg-gray-200 dark:bg-gray-700" />
			</div>
		);
	}

	return (
		<Select
			defaultValue={transactions_category}
			onValueChange={(value) => {
				setTransactionsCategory(value);
			}}
		>
			<SelectTrigger className="w-full max-w-56">
				<SelectValue placeholder="Select category" />
			</SelectTrigger>
			<SelectContent>
				{data?.map((item) => (
					<SelectItem key={item.id} value={String(item.id)}>
						{translate(item, 'name')}
					</SelectItem>
				))}
			</SelectContent>
		</Select>
	);
}
