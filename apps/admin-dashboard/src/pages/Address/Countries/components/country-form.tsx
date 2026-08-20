import {
	handleApiError,
	useCountryControllerCreate,
	useCountryControllerFindOne,
	useCountryControllerUpdate,
} from '@esm-front/shared';
import {
	Button,
	CredenzaClose,
	CredenzaFooter,
	Form,
	FormInput,
	FullScreenLoader,
} from '@esm-front/shared-ui';
import type { CountryType } from '@esm-front/shared/types';
import { useEffect } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../main';
import type { CountryFormSchemaType } from '../schema';

export default function CountryForm({
	close,
}: {
	close: (value: boolean) => void;
}) {
	const { t } = useTranslation();
	const [id, setId] = useQueryState('id', parseAsString);
	const form = useFormContext<CountryFormSchemaType>();
	const { data: country, isLoading: countryIsLoading } =
		useCountryControllerFindOne<CountryType>(id!, undefined, {
			query: { queryKey: ['catalog/country', { id }], enabled: !!id },
		});

	const patchSingleCountryApi = useCountryControllerUpdate();
	const createMutation = useCountryControllerCreate();

	useEffect(() => {
		if (!id) return;
		form.reset({ ...country });
	}, [country, id]);

	function onSubmit(data: CountryFormSchemaType) {
		const payload = {
			name_uz: data.name_uz,
			name_ru: data.name_ru,
			name_en: data.name_en,
		};
		if (id) {
			patchSingleCountryApi.mutate(
				{ id, data: payload },
				{
					onSuccess: () => {
						queryClient.invalidateQueries({ queryKey: ['catalog/country'] });
						toast.success('Muvaffaqiyatli yangilandi');
						close(false);
						setId(null);
						form.reset();
					},
					onError: (error) => handleApiError(error),
				},
			);
		} else {
			createMutation.mutate(
				{ data: payload },
				{
					onSuccess: () => {
						queryClient.invalidateQueries({ queryKey: ['catalog/country'] });
						toast.success('Muvaffaqiyatli yaratildi');
						close(false);
						form.reset();
					},
					onError: (error) => handleApiError(error),
				},
			);
		}
	}

	const {
		formState: { isValid, isDirty },
	} = form;

	return (
		<Form {...form}>
			{countryIsLoading ? (
				<FullScreenLoader />
			) : (
				<form
					onSubmit={form.handleSubmit(onSubmit)}
					className="flex h-full flex-col justify-around gap-1"
				>
					<div className="flex h-full flex-col gap-3 px-4">
						<FormInput
							name="name_uz"
							label={t('Nomi (uz)')}
							placeholder={t('Davlat nomi')}
							isRequired={true}
							autoFocus
						/>

						<FormInput
							name="name_ru"
							label={t('Nomi (ru)')}
							placeholder={t('Davlat nomi')}
							isRequired={true}
						/>

						<FormInput
							name="name_en"
							label={t('Nomi (en)')}
							placeholder={t('Davlat nomi')}
							isRequired={true}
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
								loading={createMutation.isPending || patchSingleCountryApi.isPending}
								className="w-full"
								type="submit"
							>
								{t('Saqlash')}
							</Button>
						</div>
					</CredenzaFooter>
				</form>
			)}
		</Form>
	);
}
