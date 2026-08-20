import { useCreateSelectOptions } from '@esm-front/shared/hooks';
import {
	useCityControllerFindAll,
	useCountryControllerFindAll,
	useDistrictControllerFindAll,
} from '@esm-front/shared';
import {
	FormControl,
	FormField,
	FormInput,
	FormItem,
	FormLabel,
	FormMessage,
	ReactSelect,
	Separator,
} from '@esm-front/shared-ui';
import type {
	CityType,
	CountryType,
	DistrictType,
} from '@esm-front/shared/types';
import { useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { OrganizationFormSchemaType } from '../_schema';

const OrgDetailsInfoAddress = () => {
	const { t } = useTranslation();
	const { control } = useFormContext<OrganizationFormSchemaType>();
	const fields = useWatch<OrganizationFormSchemaType>({ control });

	const {
		data: countries,
		isLoading: isCountryLoading,
		refetch: refetchCountries,
	} = useCountryControllerFindAll<Array<CountryType>>();

	const {
		data: cities,
		isLoading: isCityLoading,
		refetch: refetchCities,
	} = useCityControllerFindAll<Array<CityType>>(
		{
			country_id: String(fields?.address?.country_id),
		},
		{
			query: {
				enabled: !!fields?.address?.country_id,
			},
		},
	);

	const {
		data: districts,
		isLoading: isDistrictLoading,
		refetch: refetchDistricts,
	} = useDistrictControllerFindAll<Array<DistrictType>>(
		{
			city_id: String(fields?.address?.city_id),
		},
		{
			query: {
				enabled: !!fields?.address?.country_id,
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
		<div className="h-full w-full">
			<div className="grid grid-cols-1 gap-2 lg:grid-cols-3">
				<FormField
					name="address.country_id"
					control={control}
					render={({ field }) => {
						return (
							<FormItem>
								<FormLabel htmlFor="address-country">{t('Mamlakat')}</FormLabel>
								<FormControl>
									<ReactSelect
										{...field}
										inputId="address-country"
										isLoading={isCountryLoading}
										options={countryOptions}
										createURL="/countries"
										menuPlacement="top"
										refetchAfterRedirect={refetchCountries}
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
					control={control}
					render={({ field }) => {
						return (
							<FormItem>
								<FormLabel htmlFor="address-city">{t('Shahar')}</FormLabel>
								<ReactSelect
									{...field}
									isLoading={isCityLoading}
									isDisabled={!fields?.address?.country_id}
									options={cityOptions}
									refetchAfterRedirect={refetchCities}
									createURL="/cities"
									inputId="address-city"
									menuPlacement="top"
									placeholder={t('Shaharni tanlang')}
								/>
								<FormMessage />
							</FormItem>
						);
					}}
				/>
				<FormField
					name="address.district_id"
					control={control}
					render={({ field }) => {
						return (
							<FormItem>
								<FormLabel htmlFor="address-district">{t('Tuman')}</FormLabel>
								<FormControl>
									<ReactSelect
										{...field}
										isDisabled={!fields?.address?.city_id}
										isLoading={isDistrictLoading}
										options={districtOptions}
										refetchAfterRedirect={refetchDistricts}
										createURL="/districts"
										inputId="address-district"
										menuPlacement="top"
										placeholder={t('Tumanni tanlang')}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						);
					}}
				/>

				<FormInput
					control={control}
					name="address.house_number"
					label={t('Uy raqami')}
					placeholder={t('Uy raqamini kiriting')}
				/>

				<FormInput
					control={control}
					name="address.street"
					label={t("Ko'cha raqami")}
					placeholder={t("Ko'cha raqamini kiriting")}
				/>
			</div>
			<Separator className="my-5" />
		</div>
	);
};

export default OrgDetailsInfoAddress;
