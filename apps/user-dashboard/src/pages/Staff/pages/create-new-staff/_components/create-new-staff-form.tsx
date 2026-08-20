import { useTranslationHook } from '@esm-front/shared/hooks';
import {
	type CreateStaffDto,
	type CreateUserWorkingOrgDto,
	handleApiError,
	useFileControllerUploadFile,
	useGenderControllerFindAll,
} from '@esm-front/shared';
import {
	Button,
	Form,
	FormControl,
	FormDatePickerComponent,
	FormField,
	FormInput,
	FormItem,
	FormLabel,
	FormMessage,
	PhoneInput,
	ReactSelect,
	UserFileSelector,
	cn,
} from '@esm-front/shared-ui';
import type {
	GenderType,
	UploadedFileInfoProps,
} from '@esm-front/shared/types';
import { hasTruthyValues } from '@esm-front/shared/utils';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import useUserStore from '../../../../../store/useUserDataStore';
import { type StaffFormSchemaType, staffFormSchema } from '../../../_schema';
import { resetStaffSalaryFields } from '../../../_utils/staff-salary-payload';
import StaffWorkingOrganizations from '../../../components/staff-working-orgs';
import { StaffSalaryCalculationType } from '../../../enums';
import { useCreateStaff } from '../_hooks/useCreateStaff';

export const CreateNewStaffForm = () => {
	const { t } = useTranslation();
	const { translate } = useTranslationHook();
	const { userData } = useUserStore();
	const { createNewStaff, isPending } = useCreateStaff();

	const form = useForm<StaffFormSchemaType>({
		resolver: zodResolver(staffFormSchema(t)),
		defaultValues: {
			user_working_organizations: [
				{
					branch_id: userData?.active_branch_id as string,
					fixed_salary: null,
					salary_calculation_type: StaffSalaryCalculationType.FIXED_SALARY,
					salary_for_each_student_monthly: null,
					salary_percentage: null,
					hourly_calculation_method: null,
					hourly_rate: null,
					employment_rate: 1,
					virtual_role_id: undefined,
				},
			],
		},
		mode: 'onChange',
	});

	const {
		handleSubmit,
		control,
		formState: { errors },
	} = form;

	const { data, isLoading: genderLoading } =
		useGenderControllerFindAll<Array<GenderType>>();

	const postFileMutation = useFileControllerUploadFile();

	const genderOptions = useMemo(() => {
		return data?.map((gender) => ({
			label: translate(gender, 'name'),
			value: gender?.id,
		}));
	}, [data, translate]);

	const handleOnSubmit = async (values: StaffFormSchemaType) => {
		let photoId = null;

		// Upload file if photo is provided
		if (values.photo instanceof File) {
			await postFileMutation.mutateAsync(
				{
					data: {
						org_id: userData?.active_org_id!,
						file: values?.photo,
					},
				},
				{
					onSuccess: (fileResponse) => {
						const typedRes = fileResponse as unknown as UploadedFileInfoProps;

						photoId = typedRes?.id;
						toast.success(t('File uploaded successfully'));
					},
					onError: (err) => handleApiError(err),
				},
			);
		}

		const payload: CreateStaffDto = {
			photo: photoId as unknown as string,
			first_name: values.first_name,
			last_name: values.last_name,
			password: values.password as string,
			phone_number: values.phone_number as string,
			user_working_organizations: resetStaffSalaryFields(
				values?.user_working_organizations,
				{
					email: values?.email!,
					birth_day: values?.birth_day?.toISOString(),
					gender: +values?.gender!,
				},
			) as unknown as CreateUserWorkingOrgDto[],
		};

		createNewStaff(payload);
	};

	return (
		<Form {...form}>
			<form
				onSubmit={handleSubmit(handleOnSubmit)}
				className="flex flex-1 flex-col overflow-hidden"
			>
				<div className="flex-1 overflow-y-auto">
					<FormField
						control={control}
						name="photo"
						render={({ field }) => (
							<FormItem className="max-w-xl space-y-4 p-4">
								<FormLabel>{t('Xodim rasmi')}</FormLabel>
								<FormControl>
									<UserFileSelector
										fileIdentifier={field.value as string}
										onValueChange={field.onChange}
									/>
								</FormControl>
							</FormItem>
						)}
					/>

					<div className="m-4 grid grid-cols-1 items-start gap-4 py-2 md:grid-cols-3">
						<FormInput
							control={control}
							name="first_name"
							label={t('Xodim ismi')}
							placeholder={t('Xodim ismini kiriting')}
							isRequired={true}
						/>
						<FormInput
							control={control}
							name="last_name"
							label={t('Xodim familyasi')}
							placeholder={t('Xodim familyasini kiriting')}
							isRequired={true}
						/>
						<FormField
							name="phone_number"
							render={({ field }) => (
								<FormItem className="space-y-1">
									<FormLabel htmlFor="phone" isRequired>
										{t('Tel')}
									</FormLabel>
									<FormControl>
										<PhoneInput {...field} id="phone" />
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
					</div>

					<div
						className={cn(
							'm-4 grid grid-cols-1 gap-4 py-2 md:grid-cols-3',
							hasTruthyValues(errors) ? 'items-start' : 'items-center',
						)}
					>
						<FormField
							control={control}
							name="gender"
							render={({ field }) => (
								<FormItem className="w-full space-y-1">
									<FormLabel>{t('Jins tanlash')}</FormLabel>
									<FormControl>
										<ReactSelect
											onChange={field.onChange!}
											value={field.value as number}
											isLoading={genderLoading}
											isClearable={true}
											isSearchable={false}
											options={genderOptions || []}
											placeholder={t('Jins tanlash')}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
						<FormDatePickerComponent
							calendarDisabled={(date) => date > new Date()}
							name="birth_day"
							label={t("Tug'ulgan kun")}
						/>
						<FormInput
							control={control}
							type="email"
							name="email"
							label={t('Email')}
							placeholder={t('Email')}
						/>
					</div>

					<h1 className="px-4 py-3 font-medium xl:text-lg text-base">
						{t("Qo'shimcha ma'lumotlari")}
					</h1>
					<StaffWorkingOrganizations />
				</div>
				<div className="flex w-full justify-end gap-4 border-t bg-background px-4 py-4">
					<Button variant="outline" type="reset" className="w-full">
						{t('Bekor qilish')}
					</Button>
					<Button
						loading={postFileMutation.isPending || isPending}
						type="submit"
						className="w-full"
					>
						{t('Saqlash')}
					</Button>
				</div>
			</form>
		</Form>
	);
};
