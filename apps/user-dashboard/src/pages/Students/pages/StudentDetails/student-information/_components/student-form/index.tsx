import {
	DynamicFieldDefinitionControllerFindAllTargetEntity,
	useDynamicFieldDefinitionControllerFindAll,
} from '@esm-front/shared';
import {
	Button,
	DynamicTooltip,
	Form,
	FormControl,
	FormDatePickerComponent,
	FormField,
	FormInput,
	FormItem,
	FormMessage,
	FormSection,
	PhoneInput,
	useConfirm,
} from '@esm-front/shared-ui';
import type { StudentType } from '@esm-front/shared/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { Mail } from 'lucide-react';
import { useCallback, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useBeforeUnload, useNavigate } from 'react-router-dom';
import type { DynamicFieldDefinitionControllerFindOneDtoType } from '../../../../../../../components/dynamic-definition-fields/dynamic-defination-field-form';
import useUserStore from '../../../../../../../store/useUserDataStore';
import { DossierCard } from '../../../../../_components/dossier';
import { useStudentStore } from '../../../store/student-store';
import { usePatchStudentInformation } from '../../_hooks/usePatchStudentInformation';
import { type FormSchemaType, formSchema } from '../../schema';
import { FamilyMembers } from '../fields/family-members';
import { StudentGenderField } from '../fields/student-gender';
import { TagIdFields } from '../fields/student-tags';
import { StudentPhoto } from '../student-photo';

