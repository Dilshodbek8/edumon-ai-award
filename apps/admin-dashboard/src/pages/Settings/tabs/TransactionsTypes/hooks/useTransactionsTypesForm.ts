import { parseAsString, useQueryState } from 'nuqs';
import {
	type CreateTransactionTypesDto,
	handleApiError,
	useTransactionTypesControllerCreateTransactionTypes,
	useTransactionTypesControllerUpdateTransactionTypes,
} from '@esm-front/shared';
import {
	type TransactionSubjectEnum,
	TransactionTypesCreator,
} from '@esm-front/shared/enum';
import type { PageActionsProps } from '@esm-front/shared/interface';
import type { Dispatch, SetStateAction } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../../main';
import type { TTransactionTypeSchema } from '../schema';

interface HookParams {
	setActions: Dispatch<SetStateAction<PageActionsProps>>;
}

export const useTransactionsFormSubmit = ({ setActions }: HookParams) => {
	const [id] = useQueryState('id', parseAsString);
	const [transactionsCategory] = useQueryState('transactionsCategory', parseAsString);
	const { t } = useTranslation();
	const { reset } = useFormContext<TTransactionTypeSchema>();
	const createMutation = useTransactionTypesControllerCreateTransactionTypes();
	const patchMutation = useTransactionTypesControllerUpdateTransactionTypes();
	const isDefaultTransactionTypeIdentifier = transactionsCategory;

	// Transactions Form Submission function form
	const onSubmit = (data: TTransactionTypeSchema) => {
		// Filter out null/undefined values from branches array
		const validBranches = (data.branches || []).filter(
			(branch): branch is string => branch != null && branch !== '',
		);

		const payload: CreateTransactionTypesDto = {
			name_uz: data.name_uz,
			name_ru: data.name_ru || undefined,
			name_en: data.name_en || undefined,
			creator_type: TransactionTypesCreator.ADMINISTRATION,
			transaction_subject: data.transaction_subject as TransactionSubjectEnum,
			transaction_category_id: data.transaction_category
				? Number(data.transaction_category)
				: Number(isDefaultTransactionTypeIdentifier),
			branches: validBranches,
			transaction_category: Number(data.transaction_category),
		};

		const isEdit = Boolean(id);
		const successMessage = isEdit
			? t('Tranzaksiya turi muvaffaqiyatli yangilandi')
			: t('Tranzaksiya turi muvaffaqiyatli yaratildi');

		// Determine whether to create or update based on the presence of an ID
		const mutationFn = isEdit
			? () =>
					patchMutation.mutate(
						{ id: id!, data: payload },
						{
							onSuccess: () => {
								queryClient?.invalidateQueries({
									predicate: (query) => query.queryKey[0] === 'transaction-types',
								});
								setActions({
									isOpen: false,
									type: 'update',
								});
								toast.success(successMessage);
								reset();
							},
							onError: (err) => handleApiError(err),
						},
					)
			: () =>
					createMutation.mutate(
						{ data: payload },
						{
							onSuccess: async () => {
								await queryClient?.refetchQueries({
									predicate: (query) => query.queryKey[0] === 'transaction-types',
								});
								setActions({
									isOpen: false,
									type: 'create',
								});
								toast.success(successMessage);
								reset();
							},
							onError: (err) => handleApiError(err),
						},
					);
		// Execute the appropriate mutation function
		mutationFn();
	};

	return {
		onSubmit,
		isPending: createMutation.isPending || patchMutation.isPending,
	};
};
