import {
	DynamicFieldDefinitionControllerFindAllTargetEntity,
	useDynamicFieldDefinitionControllerFindAll,
} from '@esm-front/shared';
import {
	Button,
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
import { hasTruthyValues } from '@esm-front/shared/utils';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import type { DynamicFieldDefinitionControllerFindOneDtoType } from '../../../../../../components/dynamic-definition-fields/dynamic-defination-field-form';
import useUserStore from '../../../../../../store/useUserDataStore';
import { DossierCard } from '../../../../_components/dossier';
import { useCreateStudent } from '../../hooks/use-create-student';
import createStudentFormSchema, {
	type CreateStudentFormSchemaType,
} from '../../schema';
import { FamilyMembers } from '../fields/family-members';
import { StudentGenderField } from '../fields/student-gender';
import { TagIdFields } from '../fields/student-tags';
import { StudentPhoto } from '../student-photo';

export const StudentForm = () => {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const { userData } = useUserStore();

	const confirm = useConfirm();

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

	const form = useForm<CreateStudentFormSchemaType>({
		resolver: zodResolver(
			createStudentFormSchema(t, dynamicFieldDefinitions ?? []),
		),
		mode: 'onChange',
		defaultValues: {
			parent: [],
			dynamic_values: [],
		},
	});

	const {
		handleSubmit,
		formState: { dirtyFields },
	} = form;

	useEffect(() => {
		if (!dynamicFieldDefinitions?.length) return;
		form.setValue(
			'dynamic_values',
			dynamicFieldDefinitions.map((def) => ({ field_id: def.id })),
		);
	}, [dynamicFieldDefinitions]);

	const { handleOnSubmit, isLoading } = useCreateStudent();

	return (
		<div className="w-full">
			<Form {...form}>
				<form onSubmit={handleSubmit(handleOnSubmit)}>
					<FormSection label={t('Talaba rasmi')}>
						<StudentPhoto />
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

					<FormSection label={t('Tel')}>
						<FormField
							control={form.control}
							name="phone_number"
							render={({ field }) => (
								<FormItem className="flex flex-col items-start">
									<FormControl className="w-full">
										<PhoneInput {...field} />
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
					</FormSection>

					<FormSection label={t('Email')}>
						<FormInput
							placeholder={t('Email manzilni kiriting')}
							control={form.control}
							name="email"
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
							onValueChange={(value) => form.setValue('birth_day', value!)}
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
						<FamilyMembers control={form.control} />
					</FormSection>

					<DossierCard
						definitions={dynamicFieldDefinitions}
						isLoading={isLoadingDynamicFieldDefinitions}
					/>

					<div className="sticky bottom-0 left-0 w-full bg-background border-t">
						<div className="flex w-full justify-end gap-4 p-4 py-2 align-middle  ">
							<Button
								onClick={() => {
									const hasTrue = hasTruthyValues(dirtyFields);
									if (hasTrue) {
										confirm({
											title: t("Bu amal o'zgarishlarni bekor qiladi"),
											actionButton: t('Yopish'),
											body: t("Saqlanmagan o'zgarishlarni o'chirmoqchimisiz?"),
											cancelButton: t('Bekor qilish'),
										}).then(() => {
											navigate('/students');
										});
									} else navigate('/students');
								}}
								variant="outline"
								type="reset"
								loading={isLoading}
								className="w-max"
							>
								{t('Bekor qilish')}
							</Button>
							<Button disabled={isLoading} loading={isLoading} className="w-max">
								{t('Saqlash')}
							</Button>
						</div>
					</div>
				</form>
			</Form>
		</div>
	);
};
