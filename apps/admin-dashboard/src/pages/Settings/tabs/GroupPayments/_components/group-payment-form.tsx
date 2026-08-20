import {
	Button,
	CredenzaClose,
	CredenzaFooter,
	Form,
	FormInput,
	FullScreenLoader,
} from '@esm-front/shared-ui';

import { parseAsString, useQueryState } from 'nuqs';
import {
	handleApiError,
	useGroupPaymentTypesControllerFindOne,
	useGroupPaymentTypesControllerUpdate,
} from '@esm-front/shared';
import type { GroupPaymentType } from '@esm-front/shared/types';
import { useEffect } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../../main';
import type { GroupPaymentFormSchema } from '../schema';

export default function GroupPaymentForm({
	close,
}: {
	close: (value: boolean) => void;
}) {
	const { t } = useTranslation();
	const form = useFormContext<GroupPaymentFormSchema>();

	const [id, setId] = useQueryState('id', parseAsString);

	const patchGroupPaymentApi = useGroupPaymentTypesControllerUpdate();
	const { data: groupPayment, isLoading } =
		useGroupPaymentTypesControllerFindOne<GroupPaymentType>(id!, {
			query: {
				enabled: !!id,
			},
		});

	function onSubmit(data: GroupPaymentFormSchema) {
		if (id) {
			patchGroupPaymentApi.mutate(
				{ id, data },
				{
					onSuccess: () => {
						queryClient.invalidateQueries({
							queryKey: ['group-payment-types'],
						});
						toast.success(t('Muvaffaqiyatli yangilandi'));
						close(false);
						setId(null);
						form.reset();
					},
					onError: (err) => handleApiError(err),
				},
			);
		}
	}

	useEffect(() => {
		if (groupPayment) {
			form.reset({
				name_en: groupPayment.name_en,
				name_uz: groupPayment.name_uz,
				name_ru: groupPayment.name_ru,
				description_uz: groupPayment.description_uz,
				description_ru: groupPayment.description_ru,
				description_en: groupPayment.description_en,
			});
		}
	}, [groupPayment, id]);

	const {
		formState: { isDirty, isValid },
	} = form;

	if (isLoading) {
		return <FullScreenLoader />;
	}

	return (
		<Form {...form}>
			<form
				onSubmit={form.handleSubmit(onSubmit)}
				className="flex h-full flex-col justify-around overflow-y-auto"
			>
				<div className="flex h-full flex-col gap-2 px-4 pb-2">
					<FormInput
						name="name_uz"
						label={t('Nomi (uz)')}
						placeholder={t('Ruxsatlar guruhi nomi')}
						isRequired={true}
					/>
					<FormInput
						name="name_ru"
						label={t('Nomi (ru)')}
						placeholder={t('Ruxsatlar guruhi nomi')}
					/>
					<FormInput
						name="name_en"
						label={t('Nomi (en)')}
						placeholder={t('Ruxsatlar guruhi nomi')}
					/>

					<FormInput
						name="description_uz"
						label={t('Tavsifi (uz)')}
						placeholder={t('Tavsifi')}
					/>
					<FormInput
						name="description_ru"
						label={t('Tavsifi (ru)')}
						placeholder={t('Tavsifi')}
					/>
					<FormInput
						name="description_en"
						label={t('Tavsifi (en)')}
						placeholder={t('Tavsifi')}
					/>
				</div>

				<CredenzaFooter className="sticky bottom-0 left-0 w-full bg-background border-t">
					<div className="flex w-full justify-center gap-4 p-4 align-middle  ">
						<CredenzaClose asChild>
							<Button
								variant="outline"
								className="w-full shadow-none hover:bg-background"
							>
								{t('Bekor qilish')}
							</Button>
						</CredenzaClose>
						<Button
							disabled={!isValid || !isDirty}
							loading={patchGroupPaymentApi?.isPending}
							className="w-full"
							type="submit"
						>
							{t('Saqlash')}
						</Button>
					</div>
				</CredenzaFooter>
			</form>
		</Form>
	);
}
