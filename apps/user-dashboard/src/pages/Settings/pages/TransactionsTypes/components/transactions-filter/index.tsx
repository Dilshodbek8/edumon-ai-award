import { useTranslationHook } from '@esm-front/shared/hooks';
import { ReactSelect } from '@esm-front/shared-ui';
import type { TransactionsCategory } from '@esm-front/shared/types';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';

interface Props {
	data: TransactionsCategory[];
	isLoading?: boolean;
}

export function TransactionsFilter({ data, isLoading }: Props) {
	const [transactionsCategory, setTransactionsCategory] = useQueryState(
		'transactionsCategory',
		parseAsString,
	);

	const { t } = useTranslation();
	const { translate } = useTranslationHook();

	const options = useMemo(
		() =>
			(data ?? []).map((item) => ({
				label: translate(item, 'name'),
				value: String(item.id),
			})),
		[data, translate],
	);

	return (
		<div className="w-full max-w-56">
			<ReactSelect
				options={options}
				value={transactionsCategory ?? undefined}
				onChange={(next) => {
					setTransactionsCategory(next === undefined ? null : (next as string));
				}}
				isClearable
				isLoading={isLoading}
				placeholder={t('Kategoriyani tanlang')}
				className="w-full"
			/>
		</div>
	);
}
