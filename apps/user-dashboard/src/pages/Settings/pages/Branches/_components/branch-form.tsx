import {
	handleApiError,
	useCityControllerFindAll,
	useCountryControllerFindAll,
	useDistrictControllerFindAll,
	useOrganizationControllerCreateBranch,
	useOrganizationControllerGetSingleBranch,
	useOrganizationControllerUpdateBranch,
} from '@esm-front/shared';
import {
	Button,
	CredenzaClose,
	CredenzaFooter,
	FormControl,
	FormDescription,
	FormField,
	FormInput,
	FormItem,
	FormLabel,
	FormMessage,
	FullScreenLoader,
	ReactSelect,
} from '@esm-front/shared-ui';
import type {
	CityType,
	CountryType,
	DistrictType,
	TBranch,
} from '@esm-front/shared/types';
import { useEffect, useMemo } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../../main';
import useUserStore from '../../../../../store/useUserDataStore';
import type { BranchFormSchemaType } from '../schema';

export default function BranchForm({
	close,
}: {
	close: (value: boolean) => void;
}) {
	const { t } = useTranslation();
	const { userData } = useUserStore();
	const [id, setId] = useQueryState('id', parseAsString);
	const form = useFormContext<BranchFormSchemaType>();
	const {
		reset,
		formState: { isDirty, isValid },
		handleSubmit,
		control,
	} = form;

	const fields = useWatch<BranchFormSchemaType>({ control });

	const { data: countries, isLoading: countriesLoading } =
		useCountryControllerFindAll<Array<CountryType>>();

	const { data: cities, isLoading: citiesLoading } = useCityControllerFindAll<
		Array<CityType>
	>(
		{
			country_id: String(fields?.address?.country_id),
		},
		{
			query: {
				enabled: !!fields?.address?.country_id,
				queryKey: ['cities', fields?.address?.country_id],
			},
		},
	);

	const { data: districts, isLoading: districtsLoading } =
		useDistrictControllerFindAll<Array<DistrictType>>(
			{
				city_id: String(fields?.address?.city_id),
			},
			{
				query: {
					enabled: !!fields?.address?.city_id,
					queryKey: ['districts', fields?.address?.city_id],
				},
			},
		);

	const { data: branch, isLoading: branchLoading } =
		useOrganizationControllerGetSingleBranch<TBranch>(id!, {
			query: {
				enabled: !!id,
				queryKey: ['branch', id],
			},
		});

	const createMutation = useOrganizationControllerCreateBranch();
	const updateMutation = useOrganizationControllerUpdateBranch();

	// Effects to reset form values
	useEffect(() => {
		if (branch) {
			const { address, ...rest } = branch;
			reset({
				...rest,
				address: {
					country_id: address?.country_id,
					city_id: address?.city_id,
					district_id: address?.district_id,
					street: address?.street,
					house_number: address?.house_number,
					id: address?.id,
				},
			});
		}
	}, [branch]);

	const countryOptions = useMemo(() => {
		if (!countries || countries === undefined) return [];
		return countries.map((country) => ({
			label: country.name_uz,
			value: country.id,
		}));
	}, [countries]);

	const cityOptions = useMemo(() => {
		if (!cities || cities === undefined) return [];
		return cities.map((city) => ({
			label: city.name_uz,
			value: city.id,
		}));
	}, [cities]);

	const districtOptions = useMemo(() => {
		if (!districts || districts === undefined) return [];
		return districts.map((district) => ({
			label: district.name_uz,
			value: district.id,
		}));
	}, [districts]);

	const onSubmit = (data: BranchFormSchemaType) => {
		const address =
			data.address &&
			(data.address.country_id ||
				data.address.city_id ||
				data.address.district_id ||
				data.address.street ||
				data?.address?.id ||
				data.address.house_number)
				? {
						country_id: data.address.country_id ? data.address.country_id : undefined,
						city_id: data.address.city_id ? data.address.city_id : undefined,
						district_id: data.address.district_id
							? data.address.district_id
							: undefined,
						street: data.address.street || undefined,
						house_number: data.address.house_number || undefined,
						id: data?.address?.id,
					}
				: undefined;

		const payload = {
			name: data.name,
			org_id: userData?.active_org_id!,
			...(address && { address }),
		};

		const mutationOptions = {
			onSuccess: () => {
				queryClient.invalidateQueries({
					queryKey: ['organization/branches-by-org'],
				});
				close(false);
				reset();
				if (id) {
					toast.success(t("Muvaffaqiyatli o'zgartirildi"));
					setId(null);
				} else {
					toast.success(t('Muvaffaqiyatli yaratildi'));
				}
			},
			onError: (err: unknown) => handleApiError(err),
		};

		if (id) {
			// @ts-expect-error
			updateMutation.mutate({ id, data: payload }, mutationOptions);
		} else {
			// @ts-expect-error
			createMutation.mutate({ data: payload }, mutationOptions);
		}
	};

	const isPending = createMutation.isPending || updateMutation.isPending;

	if (branchLoading) return <FullScreenLoader />;

	return (
		<form
			onSubmit={handleSubmit(onSubmit)}
			className="flex h-full flex-col justify-around overflow-y-auto"
		>
			<div className="flex h-full flex-col gap-2 px-4 pb-2">
				<FormInput
					isRequired={true}
					control={control}
					name="name"
					label={t('Filial nomi')}
					placeholder={t('Filial nomi kiriting')}
				/>
				<FormField
					control={control}
					name="address.country_id"
					render={({ field }) => (
						<FormItem className="w-full">
							<FormLabel htmlFor="country">{t('Mamlakat')}</FormLabel>
							<FormControl>
								<ReactSelect
									value={field.value!}
									onChange={field.onChange}
									isLoading={countriesLoading}
									isSearchable={true}
									options={countryOptions}
									inputId="country"
									placeholder={t('Mamlakatni tanlang')}
								/>
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>
				<FormField
					control={control}
					name="address.city_id"
					render={({ field }) => (
						<FormItem className="w-full">
							<FormLabel htmlFor="city">{t('Shahar')}</FormLabel>
							<FormControl>
								<ReactSelect
									value={field.value!}
									onChange={field.onChange}
									isLoading={citiesLoading}
									inputId="city"
									isDisabled={!fields?.address?.country_id}
									isSearchable={true}
									options={cityOptions}
									placeholder={t('Shahar nomini kiriting')}
								/>
							</FormControl>
							<FormDescription>
								{t('Shaharni tanlashingizdan oldin birinchi mamlakatni tanlang')}
							</FormDescription>
							<FormMessage />
						</FormItem>
					)}
				/>
				<FormField
					control={control}
					name="address.district_id"
					render={({ field }) => (
						<FormItem className="w-full">
							<FormLabel htmlFor="district">{t('Tuman')}</FormLabel>
							<FormControl>
								<ReactSelect
									value={field.value!}
									onChange={field.onChange}
									isSearchable={true}
									isLoading={districtsLoading}
									inputId="district"
									isDisabled={!fields?.address?.city_id}
									options={districtOptions}
									placeholder={t('Tuman nomini kiriting')}
								/>
							</FormControl>
							<FormDescription>
								{t('Tumanini tanlashingizdan oldin birinchi shaharni tanlang')}
							</FormDescription>
							<FormMessage />
						</FormItem>
					)}
				/>
				<div className="grid grid-cols-2 gap-2 pb-2">
					<FormInput
						control={control}
						name="address.house_number"
						label={t('Uy raqami')}
						placeholder={t('Uy raqamini kiriting')}
					/>
					<FormInput
						control={control}
						name="address.street"
						label={t("Ko'cha")}
						placeholder={t("Ko'cha nomini kiriting")}
					/>
				</div>
			</div>

			<CredenzaFooter className="sticky bottom-0 left-0 w-full bg-background border-t">
				<div className="flex w-full justify-center gap-4 p-4 align-middle  ">
					<CredenzaClose asChild>
						<Button
							type="reset"
							variant="outline"
							disabled={isPending}
							className="w-full shadow-none hover:bg-background"
						>
							{t('Bekor qilish')}
						</Button>
					</CredenzaClose>
					<Button
						disabled={!isValid || !isDirty}
						loading={isPending}
						className="w-full"
						type="submit"
					>
						{t('Saqlash')}
					</Button>
				</div>
			</CredenzaFooter>
		</form>
	);
}
