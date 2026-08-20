import { useTranslationHook } from '@esm-front/shared/hooks';
import { useTransactionCategoryControllerFindAll } from '@esm-front/shared';
import {
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	Loader,
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@esm-front/shared-ui';
import type { TransactionsCategory } from '@esm-front/shared/types';
import type { Control } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { TTransactionTypeSchema } from '../../schema';

interface TranactionCategoryProps {
	control: Control<TTransactionTypeSchema>;
}

export default function TransactionsCategoryField({
	control,
}: TranactionCategoryProps) {
	const { data: transactionCategories, isLoading } =
		useTransactionCategoryControllerFindAll<TransactionsCategory[]>();
	const { t } = useTranslation();
	const { translate } = useTranslationHook();

	const options = transactionCategories?.map((item) => ({
		value: item.id,
		label: translate(item, 'name'),
	}));

	return (
		<div>
			{isLoading ? (
				<Loader />
			) : (
				<div className="mt-4">
					<FormField
						name="transaction_category"
						control={control}
						render={({ field }) => (
							<FormItem>
								<FormLabel isRequired>{t('Transaction category')}</FormLabel>
								<FormControl>
									<Select value={field.value} onValueChange={field.onChange}>
										<SelectTrigger>
											<SelectValue placeholder={t('Select transaction category')} />
										</SelectTrigger>
										<SelectContent>
											{options?.map((option) => (
												<SelectItem
													key={option.value}
													value={String(option.value)}
													className="cursor-pointer font-medium text-sm hover:bg-accent"
												>
													{option.label}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
				</div>
			)}
		</div>
	);
}
