import {
	handleApiError,
	useCityControllerFindAll,
	useDistrictControllerCreate,
	useDistrictControllerFindOne,
	useDistrictControllerUpdate,
} from '@esm-front/shared';
import {
	Button,
	CredenzaClose,
	CredenzaFooter,
	Form,
	FormControl,
	FormField,
	FormInput,
	FormItem,
	FormLabel,
	FormMessage,
	FullScreenLoader,
	ReactSelect,
} from '@esm-front/shared-ui';
import type { CityType } from '@esm-front/shared/types';
import { useEffect, useMemo } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../main';
import type { districtFormSchemaType } from '../schema';

export default function DistrictForm({
	close,
}: {
	close: (value: boolean) => void;
}) {
	const { t } = useTranslation();
	const [id, setId] = useQueryState('id', parseAsString);

	const form = useFormContext<districtFormSchemaType>();

	const patchMutation = useDistrictControllerUpdate();
	const createMutation = useDistrictControllerCreate();

	const { data: district, isLoading: isLoadingDistrict } =
		useDistrictControllerFindOne(id!, undefined, {
			query: {
				enabled: !!id,
				queryKey: ['catalog/district', { id }],
			},
		});
	const { data: cities, isLoading: isLoadingCity } =
		useCityControllerFindAll<Array<CityType>>();

	const cityOptions = useMemo(() => {
		if (!cities && cities === undefined) return [];
		return cities.map((city) => ({
			label: city.name_uz,
			value: city.id?.toString(),
		}));
	}, [cities]);

	function onSubmit(data: districtFormSchemaType) {
		const payload = {
			name_uz: data.name_uz,
			name_ru: data.name_ru,
			name_en: data.name_en,
			city_id: Number(data.city_id),
		};

		if (id) {
			patchMutation.mutate(
				{ id, data: payload },
				{
					onSuccess: () => {
						queryClient.invalidateQueries({ queryKey: ['catalog/district'] });
						toast.success('Muvaffaqiyatli yangilandi');
						close(false);
						setId(null);
					},
					onError: (error) => {
						handleApiError(error);
					},
				},
			);
		} else {
			createMutation.mutate(
				{ data: payload },
				{
					onSuccess: () => {
						queryClient.invalidateQueries({ queryKey: ['catalog/district'] });
						toast.success('Muvaffaqiyatli yaratildi');
						close(false);
					},
					onError: (error) => {
						handleApiError(error);
					},
				},
			);
		}
	}

	useEffect(() => {
		if (district) {
			form.reset({
				city_id: district.city_id?.toString(),
				name_uz: district.name_uz,
				name_ru: district.name_ru,
				name_en: district.name_en,
			});
		}
	}, [district, id]);

	const {
		formState: { isDirty, isValid },
	} = form;

	return (
		<Form {...form}>
			{isLoadingDistrict ? (
				<FullScreenLoader />
			) : (
				<form
					onSubmit={form.handleSubmit(onSubmit)}
					className="flex h-full flex-col justify-around overflow-y-auto"
				>
					<div className="flex h-full flex-col gap-2 px-4 pb-2">
						<FormField
							name="city_id"
							render={({ field }) => {
								return (
									<FormItem>
										<FormLabel isRequired>{t('Shahar')}</FormLabel>
										<FormControl>
											<ReactSelect
												{...field}
												placeholder={t('Shaharni tanlang')}
												isLoading={isLoadingCity}
												isSearchable={false}
												options={cityOptions}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								);
							}}
						/>
						<FormInput
							name="name_uz"
							label={t('Nomi (uz)')}
							placeholder={t('tuman nomi')}
							isRequired={true}
						/>

						<FormInput
							name="name_ru"
							label={t('Nomi (ru)')}
							placeholder={t('tuman nomi')}
							isRequired={true}
						/>

						<FormInput
							name="name_en"
							label={t('Nomi (en)')}
							placeholder={t('tuman nomi')}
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
								loading={createMutation.isPending || patchMutation.isPending}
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
