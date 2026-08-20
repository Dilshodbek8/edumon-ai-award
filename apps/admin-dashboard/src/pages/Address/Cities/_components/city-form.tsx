import {
	useCityControllerFindOne,
	useCountryControllerFindAll,
} from '@esm-front/shared';
import {
	Button,
	CredenzaClose,
	CredenzaFooter,
	FormControl,
	FormField,
	FormInput,
	FormItem,
	FormLabel,
	FormMessage,
	FullScreenLoader,
	ReactSelect,
} from '@esm-front/shared-ui';
import type { CityType, CountryType } from '@esm-front/shared/types';
import { useEffect, useMemo } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { useSubmitCityForm } from '../hooks/useSubmitCityForm';
import type { CityFormSchemaType } from '../schema';

export default function CityForm({
	close,
}: {
	close: (value: boolean) => void;
}) {
	const form = useFormContext<CityFormSchemaType>();
	const { t } = useTranslation();
	const [id] = useQueryState('id', parseAsString);
	const { data: city, isLoading: cityLoading } =
		useCityControllerFindOne<CityType>(id!, undefined, {
			query: {
				queryKey: ['catalog/city', { id }],
				enabled: !!id,
			},
		});
	const { data: countries, isLoading: countriesLoading } =
		useCountryControllerFindAll<Array<CountryType>>();

	const countryOptions = useMemo(() => {
		if (!countries && countries === undefined) {
			return [];
		}

		return countries?.map((country) => {
			return {
				label: country.name_uz,
				value: country.id?.toString(),
			};
		});
	}, [countries]);

	const { onSubmit } = useSubmitCityForm({
		close,
	});

	useEffect(() => {
		if (city) {
			form.reset({
				...city,
				country_id: city.country_id?.toString(),
			});
		}
	}, [city, id]);

	const {
		control,
		formState: { isDirty, isValid, isLoading },
	} = form;

	return (
		<>
			{cityLoading ? (
				<FullScreenLoader />
			) : (
				<form
					onSubmit={form.handleSubmit(onSubmit)}
					className="flex h-full flex-col justify-around overflow-y-auto"
				>
					<div className="flex h-full flex-col gap-2 px-4 pb-2">
						<FormField
							control={control}
							name="country_id"
							render={({ field }) => {
								return (
									<FormItem>
										<FormLabel isRequired>{t('Davlat')}</FormLabel>
										<FormControl>
											<ReactSelect
												{...field}
												placeholder={t('Davlat tanlash')}
												isSearchable={false}
												isLoading={countriesLoading}
												options={countryOptions}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								);
							}}
						/>
						<FormInput
							control={control}
							label={t('Nomi (uz)')}
							placeholder={t('Davlat nomi')}
							name="name_uz"
							isRequired={true}
						/>
						<FormInput
							control={control}
							label={t('Nomi (ru)')}
							placeholder={t('Davlat nomi')}
							name="name_ru"
							isRequired={true}
						/>
						<FormInput
							control={control}
							label={t('Nomi (en)')}
							placeholder={t('Davlat nomi')}
							name="name_en"
							isRequired={true}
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
								disabled={!isValid || !isDirty}
								loading={isLoading}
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
