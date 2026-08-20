import { useTranslationHook } from '@esm-front/shared/hooks';
import {
	handleApiError,
	type UpdateStaffDto,
	type UpdateUserWorkingOrgDto,
	useFileControllerUploadFile,
	useGenderControllerFindAll,
} from '@esm-front/shared';
import {
	Button,
	DatePicker,
	Form,
	FormControl,
	FormField,
	FormInput,
	FormItem,
	FormMessage,
	FormSection,
	PhoneInput,
	ReactSelect,
	UserFileSelector,
} from '@esm-front/shared-ui';
import type {
	GenderType,
	StaffType,
	UploadedFileInfoProps,
} from '@esm-front/shared/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import useUserStore from '../../../../../store/useUserDataStore';
import { type StaffFormSchemaType, staffFormSchema } from '../../../_schema';
import { resetStaffSalaryFields } from '../../../_utils/staff-salary-payload';
import StaffWorkingOrganizations from '../../../components/staff-working-orgs';
import { useUpdateStaff } from './_hooks/useUpdateStaff';

interface Props {
	staff: StaffType;
}

export function StaffInfoForm({ staff }: Props) {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const { id } = useParams();
	const { translate } = useTranslationHook();
	const { userData } = useUserStore();

	const { data: genders, isLoading: isLoadingGenders } =
		useGenderControllerFindAll<Array<GenderType>>();
	const postFileMutation = useFileControllerUploadFile();
	const { isPending, updateStaff } = useUpdateStaff();

	const form = useForm<StaffFormSchemaType>({
		resolver: zodResolver(staffFormSchema(t)),
		mode: 'onChange',
		defaultValues: {
			user_working_organizations: [
				{
					branch_id: userData?.active_branch_id as string,
					fixed_salary: null,
					salary_calculation_type: null,
					salary_for_each_student_monthly: null,
					salary_percentage: null,
					hourly_calculation_method: null,
					hourly_rate: null,
					employment_rate: 1,
					virtual_role_id: undefined,
				},
			],
		},
	});

	const { handleSubmit, control, reset } = form;

	useEffect(() => {
		if (id && staff) {
			const {
				first_name,
				last_name,
				email,
				gender,
				birth_day,
				phone_number,
				photo,
				user_working_organizations,
			} = staff;

			const organizations = user_working_organizations?.map((org) => ({
				branch_id: org.branch_id!,
				fixed_salary: org.fixed_salary || undefined,
				salary_for_each_student_monthly:
					org.salary_for_each_student_monthly || undefined,
				salary_percentage: org.salary_percentage || undefined,
				hourly_rate: org.hourly_rate || undefined,
				hourly_calculation_method: org.hourly_calculation_method || undefined,
				employment_rate: Number(org.employment_rate) || 1,
				virtual_role_id: org.virtual_role_id!,
				salary_calculation_type: org.salary_calculation_type,
			}));

			reset({
				first_name,
				last_name,
				email,
				gender,
				birth_day: birth_day ? new Date(birth_day) : null,
				phone_number,
				photo,
				user_working_organizations: organizations,
			});
		}
	}, [id, staff]);

	const genderOptions = useMemo(() => {
		return genders?.map((gender) => ({
			label: translate(gender, 'name'),
			value: gender?.id,
		}));
	}, [genders, translate]);

	async function onSubmit(values: StaffFormSchemaType) {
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
		} else if (typeof values?.photo === 'string') {
			photoId = values?.photo;
		}

		// Build payload explicitly: StaffFormSchemaType carries form-only
		// fields (phone_number, isBusinessOwner, password) that are NOT in
		// UpdateStaffDto. With forbidNonWhitelisted enabled on the gateway,
		// spreading ...values would 400. The update handler also reuses
		// top-level profile fields, so nested items must stay minimal.
		const payload: UpdateStaffDto = {
			first_name: values.first_name,
			last_name: values.last_name,
			email: values?.email as string,
			birth_day: values?.birth_day?.toISOString() as string,
			gender: +values?.gender!,
			photo: photoId as unknown as string,
			user_working_organizations: resetStaffSalaryFields(
				values.user_working_organizations,
			) as unknown as UpdateUserWorkingOrgDto[],
		};

		updateStaff(payload);
	}

	return (
		<Form {...form}>
			<form
				autoComplete="off"
				onSubmit={handleSubmit(onSubmit)}
				className="flex flex-col justify-around gap-2"
			>
				<div>
					<FormSection label={t('Xodim rasmi')}>
						<FormField
							control={control}
							name="photo"
							render={({ field }) => (
								<FormItem className="max-w-xl space-y-4 p-4">
									<FormControl>
										<UserFileSelector
											fileIdentifier={field.value as string}
											onValueChange={field.onChange}
										/>
									</FormControl>
								</FormItem>
							)}
						/>
					</FormSection>
					<FormSection label={t('Xodim ismi')}>
						<FormInput
							control={control}
							name="first_name"
							placeholder={t('Xodim ismini kiriting')}
							isRequired={true}
						/>
					</FormSection>
					<FormSection label={t('Xodim familyasi')}>
						<FormInput
							control={control}
							name="last_name"
							placeholder={t('Xodim famailyasini kiriting')}
							isRequired={true}
						/>
					</FormSection>
					<FormSection label={t('Email')}>
						<FormInput
							control={control}
							name="email"
							type="email"
							placeholder={t('Email')}
						/>
					</FormSection>
					<FormSection label={t('Jinsi')}>
						<FormField
							control={control}
							name="gender"
							render={({ field }) => {
								return (
									<FormItem className="w-full">
										<FormControl>
											<ReactSelect
												options={genderOptions || []}
												onChange={field.onChange}
												isLoading={isLoadingGenders}
												value={field.value!}
												placeholder={t('Jins tanlash')}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								);
							}}
						/>
					</FormSection>
					<FormSection label={t("Tug'ilgan sanasi")}>
						<FormField
							control={form.control}
							name="birth_day"
							render={({ field }) => {
								return (
									<FormItem className="w-full">
										<FormControl>
											<DatePicker
												calendarDisabled={(date) => date > new Date()}
												placeholderText={t("Tug'ilgan sanasi")}
												selected={field.value as Date}
												onSelect={field.onChange}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								);
							}}
						/>
					</FormSection>
					<FormSection label={t('Tel')}>
						<FormField
							name="phone_number"
							render={({ field }) => {
								return (
									<FormItem className="flex flex-col items-start">
										<FormControl className="w-full">
											<PhoneInput {...field} />
										</FormControl>
										<FormMessage />
									</FormItem>
								);
							}}
						/>
					</FormSection>
					<h1 className="px-4 py-3 font-medium xl:text-lg text-base">
						{t("Qo'shimcha ma'lumotlari")}
					</h1>
					<StaffWorkingOrganizations />
				</div>
				<div className="sticky top-64 bottom-0 z-10 bg-background p-4 shadow-[0_-4px_24px_0px_#0000000D]">
					<div className="flex w-full gap-10">
						<Button
							variant="outline"
							onClick={() => navigate('/staff')}
							type="reset"
							disabled={isPending || postFileMutation.isPending}
							className="w-full shadow-none hover:bg-background"
						>
							{t('Bekor qilish')}
						</Button>
						<Button
							className="w-full"
							loading={isPending || postFileMutation.isPending}
							type="submit"
						>
							{t('Saqlash')}
						</Button>
					</div>
				</div>
			</form>
		</Form>
	);
}