export const StudentForm = () => {
	const { t } = useTranslation();
	const confirm = useConfirm();
	const navigate = useNavigate();
	const { student } = useStudentStore();
	const { userData } = useUserStore();

	const formatPhoneNumber = useCallback(
		(phone?: string) => (phone?.includes('+') ? phone : `+${phone}`),
		[],
	);

	const {
		data: dynamicFieldDefinitions,
		isLoading: isLoadingDynamicFieldDefinitions,
	} = useDynamicFieldDefinitionControllerFindAll<
		Array<DynamicFieldDefinitionControllerFindOneDtoType>
	>(
		{
			branch_id: userData?.active_branch_id as string,
			target_entity: DynamicFieldDefinitionControllerFindAllTargetEntity.STUDENT,
		},
		{
			query: {
				enabled: !!userData?.active_branch_id,
				queryKey: [
					'dynamic-field-definition',
					{
						branch_id: userData?.active_branch_id,
						target_entity:
							DynamicFieldDefinitionControllerFindAllTargetEntity.STUDENT,
					},
				],
			},
		},
	);

	const form = useForm<FormSchemaType>({
		resolver: zodResolver(formSchema(t, dynamicFieldDefinitions ?? [])),
		mode: 'onChange',
		defaultValues: {
			email: student?.email || '',
			birth_day: student?.birth_day ? new Date(student.birth_day) : undefined,
			first_name: student?.first_name || '',
			last_name: student?.last_name || '',
			phone_number: student?.phone_number
				? formatPhoneNumber(student?.phone_number)
				: '',
			gender: student?.gender || undefined,
			student_photo: student?.photo,
			tagIds: student?.tags?.map((tag) => tag?.id) || [],
			parent: student?.parent,
			dynamic_values: [],
		},
	});

	const {
		handleSubmit,
		setValue,
		reset,
		formState: { isDirty },
	} = form;

	useEffect(() => {
		const defs = dynamicFieldDefinitions ?? [];
		const valueByFieldId = new Map(
			(student?.dynamic_values ?? []).map((dv) => [dv.field_id, dv]),
		);
		const dynamicValues = defs.map((def) => {
			const existing = valueByFieldId.get(def.id as string);
			return {
				field_id: def.id,
				string_value: existing?.string_value ?? undefined,
				number_value: existing?.number_value ?? undefined,
				boolean_value: existing?.boolean_value ?? undefined,
				date_value: existing?.date_value ? new Date(existing.date_value) : null,
				options: existing?.options ?? undefined,
			};
		});

		reset({
			email: student?.email || '',
			birth_day: student?.birth_day ? new Date(student.birth_day) : undefined,
			first_name: student?.first_name || '',
			last_name: student?.last_name || '',
			phone_number: student?.phone_number
				? formatPhoneNumber(student?.phone_number)
				: '',
			gender: student?.gender || undefined,
			student_photo: student?.photo,
			tagIds: student?.tags?.length ? student?.tags?.map((tag) => tag?.id) : [],
			parent: student?.parent,
			dynamic_values: dynamicValues,
		});
	}, [student, dynamicFieldDefinitions]);

	useBeforeUnload(
		useCallback(
			(event: BeforeUnloadEvent) => {
				if (isDirty) {
					event.preventDefault();
					event.returnValue = t("Saqlanmagan o'zgarishlar mavjud");
				}
			},
			[isDirty, t],
		),
	);

	const { handleOnSubmit, isPending } = usePatchStudentInformation({
		defaultStudentValues: student as StudentType,
	});

	const handleCancel = useCallback(() => {
		if (isDirty) {
			confirm({
				title: t("Bu amal o'zgarishlarni bekor qiladi"),
				body: t("Saqlanmagan o'zgarishlarni o'chirmoqchimisiz?"),
				actionButton: t('Yopish'),
				cancelButton: t('Bekor qilish'),
			}).then(() => navigate('/students'));
		} else {
			navigate('/students');
		}
	}, [isDirty, confirm, t, navigate]);

	function handleMailTo() {
		if (!student?.email) return;
		const a = document.createElement('a');
		a.href = `mailto:${student?.email}`;
		a.click();
		document.body.removeChild(a);
	}

	return (
		<div className="w-full">
			<Form {...form}>
				<form
					onSubmit={handleSubmit(handleOnSubmit)}
					className="flex flex-col justify-around gap-2"
				>
					<div>
						<FormSection label={t('Talaba rasmi')}>
							<StudentPhoto defaultStudentValues={student!} />
						</FormSection>

						<FormSection label={t('Ism – Familyasi')}>
							<div className="flex gap-2">
								<FormInput
									isRequired
									control={form.control}
									name="first_name"
									placeholder={t('Talaba ismini kiriting')}
								/>
								<FormInput
									isRequired
									control={form.control}
									name="last_name"
									placeholder={t('Talaba familiyasini kiriting')}
								/>
							</div>
						</FormSection>

						<FormSection
							label={t('Tel')}
							explanationText={t(
								"Bu raqam talabaning tizimga kirish logini hisoblanadi. O'zgartirilsa, talaba yangi raqam bilan kiradi",
							)}
						>
							<FormField
								control={form.control}
								name="phone_number"
								render={({ field }) => (
									<FormItem>
										<FormControl>
											<PhoneInput {...field} />
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
						</FormSection>

						<FormSection label={t('Email')}>
							<FormInput
								placeholder={t('Email manzilini kiriting')}
								control={form.control}
								name="email"
								endIcon={
									<DynamicTooltip
										disabled={!student?.email}
										content={t('Email manzilini olish')}
									>
										<Mail size={18} className="cursor-pointer" onClick={handleMailTo} />
									</DynamicTooltip>
								}
							/>
						</FormSection>

						<FormSection label={t('Teglari')}>
							<TagIdFields />
						</FormSection>

						<FormSection label={t('Jinsi')}>
							<StudentGenderField control={form.control} />
						</FormSection>

						<FormSection label={t("Tug'ilgan kuni")}>
							<FormDatePickerComponent
								name="birth_day"
								control={form.control}
								onValueChange={(value) => setValue('birth_day', value!)}
								placeholderText={t("Tug'ilgan kuni")}
								calendarDisabled={(date) => date > new Date()}
							/>
						</FormSection>

						<div className="border-t border-b py-4">
							<h1 className="my-2 font-medium xl:text-lg text-base">
								{t("Qo'shimcha ma'lumotlari")}
							</h1>
							<p className="xl:text-base text-sm text-gray-500 dark:text-foreground">
								{t("Shu yerdan talaba ma'lumotlarini tahrirlashingiz mumkin")}
							</p>
						</div>

						<FormSection className="items-start" label={t('Qarindoshlik turi')}>
							<FamilyMembers />
						</FormSection>

						<DossierCard
							definitions={dynamicFieldDefinitions}
							isLoading={isLoadingDynamicFieldDefinitions}
						/>
					</div>

					<div className="sticky top-64 bottom-0 z-10 bg-background p-4 shadow-[0_-4px_24px_0px_#0000000D]">
						<div className="flex w-full gap-10">
							<Button
								disabled={isPending}
								onClick={handleCancel}
								variant="outline"
								type="reset"
								className="w-full shadow-none hover:bg-background"
							>
								{t('Bekor qilish')}
							</Button>
							<Button className="w-full" loading={isPending} type="submit">
								{t('Saqlash')}
							</Button>
						</div>
					</div>
				</form>
			</Form>
		</div>
	);
};
