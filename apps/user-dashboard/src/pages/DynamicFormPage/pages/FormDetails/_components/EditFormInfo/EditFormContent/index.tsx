import { useCreateSelectOptions } from '@esm-front/shared/hooks';
import {
	useLeadBoardControllerGetLeadBoardSection,
	useLeadSourceControllerGetLeadSource,
} from '@esm-front/shared';
import {
	Button,
	CredenzaClose,
	CredenzaFooter,
	FileUploader,
	FormControl,
	FormField,
	FormInput,
	FormItem,
	FormLabel,
	FormMessage,
	ReactSelect,
	Textarea,
} from '@esm-front/shared-ui';
import type { SetPageActions } from '@esm-front/shared/interface';
import type {
	FormResponse,
	LeadSections,
	LeadSourceType,
} from '@esm-front/shared/types';
import { useEffect } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import useUserStore from '../../../../../../../store/useUserDataStore';
import { useEditFormSubmission } from '../../../_hooks/useEditFormSubmission';
import type { FormEditInfoType } from '../_schema';
interface EditFormProps {
	readonly setOpen: SetPageActions;
	readonly result?: FormResponse;
}

export function EditFormContent({ setOpen, result }: EditFormProps) {
	const { t } = useTranslation();

	// FORM
	const form = useFormContext<FormEditInfoType>();
	const fields = useWatch<FormEditInfoType>({ control: form.control });
	const { userData } = useUserStore();
	const {
		reset,
		handleSubmit,
		control,
		formState: { isDirty, isValid },
	} = form;

	useEffect(() => {
		if (result) {
			reset({
				name: result?.name,
				description: result?.description,
				file: result?.banner_img?.id,
				leadSectionId: result?.lead_section_id,
				leadSourceId: result?.lead_source_id,
			});
		}
	}, [result]);

	const queryOptions = {
		branch_id: userData?.active_branch_id,
	};

	const { data, isLoading: leadSourceLoading } =
		useLeadSourceControllerGetLeadSource<Array<LeadSourceType>>(
			{
				branch_id: userData?.active_branch_id as string,
			},
			{
				query: {
					queryKey: ['lead-source', queryOptions],
					enabled: !!userData?.active_branch_id,
				},
			},
		);

	const leadSourceOptions = useCreateSelectOptions(data, {
		labelKey: 'name',
		valueKey: 'id',
	});

	const { data: leadSections, isLoading: leadSectionLoading } =
		useLeadBoardControllerGetLeadBoardSection<Array<LeadSections>>(
			{
				branch_id: userData?.active_branch_id as string,
			},
			{
				query: {
					enabled: !!userData?.active_branch_id,
				},
			},
		);

	const leadSectionOptions = useCreateSelectOptions(leadSections, {
		labelKey: 'title',
		valueKey: 'id',
	});

	const { handleOnSubmit, isPending } = useEditFormSubmission({
		result,
		setOpen,
	});

	return (
		<form
			onSubmit={handleSubmit((arg) => handleOnSubmit(arg, 'auto'))}
			className="no-scrollbar h-full overflow-y-scroll"
		>
			<div className="h-full px-4 flex flex-col gap-2">
				<FormInput control={control} name="name" label={t('Shakl nomi')} />

				<FormField
					control={control}
					name="leadSourceId"
					render={({ field }) => (
						<FormItem>
							<FormLabel
								htmlFor="lead-source-id"
								isRequired
								hint={t(
									"Bu forma orqali kelgan lidlar qaysi manbaga (Instagram, Telegram, reklama va h.k.) tegishli ekanini belgilaydi. Manbalar bo'yicha statistika hisobotlarda ko'rinadi.",
								)}
							>
								{t('Lidlar manbasi')}
							</FormLabel>
							<FormControl>
								<ReactSelect
									{...field}
									inputId="lead-source-id"
									className="w-full"
									isLoading={leadSourceLoading}
									isSearchable={true}
									isClearable={true}
									createURL="/settings?current=lead-source"
									placeholder={t('Lid manbasini tanlang')}
									options={leadSourceOptions}
								/>
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>

				<FormField
					control={control}
					name="leadSectionId"
					render={({ field }) => (
						<FormItem>
							<FormLabel
								htmlFor="lead-section-id"
								isRequired
								hint={t(
									"Forma to'ldirilganda yangi lid Mijozlar boshqaruvi doskasining shu bo'limiga (ustuniga) qo'shiladi.",
								)}
							>
								{t("Lid tushadigan bo'lim")}
							</FormLabel>
							<FormControl>
								<ReactSelect
									{...field}
									inputId="lead-section-id"
									className="w-full"
									isLoading={leadSectionLoading}
									isSearchable={true}
									isClearable={true}
									createURL="/leadboard"
									placeholder={t("Bo'limni tanlang")}
									options={leadSectionOptions}
								/>
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>

				<FormField
					render={({ field }) => (
						<FormItem>
							<FormLabel>{t('Shakl tavsifi')}</FormLabel>
							<FormControl>
								<Textarea {...field} placeholder={t('Shakl tavsifini kiriting')} />
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
					name="description"
					control={control}
				/>

				<FormField
					name="file"
					control={control}
					render={({ field }) => (
						<FormItem className="space-y-1">
							<FormLabel>{t('Banner rasmi')}</FormLabel>
							<FormControl>
								<FileUploader
									accept={{
										'image/*': ['.jpg', '.jpeg', '.png'],
									}}
									onValueChange={(file) => {
										if (file) field.onChange(file);
										else field.onChange(null);
									}}
									removeUploadedFile={() => {
										handleOnSubmit(
											{
												description: fields.description!,
												name: fields.name!,
												file: null,
												leadSectionId: fields.leadSectionId!,
												leadSourceId: fields.leadSourceId!,
											},
											'manual',
										);
										setOpen({ isOpen: true, type: 'view' });
										field.onChange(null);
									}}
									file_identifier={result?.banner_img?.id}
									uploadedFileInfo={result?.banner_img}
								/>
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>
			</div>
			<CredenzaFooter className="sticky bottom-0 left-0 w-full bg-background border-t">
				<div className="flex w-full justify-center gap-4 p-4 align-middle">
					<CredenzaClose asChild>
						<Button
							type="reset"
							disabled={isPending}
							variant="outline"
							className="w-full shadow-none hover:bg-background"
						>
							{t('Bekor qilish')}
						</Button>
					</CredenzaClose>
					<Button
						type="submit"
						disabled={!isValid || !isDirty}
						loading={isPending}
						className="w-full"
					>
						{t('Saqlash')}
					</Button>
				</div>
			</CredenzaFooter>
		</form>
	);
}
