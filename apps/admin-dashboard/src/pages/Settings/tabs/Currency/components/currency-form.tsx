import {
	Button,
	CredenzaClose,
	CredenzaFooter,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	FullScreenLoader,
	Input,
	NumberInput,
	ReactSelect,
} from '@esm-front/shared-ui';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { CurrencySchema } from '../schema';

import { parseAsString, useQueryState } from 'nuqs';
import {
	handleApiError,
	useCurrencyControllerCreate,
	useCurrencyControllerFindOne,
	useCurrencyControllerUpdate,
} from '@esm-front/shared';
import { CurrencyEnums } from '@esm-front/shared/enum';
import type { CurrencyEntity } from '@esm-front/shared/types';
import { useEffect, type Dispatch, type SetStateAction } from 'react';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../../main';

interface CurrencyFormProps {
	setOpen: Dispatch<SetStateAction<boolean>>;
}

export default function CurrencyForm({ setOpen }: CurrencyFormProps) {
	const form = useFormContext<CurrencySchema>();
	const { t } = useTranslation();

	const [currencyCode, setCurrencyCode] = useQueryState('currencyCode', parseAsString);

	const createMutation = useCurrencyControllerCreate();
	const updateMutation = useCurrencyControllerUpdate();

	const findOneQuery = useCurrencyControllerFindOne<CurrencyEntity>(
		currencyCode as 'UZS',
		{
			query: {
				enabled: !!currencyCode,
				queryKey: ['currency', { currencyCode }],
			},
		},
	);

	const { data: findOneData, isLoading: findOneLoading } = findOneQuery;

	const {
		handleSubmit,
		control,
		reset,
		formState: { isDirty, isValid },
	} = form;

	useEffect(() => {
		if (findOneData) {
			reset(findOneData);
		}
	}, [currencyCode, findOneData]);

	const isLoading = createMutation.isPending || updateMutation.isPending;

	function onSubmit(values: CurrencySchema) {
		if (currencyCode) {
			updateMutation.mutate(
				{ currencyCode: currencyCode as 'UZS', data: values },
				{
					onSuccess: () => {
						queryClient.invalidateQueries({
							queryKey: ['/catalog/currency'],
						});
						setOpen(false);
						form.reset();
						toast.success(t('Valyuta muvaffaqiyatli tahrirlandi'));
						setCurrencyCode(null);
					},
					onError: (err) => handleApiError(err),
				},
			);
		} else {
			createMutation.mutate(
				{ data: values },
				{
					onSuccess: () => {
						queryClient.invalidateQueries({
							queryKey: ['/catalog/currency'],
						});
						setOpen(false);
						form.reset();
						toast.success(t('Valyuta muvaffaqiyatli yaratildi'));
					},
					onError: (err) => handleApiError(err),
				},
			);
		}
	}

	const options = Object.values(CurrencyEnums).map((value) => ({
		label: value,
		value,
	}));

	if (findOneLoading) {
		return <FullScreenLoader />;
	}

	return (
		<form
			onSubmit={handleSubmit(onSubmit)}
			className="flex h-full flex-col justify-around overflow-y-auto"
		>
			<div className="h-full flex flex-col gap-4 px-4">
					<FormField
						control={control}
						name="currency_code"
						render={({ field }) => (
							<FormItem>
								<FormLabel>{t('Valyuta kodi')}</FormLabel>
								<FormControl>
									<ReactSelect
										{...field}
										placeholder={t('Valyuta kodini kiriting')}
										options={options}
										isSearchable={false}
										className="w-full"
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={control}
						name="currency_name_uz"
						render={({ field }) => (
							<FormItem>
								<FormLabel>{t("Valyuta nomi (o'zbekcha)")}</FormLabel>
								<FormControl>
									<Input {...field} placeholder={t('Valyuta nomini kiriting')} />
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={control}
						name="currency_name_ru"
						render={({ field }) => (
							<FormItem>
								<FormLabel>{t('Valyuta nomi (ruscha)')}</FormLabel>
								<FormControl>
									<Input {...field} placeholder={t('Valyuta nomini kiriting')} />
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={control}
						name="currency_name_en"
						render={({ field }) => (
							<FormItem>
								<FormLabel>{t('Valyuta nomi (inglizcha)')}</FormLabel>
								<FormControl>
									<Input {...field} placeholder={t('Valyuta nomini kiriting')} />
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={control}
						name="minimal_currency_pair_name_uz"
						render={({ field }) => (
							<FormItem>
								<FormLabel>{t("Valyuta juftligi (o'zbekcha)")}</FormLabel>
								<FormControl>
									<Input
										{...field}
										placeholder={t('Valyuta juftligi nomini kiriting')}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={control}
						name="minimal_currency_pair_name_ru"
						render={({ field }) => (
							<FormItem>
								<FormLabel>{t('Valyuta juftligi (ruscha)')}</FormLabel>
								<FormControl>
									<Input
										{...field}
										placeholder={t('Valyuta juftligi nomini kiriting')}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={control}
						name="minimal_currency_pair_name_en"
						render={({ field }) => (
							<FormItem>
								<FormLabel>{t('Valyuta juftligi (inglizcha)')}</FormLabel>
								<FormControl>
									<Input
										{...field}
										placeholder={t('Valyuta juftligi nomini kiriting')}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={control}
						name="conversion_rate"
						render={({ field: { value, onChange } }) => (
							<FormItem className="my-3">
								<FormLabel>{t('Konvertatsiya kursi')}</FormLabel>
								<FormControl>
									<NumberInput
										onValueChange={onChange}
										placeholder={t('Konvertatsiya kursini kiriting')}
										value={value}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
				</div>
				<CredenzaFooter className="sticky bottom-0 left-0 w-full bg-background border-t">
					<div className="flex w-full justify-center gap-4 p-4 align-middle  ">
						<CredenzaClose asChild>
							<Button
								type="reset"
								variant="outline"
								disabled={isLoading}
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
	);
}
