import { useTransactionTypesControllerGetSingleTransactionTypes } from '@esm-front/shared';
import {
	Button,
	CredenzaClose,
	CredenzaFooter,
	FormInput,
	Loader,
} from '@esm-front/shared-ui';
import type { SetPageActions } from '@esm-front/shared/interface';
import type { TransactionsTypes } from '@esm-front/shared/types';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import { useEffect } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useTransactionsFormSubmit } from '../hooks/useTransactionsTypesForm';
import { parseAsString, useQueryState } from 'nuqs';
import type { TTransactionTypeSchema } from '../schema';
import BranchSelectField from './fields/branch-select-field';
import TransactionsCategoryField from './fields/tranaction-category';
import { TransactionsSubjectField } from './fields/transactions-subject-field';

interface Props {
	readonly setActions: SetPageActions;
}

export default function TransactionsTypesForm({ setActions }: Props) {
	const { t } = useTranslation();
	const { userData } = useUserStore();

	const [id] = useQueryState('id', parseAsString);
	const [transactionsCategory] = useQueryState(
		'transactionsCategory',
		parseAsString,
	);
	const generalType = transactionsCategory;

	const { data: single_transaction_type, isLoading } =
		useTransactionTypesControllerGetSingleTransactionTypes<TransactionsTypes>(
			id!,
			{
				query: {
					enabled: !!id,
				},
			},
		);

	const {
		control,
		reset,
		setValue,
		handleSubmit,
		formState: { isValid, isDirty },
	} = useFormContext<TTransactionTypeSchema>();

	// Effect
	useEffect(() => {
		if (id) {
			reset({
				branches: single_transaction_type?.branches,
				name_uz: single_transaction_type?.name_uz,
				transaction_subject: single_transaction_type?.transaction_subject,
				transaction_category: String(
					single_transaction_type?.transaction_category_id,
				),
			});
		}
	}, [single_transaction_type, id]);

	useEffect(() => {
		setValue('transaction_category', String(generalType));
	}, [generalType]);

	// Transactions OnSubmit handler
	const { onSubmit, isPending } = useTransactionsFormSubmit({
		setActions,
	});

	return (
		<>
			{isLoading ? (
				<div className="flex h-full w-full items-center justify-center">
					<Loader />
				</div>
			) : (
				<form
					onSubmit={handleSubmit(onSubmit)}
					className="h-full flex flex-col justify-around overflow-y-auto"
				>
					<div className="flex h-full flex-col gap-2 pb-2 px-4">
						<FormInput
							control={control}
							isRequired={true}
							name="name_uz"
							label={t('Nomi')}
							placeholder={t('Tranzaksiya turi nomi')}
						/>
						<TransactionsCategoryField control={control} />
						<TransactionsSubjectField control={control} />
						{userData?.isBusinessOwner && <BranchSelectField control={control} />}
					</div>
					<CredenzaFooter className="sticky bottom-0 left-0 w-full bg-background border-t">
						<div className="flex w-full justify-center gap-4 p-4 align-middle  ">
							<CredenzaClose asChild>
								<Button
									type="reset"
									variant="outline"
									className="w-full shadow-none hover:bg-background"
								>
									{t('Bekor qilish')}
								</Button>
							</CredenzaClose>
							<Button
								loading={isPending}
								disabled={!isDirty || !isValid}
								className="w-full"
								type="submit"
							>
								{t('Saqlash')}
							</Button>
						</div>
					</CredenzaFooter>
				</form>
			)}
		</>
	);
}
