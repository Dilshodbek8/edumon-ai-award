import {
	handleApiError,
	useCashRegisterControllerCreate,
	useCashRegisterControllerFindOne,
	useCashRegisterControllerUpdate,
} from '@esm-front/shared';
import {
	Button,
	CredenzaClose,
	CredenzaFooter,
	FormCheckbox,
	FormInput,
	FormNumberInput,
	FullScreenLoader,
} from '@esm-front/shared-ui';
import type { PageActionsProps } from '@esm-front/shared/interface';
import type { CashType } from '@esm-front/shared/types';
import { type Dispatch, type SetStateAction, useEffect } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../main';
import useUserStore from '../../../../store/useUserDataStore';
import type { checkoutFormSchemaType } from '../../schema';

interface AddNewCheckoutFormProps {
	setActions: Dispatch<SetStateAction<PageActionsProps>>;
}

export function AddNewCheckoutForm({ setActions }: AddNewCheckoutFormProps) {
	const { t } = useTranslation();
	const createMutation = useCashRegisterControllerCreate();
	const [id, setId] = useQueryState('id', parseAsString);

	const { data: getSingleCashData, isLoading: getSingleCashLoading } =
		useCashRegisterControllerFindOne<CashType>(id!, {
			query: {
				enabled: !!id,
			},
		});

	const patchMutation = useCashRegisterControllerUpdate();

	const form = useFormContext<checkoutFormSchemaType>();

	const { userData } = useUserStore();

	const {
		handleSubmit,
		formState: { isDirty, isValid },
		control,
		reset,
	} = form;

	useEffect(() => {
		if (id && getSingleCashData) {
			reset({
				name: getSingleCashData?.name,
				transfer_to_main: getSingleCashData?.is_main,
			});
		}
	}, [getSingleCashData, id]);

	const onSubmit = (data: checkoutFormSchemaType) => {
		if (id) {
			patchMutation.mutate(
				{
					data: {
						branch_id: userData?.active_branch_id as string,
						is_main: data?.transfer_to_main,
						name: data?.name,
					},
					id: id,
				},
				{
					onSuccess: () => {
						setActions({ type: 'update', isOpen: false });
						queryClient.invalidateQueries({
							queryKey: ['cash-register'],
						});
						toast.success(t('Cash register successfully updated'));
						setActions({
							type: 'update',
							isOpen: false,
						});
						setId(null);
						reset({}, { keepDirty: false });
					},
					onError: (err) => handleApiError(err, t('Cash Register Error Occurred')),
				},
			);
		} else {
			const payload = {
				branch_id: userData?.active_branch_id as string,
				name: data?.name,
				is_main: data?.transfer_to_main,
			};

			createMutation.mutate(
				{
					data: {
						...payload,
					},
				},
				{
					onSuccess: () => {
						setActions({ type: 'create', isOpen: false });
						queryClient.invalidateQueries({
							queryKey: ['cash-register'],
						});
						reset();
						toast.success(t('Cash register successfully created'));
					},
					onError: (err) => handleApiError(err, t('Cash Register Error Occurred')),
				},
			);
		}
	};

	return (
		<>
			{getSingleCashLoading ? (
				<FullScreenLoader />
			) : (
				<form
					onSubmit={handleSubmit(onSubmit)}
					className="flex h-full flex-col justify-around"
				>
					<div className="h-full px-4 pb-2 flex flex-col gap-2">
						<FormInput
							control={control}
							name="name"
							label={t('Kassa nomi')}
							isRequired
							placeholder={t('Kassa nomini kiriting')}
						/>
						{!id && (
							<FormNumberInput
								disabled={true}
								control={control}
								name="initialPrice"
								suffix="so'm"
								label={t('Summasi')}
								placeholder={t('Kassa miqdorini kiriting')}
							/>
						)}
						<FormCheckbox
							control={control}
							name="transfer_to_main"
							label={t("Asosiyga o'tkazish")}
						/>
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
								className="w-full"
								disabled={!isDirty || !isValid}
								loading={createMutation.isPending || patchMutation.isPending}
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
