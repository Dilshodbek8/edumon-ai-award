import {
	type SubjectResponseDto,
	useFileControllerUploadFile,
	useResourcesControllerFindOne,
	useSubjectControllerFindAll,
} from '@esm-front/shared';
import {
	Button,
	CredenzaClose,
	CredenzaFooter,
	FileUploader,
	FormControl,
	FormDescription,
	FormField,
	FormInput,
	FormItem,
	FormLabel,
	FormMessage,
	FullScreenLoader,
	HintCoverInfo,
	ReactSelect,
	Switch,
} from '@esm-front/shared-ui';
import { useCreateSelectOptions } from '@esm-front/shared/hooks';
import type { SetPageActions } from '@esm-front/shared/interface';
import type {
	TResources,
	UploadedFileInfoProps,
} from '@esm-front/shared/types';
import { useEffect } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { toast } from 'react-toastify';
import { useResourceContext } from '@esm-front/shared/hooks';
import { useResourceFormHandler } from '../hooks/use-resource-form-handler';
import type { ResourcesFormSchema } from '../schema';
import { ResourceBranchSelector } from './branch-select';

interface Props {
	readonly setActions: SetPageActions;
}

export default function ResourcesForm({ setActions }: Props) {
	const { t } = useTranslation();
	const { userData, coursePreset } = useResourceContext();
	const [identifier] = useQueryState('id', parseAsString);

	const { data: resource, isLoading } =
		useResourcesControllerFindOne<TResources>(identifier!, {
			query: {
				enabled: !!identifier,
			},
		});

	const formContext = useFormContext<ResourcesFormSchema>();
	const { mutateAsync: uploadFileMutation, isPending: uploadFileStatus } =
		useFileControllerUploadFile();

	const { data: subjects } = useSubjectControllerFindAll<
		Array<SubjectResponseDto>
	>(undefined, {
		query: {
			queryKey: ['subject'],
		},
	});

	const subjectOptions = useCreateSelectOptions(subjects, {
		labelKey: 'name_uz',
		valueKey: 'id',
	});

	const { handleSubmit, control, reset } = formContext;

	useEffect(() => {
		if (resource) {
			reset({
				author: resource?.author,
				branch_ids: resource?.branch_ids,
				file_id: resource?.file?.id,
				is_downloadable: resource?.is_downloadable,
				is_open_for_all: resource?.is_open_for_all,
				name: resource?.name,
				logo_id: resource?.logo?.id,
				make_ai_readable: resource?.make_ai_readable,
				subject_id: resource?.subject_id,
			});
		}
	}, [resource?.id, identifier, reset]);

	// Form handler
	const { isPending, onSubmitHandler } = useResourceFormHandler({ setActions });

	function handleUploadLogo(file: File | null) {
		if (!file || !userData?.active_org_id) return;
		if (file) {
			uploadFileMutation(
				{
					data: {
						file,
						org_id: userData.active_org_id,
					},
				},
				{
					onSuccess: (res) => {
						reset((prev) => ({
							...prev,
							logo_id: (res as unknown as UploadedFileInfoProps)?.id,
						}));
					},
					onError: () => {
						toast.error(t('Faylni yuklashda xatolik'));
					},
				},
			);
		}
	}

	if (isLoading) {
		return <FullScreenLoader />;
	}

	return (
		<form
			onSubmit={handleSubmit(onSubmitHandler)}
			className="flex w-full flex-col justify-around overflow-y-auto"
		>
			<div className="flex flex-col gap-4 px-4 pb-4">
				<FormInput
					control={control}
					name="name"
					placeholder={t('Resurs nomini kiriting')}
					isRequired
					label={t('Resurs nomi')}
				/>

				<FormInput
					control={control}
					name="author"
					placeholder={t('Muallif nomini kiriting')}
					isRequired
					label={t('Muallif nomi')}
				/>

				<FormField
					name="subject_id"
					control={control}
					render={({ field }) => (
						<FormItem className="w-full">
							<FormLabel>{t('Fan')}</FormLabel>
							<FormControl>
								<ReactSelect
									inputId="subject-identifier"
									value={field.value ?? undefined}
									onChange={field.onChange}
									options={subjectOptions}
									isClearable={!coursePreset}
									isDisabled={!!coursePreset}
									isSearchable={true}
									placeholder={t('Fanni tanlang')}
								/>
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>

				<FormField
					control={control}
					name="is_open_for_all"
					render={({ field }) => (
						<FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
							<div className="space-y-1.5">
								<FormLabel>{t("Talabarga ham ko'rinsin")}</FormLabel>
								<FormDescription>
									{t("Ushbu resurs talaba boshqaruv panelida ham ko'rinishi kerakmi")}
								</FormDescription>
							</div>
							<FormControl>
								<Switch
									defaultChecked={field?.value}
									checked={field.value}
									onCheckedChange={field.onChange}
								/>
							</FormControl>
						</FormItem>
					)}
				/>

				<FormField
					control={control}
					name="is_downloadable"
					render={({ field }) => (
						<FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
							<div className="space-y-1.5">
								<FormLabel>{t('Yuklab olish')}</FormLabel>
								<FormDescription>
									{t('Talabalar ushbu resursni yuklab olishi mumkinmi?')}
								</FormDescription>
							</div>
							<FormControl>
								<Switch
									defaultChecked={field?.value}
									checked={field.value}
									onCheckedChange={field.onChange}
								/>
							</FormControl>
						</FormItem>
					)}
				/>

				<FormField
					control={control}
					name="make_ai_readable"
					render={({ field }) => (
						<FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
							<div className="flex items-center gap-1">
								<FormLabel>{t('Test yaratishda foydalaniladi')}</FormLabel>
								<HintCoverInfo
									suggestText={t(
										"Ushbu resurs matn  ko'rinishda ham saqlanadi va test yaratishda foydalanish mumkin bo'ladi. Ushbu funksiya tariff limiti doirasida hisoblanadi.",
									)}
								/>
							</div>
							<FormControl>
								<Switch
									defaultChecked={field?.value}
									checked={field.value}
									onCheckedChange={field.onChange}
								/>
							</FormControl>
						</FormItem>
					)}
				/>

				<FormField
					control={control}
					name="file_id"
					render={({ field }) => (
						<FormItem className="space-y-1">
							<FormLabel isRequired>{t("O'quv meteriali")}</FormLabel>
							<FormControl>
								<FileUploader
									onValueChange={field.onChange}
									file_identifier={field?.value as string}
									uploadedFileInfo={resource?.file}
									acceptFilesPlaceholder="PDF CV"
									accept={{
										'application/pdf': ['.pdf'],
									}}
									isDeletePermissionGranted={false}
								/>
							</FormControl>
						</FormItem>
					)}
				/>

				<FormField
					control={control}
					name="logo_id"
					render={({ field }) => (
						<FormItem className="space-y-1">
							<FormLabel>{t("O'quv meteriali muqovasi")}</FormLabel>
							<FormControl>
								<FileUploader
									onValueChange={(file) => {
										if (file) handleUploadLogo(file as File);
										else field.onChange(null);
									}}
									isDeletePermissionGranted={false}
									acceptFilesPlaceholder="JPG, JPEG, PNG"
									file_identifier={field?.value as string}
									uploadedFileInfo={resource?.logo}
									removeUploadedFile={() => {}}
									accept={{
										'image/*': ['.jpg', '.jpeg', '.png'],
									}}
								/>
							</FormControl>
							<FormDescription>
								{t("Ushbu o'quv meteriali muqovasi uchun rasm")}
							</FormDescription>
						</FormItem>
					)}
				/>

				<ResourceBranchSelector />
			</div>
			<CredenzaFooter className="sticky bottom-0 left-0 w-full bg-background border-t">
				<div className="flex w-full justify-center gap-4 p-4 align-middle  ">
					<CredenzaClose asChild>
						<Button disabled={isPending} type="button" variant="outline" full>
							{t('Bekor qilish')}
						</Button>
					</CredenzaClose>
					<Button
						className="w-full"
						type="submit"
						disabled={
							!formContext.formState.isValid || !formContext.formState.isDirty
						}
						loading={isPending || uploadFileStatus}
					>
						{t('Saqlash')}
					</Button>
				</div>
			</CredenzaFooter>
		</form>
	);
}
