import { parseAsString, useQueryState } from 'nuqs';
import {
	handleApiError,
	useAutoCoinControllerCreate,
	useAutoCoinControllerFindOne,
	useAutoCoinControllerUpdate,
} from '@esm-front/shared';
import {
	Button,
	CredenzaClose,
	CredenzaFooter,
	FormCheckbox,
	FormNumberInput,
	Loader,
} from '@esm-front/shared-ui';
import type { SetPageActions } from '@esm-front/shared/interface';
import type { TAutoCoin } from '@esm-front/shared/types';
import { type FC, useEffect } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../../../main';
import type { AutoCoinFormSchemaType } from '../../schema';
import { AutoCoinTypeField } from '../fields/auto-coin-type';
import BranchSelectField from '../fields/branch-select-field';

interface AutoCoinFormProps {
	setActions: SetPageActions;
}
export const AutoCoinForm: FC<AutoCoinFormProps> = ({ setActions }) => {
	const { t } = useTranslation();

	const createMutation = useAutoCoinControllerCreate();
	const updateMutation = useAutoCoinControllerUpdate();

	const [coinId, setCoinId] = useQueryState('id', parseAsString);

	const form = useFormContext<AutoCoinFormSchemaType>();

	const {
		handleSubmit,
		control,
		watch,
		reset,
		formState: { isDirty, isValid },
	} = form;

	const { data, isLoading } = useAutoCoinControllerFindOne<TAutoCoin>(coinId!, {
		query: {
			enabled: !!coinId,
		},
	});

	useEffect(() => {
		if (coinId && data) {
			reset({
				fixed_coin: data?.is_fixed,
				auto_coin_type_id: data?.auto_coin_type_id,
				min_coin: data?.min,
				max_coin: data?.max,
				branches: data?.branches,
			});
		}
	}, [coinId, data]);

	function onSubmit(data: AutoCoinFormSchemaType) {
		const payload = {
			auto_coin_type_id: data.auto_coin_type_id,
			min: data.min_coin as number,
			max: data.max_coin,
			branches: data.branches!,
			is_fixed: data.fixed_coin,
		};

		if (coinId) {
			updateMutation.mutate(
				{
					id: coinId,
					data: payload,
				},
				{
					onSuccess: () => {
						queryClient.invalidateQueries({
							queryKey: ['auto-coin'],
						});
						setActions({
							isOpen: false,
							type: 'update',
						});
						setCoinId(null);
						reset();
						toast.success(t('Auto coin updated successfully'));
					},
					onError: (err) => handleApiError(err),
				},
			);
		} else {
			createMutation.mutate(
				{
					data: payload,
				},
				{
					onSuccess: () => {
						reset();
						queryClient.invalidateQueries({
							queryKey: ['auto-coin'],
						});
						setActions({
							isOpen: false,
							type: 'create',
						});
						toast.success(t('Auto coin created successfully'));
					},
					onError: (err) => handleApiError(err),
				},
			);
		}
	}

	return (
		<>
			{isLoading ? (
				<div className="flex h-screen items-center justify-center">
					<Loader />
				</div>
			) : (
				<form
					autoComplete="off"
					onSubmit={handleSubmit(onSubmit)}
					className="flex h-full flex-col justify-around overflow-y-auto"
				>
					<div className="flex h-full w-full flex-col gap-2 pb-2 px-4">
						<AutoCoinTypeField control={control} />
						<FormCheckbox
							control={control}
							name="fixed_coin"
							label={t('Faqat bir miqdor')}
						/>
						{!watch('fixed_coin') && (
							<FormNumberInput
								control={control}
								name="min_coin"
								thousandSeparator=" "
								label={t('Min.coin')}
								isRequired={true}
								placeholder={t('Checklash uchun min coin miqdori')}
							/>
						)}
						<FormNumberInput
							control={control}
							name="max_coin"
							thousandSeparator=" "
							label={t('Max.coin')}
							isRequired={true}
							placeholder={t('Checklash uchun max coin miqdori')}
						/>
						<BranchSelectField control={control} />
					</div>
					<CredenzaFooter className="sticky bottom-0 left-0 w-full bg-background border-t">
						<div className="flex w-full justify-center gap-4 p-4 align-middle">
							<CredenzaClose asChild>
								<Button
									type="reset"
									disabled={createMutation.isPending || updateMutation.isPending}
									variant="outline"
									className="w-full shadow-none hover:bg-background"
								>
									{t('Bekor qilish')}
								</Button>
							</CredenzaClose>
							<Button
								disabled={!isDirty || !isValid}
								loading={createMutation.isPending || updateMutation.isPending}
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
};
