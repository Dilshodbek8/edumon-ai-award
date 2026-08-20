import { useCreateSelectOptions } from '@esm-front/shared/hooks';
import {
	Button,
	FormControl,
	FormDatePickerComponent,
	FormField,
	FormInput,
	FormItem,
	FormLabel,
	FormMessage,
	type OptionType,
	PhoneInput,
	ReactSelect,
} from '@esm-front/shared-ui';
import type { EntType, LeadSourceType, TCourse } from '@esm-front/shared/types';
import { Phone } from 'lucide-react';
import { useMemo } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import useStaffsData from '../store/useStaffsData';
import EntStatusBadge from './entity-status';
import type { EntityExternalFormSchema } from './schema';
import { SendSmsToLead } from './sms-message';

type Props = {
	readonly lead: EntType;
	readonly courses: TCourse[];
	readonly sources: LeadSourceType[];
	readonly isPending: boolean;
	readonly genderOptions: OptionType[];
	readonly genderLoading: boolean;
};

export default function EntityInformation({
	lead,
	courses,
	sources,
	genderOptions,
	genderLoading,
	isPending,
}: Props) {
	const { t } = useTranslation();
	const { staffs } = useStaffsData();
	const { control, setValue } = useFormContext<EntityExternalFormSchema>();

	const coursesOptions = useCreateSelectOptions(courses, {
		labelKey: 'name',
		valueKey: 'id',
	});

	const staffsOptions = useMemo(() => {
		if (!Array.isArray(staffs) || staffs.length === 0) return [];
		return staffs.map((staff) => ({
			label: `${staff.first_name} ${staff.last_name}`,
			value: staff.id,
		}));
	}, [staffs]);

	const sourcesOptions = useCreateSelectOptions(sources, {
		labelKey: 'name',
		valueKey: 'id',
	});

	function handlePhoneCall() {
		const a = document.createElement('a');
		a.href = `tel:${lead?.phone_number}`;
		a.click();
		document.body.removeChild(a);
	}

	if (!lead) return null;

	return (
		<>
			<div className="flex flex-col gap-3 rounded-xl border bg-veil p-4">
				<div className="flex gap-1.5">
					<h3 className="font-medium text-base">{t("Shaxsiy ma'lumotlar")}</h3>
					<EntStatusBadge status={lead?.status} />
				</div>
				<div className="grid grid-cols-1 items-center gap-4 md:grid-cols-3">
					<FormInput
						containerClassName="w-full"
						label={t('Ismi')}
						name="name"
						isRequired
						placeholder={t('Mijoz ismini kiriting')}
					/>

					<FormInput
						label={t('Familiya')}
						isRequired
						name="surname"
						containerClassName="w-full"
						placeholder={t('Mijoz familiyasini kiriting')}
						disabled={isPending}
					/>

					<div className="flex w-full items-center justify-center gap-x-2">
						<FormField
							control={control}
							name="phone_number"
							render={({ field }) => {
								return (
									<FormItem className="w-full space-y-1">
										<FormLabel isRequired>{t('Tel')}</FormLabel>
										<FormControl>
											<PhoneInput {...field} disabled={isPending} />
										</FormControl>
										<FormMessage />
									</FormItem>
								);
							}}
						/>
						<Button
							type="button"
							disabled={isPending}
							onClick={handlePhoneCall}
							size="icon"
							title={t("Telefon raqamiga bog'lanish")}
							className="mt-4 h-max w-max bg-green-200 text-green-500 hover:bg-green-200 hover:text-green-500 dark:bg-green-500 dark:text-green-200"
						>
							<Phone color="#079455" width={16} height={16} />
						</Button>
						<SendSmsToLead lead={lead} />
					</div>

					<FormDatePickerComponent
						name="birth_day"
						label={t("Tug'ilgan kuni")}
						onValueChange={(value) => setValue('birth_day', value!)}
						calendarDisabled={(date) => date > new Date()}
						placeholderText={t('Sanani tanlang')}
					/>

					<FormField
						name="gender"
						control={control}
						render={({ field }) => {
							return (
								<FormItem className="w-full">
									<FormLabel>{t('Jinsi')}</FormLabel>
									<FormControl>
										<ReactSelect
											value={field?.value as number}
											onChange={(e) => field.onChange(Number(e))}
											isSearchable={false}
											options={genderOptions}
											isLoading={genderLoading}
											placeholder={t('Jinsini tanlang')}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							);
						}}
					/>

					<FormField
						name="course_id"
						control={control}
						render={({ field }) => {
							return (
								<FormItem>
									<FormLabel isRequired>{t('Kurs')}</FormLabel>
									<FormControl>
										<ReactSelect
											value={field.value!}
											onChange={field.onChange}
											isSearchable={false}
											options={coursesOptions}
											placeholder={t('Kursni tanlang')}
											isDisabled={isPending}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							);
						}}
					/>
				</div>
			</div>

			<div className={'my-2 gap-3 rounded-xl border bg-veil p-4'}>
				<h3 className="mb-2 font-medium text-base">
					{t("Boshqaruv ma'lumotlari")}
				</h3>
				<div className="grid grid-cols-1 items-center gap-3 md:grid-cols-2">
					<FormField
						name="manager_id"
						control={control}
						render={({ field }) => {
							return (
								<FormItem>
									<FormLabel isRequired>{t('Xodim')}</FormLabel>
									<FormControl>
										<ReactSelect
											value={field.value!}
											menuPlacement="top"
											onChange={field.onChange}
											isSearchable={false}
											placeholder={t('Xodimni tanlang')}
											options={staffsOptions}
											isDisabled={isPending}
											createURL="/staff/create"
										/>
									</FormControl>
								</FormItem>
							);
						}}
					/>

					<FormField
						name="lead_source_id"
						control={control}
						render={({ field }) => {
							return (
								<FormItem>
									<FormLabel>{t('Mijoz manbasi')}</FormLabel>
									<FormControl>
										<ReactSelect
											value={field.value!}
											onChange={field.onChange}
											menuPlacement="top"
											createURL="/settings?current=lead-source"
											placeholder={t('Mijoz manbasini tanlang')}
											isSearchable={false}
											options={sourcesOptions}
											isDisabled={isPending}
										/>
									</FormControl>
								</FormItem>
							);
						}}
					/>
				</div>
			</div>
		</>
	);
}
