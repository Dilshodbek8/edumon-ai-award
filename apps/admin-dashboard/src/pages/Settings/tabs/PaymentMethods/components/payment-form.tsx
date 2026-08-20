import { parseAsString, useQueryState } from 'nuqs';
import {
	CreatorType,
	handleApiError,
	usePaymentMethodControllerCreate,
	usePaymentMethodControllerFindOne,
	usePaymentMethodControllerUpdate,
} from '@esm-front/shared';
import {
	Button,
	CredenzaClose,
	CredenzaFooter,
	FormInput,
	FullScreenLoader,
} from '@esm-front/shared-ui';
import type { PaymentMethodType } from '@esm-front/shared/types';
import { useEffect } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../../main';
import type { PaymentMethodsSchemaType } from '../schema';

interface Props {
	close: (value: boolean) => void;
}

export default function PaymentMethodsForm({ close }: Props) {
	const { t } = useTranslation();
	const form = useFormContext<PaymentMethodsSchemaType>();

	const [id] = useQueryState('id', parseAsString);

	const { data, isLoading: paymentMethodsLoading } =
		usePaymentMethodControllerFindOne<PaymentMethodType>(id!, {
			query: {
				queryKey: ['payment-methods', { id }],
				enabled: !!id,
			},
		});

	const {
		mutateAsync: updatePaymentMethod,
		isPending: updatePaymentMethodPending,
	} = usePaymentMethodControllerUpdate({
		mutation: {
			onSuccess: () => {
				toast.success(t("To'lov turi muvaffaqiyatli yangilandi"));
				queryClient.invalidateQueries({ queryKey: ['payment-methods'] });
				close(true);
				form.reset();
			},
			onError: (err) => handleApiError(err),
		},
	});

	const {
		mutateAsync: createPaymentMethod,
		isPending: createPaymentMethodPending,
	} = usePaymentMethodControllerCreate({
		mutation: {
			onSuccess: () => {
				toast.success(t("To'lov turi muvaffaqiyatli yaratildi"));
				queryClient.invalidateQueries({ queryKey: ['payment-methods'] });
				close(false);
				form.reset();
			},
			onError: (err) => handleApiError(err),
		},
	});

	const {
		formState: { isValid, isDirty },
		control,
		reset,
	} = form;

	useEffect(() => {
		if (data && id) {
			reset({
				name_en: data.name_en,
				name_uz: data.name_uz,
				name_ru: data.name_ru,
				creator_type: data.creator_type,
			});
		}
	}, [data, id]);

	function onSubmit(data: PaymentMethodsSchemaType) {
		const payload = {
			name_uz: data.name_uz,
			name_en: data.name_en,
			name_ru: data.name_ru,
			creator_type: CreatorType.ADMINISTRATION,
		};

		if (id) updatePaymentMethod({ data: payload, params: { id: id as string } });
		else createPaymentMethod({ data: payload });
	}

	const isSubmitting = updatePaymentMethodPending || createPaymentMethodPending;

	return (
		<>
			{paymentMethodsLoading ? (
				<FullScreenLoader />
			) : (
				<form
					onSubmit={form.handleSubmit(onSubmit)}
					className="flex flex-col justify-around gap-1 h-full"
				>
					<div className="flex flex-col gap-4 px-4 mb-2 h-full">
						<FormInput
							control={control}
							name="name_uz"
							label={t('Nomi (uz)')}
							placeholder={t(`To'lov nomi`)}
							isRequired={true}
							autoFocus
						/>

						<FormInput
							control={control}
							name="name_ru"
							label={t('Nomi (ru)')}
							placeholder={t(`To'lov nomi`)}
							isRequired={true}
						/>

						<FormInput
							control={control}
							name="name_en"
							label={t('Nomi (en)')}
							placeholder={t(`To'lov nomi`)}
							isRequired={true}
						/>
					</div>
					<CredenzaFooter className="sticky bottom-0 left-0 w-full bg-background border-t">
						<div className="flex w-full justify-center gap-4 p-4 align-middle  ">
							<CredenzaClose asChild>
								<Button
									disabled={isSubmitting}
									variant="outline"
									className="w-full shadow-none hover:bg-background"
								>
									{t('Bekor qilish')}
								</Button>
							</CredenzaClose>
							<Button
								disabled={!isValid || !isDirty}
								loading={isSubmitting}
								full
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
