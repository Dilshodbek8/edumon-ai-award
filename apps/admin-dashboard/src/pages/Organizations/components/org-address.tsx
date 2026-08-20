import { useCreateSelectOptions } from '@esm-front/shared/hooks';
import {
	useCityControllerFindAll,
	useCountryControllerFindAll,
	useDistrictControllerFindAll,
} from '@esm-front/shared';
import {
	FormControl,
	FormDescription,
	FormField,
	FormInput,
	FormItem,
	FormLabel,
	FormMessage,
	ReactSelect,
} from '@esm-front/shared-ui';
import type {
	CityType,
	CountryType,
	DistrictType,
} from '@esm-front/shared/types';
import { useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { OrganizationFormSchemaType } from '../schema';

export const OrgAddress = () => {
	const { t } = useTranslation();
	const { control } = useFormContext<OrganizationFormSchemaType>();
	const fields = useWatch<OrganizationFormSchemaType>({ control });

	const { data: countries, isLoading: isCountryLoading } =
		useCountryControllerFindAll<Array<CountryType>>();

	const { data: cities, isLoading: isCityLoading } = useCityControllerFindAll<
		Array<CityType>
	>(
		{
			country_id: String(fields?.address?.country_id),
		},
		{
			query: {
				enabled: !!fields?.address?.country_id,
			},
		},
	);

	const { data: districts, isLoading: isDistrictLoading } =
		useDistrictControllerFindAll<Array<DistrictType>>(
			{
				city_id: String(fields?.address?.city_id),
			},
			{
				query: {
					enabled: !!fields?.address?.city_id,
				},
			},
		);

	const cityOptions = useCreateSelectOptions(cities, {
		labelKey: 'name_uz',
		valueKey: 'id',
	});

	const countryOptions = useCreateSelectOptions(countries, {
		labelKey: 'name_uz',
		valueKey: 'id',
	});

	const districtOptions = useCreateSelectOptions(districts, {
		labelKey: 'name_uz',
		valueKey: 'id',
	});

	return (
		<div className="flex h-full w-full flex-col gap-4">
			<div className="grid grid-cols-1 gap-4 md:grid-cols-2">
				<FormField
					control={control}
					name="address.country_id"
					render={({ field }) => {
						return (
							<FormItem>
								<FormLabel>{t('Mamlakat')}</FormLabel>
								<FormControl>
									<ReactSelect
										value={field.value as number}
										onChange={field.onChange}
										createURL="/countries"
										isLoading={isCountryLoading}
										isClearable
										options={countryOptions}
										placeholder={t('Mamlakatni tanlang')}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						);
					}}
				/>
				<FormField
					name="address.city_id"
					render={({ field }) => {
						return (
							<FormItem>
								<FormLabel>{t('Shahar')}</FormLabel>
								<FormControl>
									<ReactSelect
										{...field}
										isClearable
										createURL="/cities"
										isLoading={isCityLoading}
										isSearchable
										options={cityOptions}
										placeholder={t('Shaharni tanlang')}
									/>
								</FormControl>
								<FormMessage />
								<FormDescription>
									{t("Shaharlarni ko'rish uchun birinchi mamlakatni tanlang")}
								</FormDescription>
							</FormItem>
						);
					}}
				/>
				<FormField
					name="address.district_id"
					render={({ field }) => {
						return (
							<FormItem>
								<FormLabel>{t('Tuman')}</FormLabel>
								<FormControl>
									<ReactSelect
										{...field}
										isLoading={isDistrictLoading}
										createURL="/districts"
										isClearable
										isSearchable
										options={districtOptions}
										placeholder={t('Tumanni tanlang')}
									/>
								</FormControl>
								<FormMessage />
								<FormDescription>
									{t("Tumanni ko'rish uchun birinchi shaharni tanlang")}
								</FormDescription>
							</FormItem>
						);
					}}
				/>

				<FormInput
					name="address.house_number"
					label={t('Uy raqami')}
					placeholder={t('Uy raqamini kiriting')}
				/>

				<FormInput
					name="address.street"
					label={t(`Ko'cha raqami`)}
					placeholder={t(`Ko'cha raqamini kiriting`)}
				/>
			</div>
		</div>
	);
};
