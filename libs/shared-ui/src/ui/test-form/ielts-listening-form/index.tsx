import { Button, FileUploader } from '@esm-front/shared-ui';
import { Plus } from 'lucide-react';
import { useFormContext, useFieldArray, Controller } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useCallback, useState, useMemo } from 'react';
import {
	useFileControllerUploadFile,
	handleApiError,
} from '@esm-front/shared';
import { useTestContext } from '@esm-front/shared/hooks';
import type { IELTSTestFormSchemaType } from '@esm-front/shared/schema';
import { ListeningSectionCard } from './listening-section-card';
import { TestFormSkeleton } from '../test-type-selector/test-form-skeleton';

interface IELTSListeningFormProps {
	isPending?: boolean;
	isLoadingTest?: boolean;
}

export default function IELTSListeningForm({
	isPending = false,
	isLoadingTest = false,
}: IELTSListeningFormProps) {
	const { t } = useTranslation();
	const { userData, readOnly } = useTestContext();

	const form = useFormContext<IELTSTestFormSchemaType>();
	const {
		control,
		formState: { errors },
	} = form;

	// Audio file upload state
	const [isUploadingAudio, setIsUploadingAudio] = useState(false);
	const uploadMutation = useFileControllerUploadFile();

	// Get audio file value
	const audioFileId = form.watch('audio_file_id');

	// Transform file object to UploadedFileInfoProps format
	const uploadedFileInfo = useMemo(() => {
		if (typeof audioFileId === 'object' && audioFileId?.original_name) {
			return {
				id: audioFileId.id,
				original_name: audioFileId.original_name,
				url: audioFileId.url,
				size: audioFileId.size,
				mime_type: audioFileId.mime_type,
				created_at:
					typeof audioFileId.created_at === 'string'
						? audioFileId.created_at
						: audioFileId.created_at?.toISOString(),
			};
		}
		return undefined;
	}, [audioFileId]);

	// Handle audio file upload
	const handleAudioUpload = useCallback(
		(file: File | undefined) => {
			if (!file) return;

			// Clear any previous errors when starting a new upload
			form.clearErrors('audio_file_id');
			setIsUploadingAudio(true);

			uploadMutation.mutate(
				{
					data: {
						file: file,
						org_id: userData?.active_org_id as string,
					},
				},
				{
					onSuccess: (response: any) => {
						// Response contains the file ID
						const fileId = response?.path || response?.id;
						if (fileId) {
							form.setValue('audio_file_id', fileId);
							form.clearErrors('audio_file_id');
						}
						setIsUploadingAudio(false);
					},
					onError: (error: any) => {
						// Clear the file from the form on error
						form.setValue('audio_file_id', '');

						// Display backend error message under the file uploader
						const backendMessage =
							error?.response?.data?.message || error?.message || 'Upload failed';

						form.setError('audio_file_id', {
							type: 'manual',
							message: backendMessage,
						});

						// Also show toast notification
						handleApiError(error);
						setIsUploadingAudio(false);
					},
				},
			);
		},
		[uploadMutation, form, userData?.active_org_id],
	);

	// Handle audio file deletion
	const handleAudioDelete = useCallback(() => {
		form.setValue('audio_file_id', '');
		form.clearErrors('audio_file_id');
	}, [form]);

	// Manage sections array
	const {
		fields: sections,
		append,
		remove,
	} = useFieldArray({
		control,
		name: 'sections',
	});

	const addSection = useCallback(() => {
		// Calculate the next available question number across all sections
		let nextQuestionNumber = 1;

		sections.forEach((_, sectionIndex) => {
			const groups =
				form.getValues(`sections.${sectionIndex}.question_groups`) || [];
			groups.forEach((_, groupIndex) => {
				const endNum = form.getValues(
					`sections.${sectionIndex}.question_groups.${groupIndex}.question_number_end`,
				);
				if (endNum !== undefined && endNum >= nextQuestionNumber) {
					nextQuestionNumber = endNum + 1;
				}
			});
		});

		append({
			title: '',
			part_number: sections.length + 1,
			skill_type: 'LISTENING',
			content: '',
			// audio_file_id moved to test level - no longer at section level
			time_limit_minutes: 10,
			difficulty: 'MEDIUM' as const,
			question_groups: [
				{
					question_type: 'LISTENING_MULTIPLE_CHOICE_SINGLE' as any,
					question_number_start: nextQuestionNumber,
					question_number_end: nextQuestionNumber,
					instruction: '',
					points: 1,
					order_number: 1,
					shared_options: [],
					questions: [],
				},
			],
		});
	}, [append, sections, form]);

	return (
		<div className="container mx-auto w-full max-w-4xl py-6 pb-28">
			<div className="space-y-4">
				{/* Test-level Audio Upload for Listening */}
				<div className="rounded-lg border-2 border-blue-200 bg-blue-50 p-6 shadow-sm">
					<div className="space-y-4">
						<div>
							<h3 className="font-semibold text-lg mb-2 text-blue-900">
								{t('Audio fayl')} <span className="text-red-500">*</span>
							</h3>
							<p className="text-sm text-blue-700 mb-4">
								{t(
									'Listening testining umumiy audio faylini yuklang. Bu audio butun test uchun ishlatiladi.',
								)}
							</p>
						</div>

						<Controller
							control={control}
							name="audio_file_id"
							render={({ field }) => (
								<FileUploader
									accept={{ 'audio/*': ['.mp3', '.wav', '.ogg', '.m4a'] }}
									acceptFilesPlaceholder="MP3, WAV, OGG yoki M4A (max 50MB)"
									uploadedFileInfo={uploadedFileInfo}
									file_identifier={
										typeof field.value === 'object' && field.value?.id
											? field.value.id
											: (field.value as string)
									}
									onValueChange={handleAudioUpload}
									isDeletePermissionGranted={!!field.value}
									onDeleteSuccess={handleAudioDelete}
									disabled={isUploadingAudio}
									maxSize={50 * 1024 * 1024}
									uploadTriggerElement={
										<div className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-blue-300 bg-white p-6 transition-colors hover:border-blue-400 hover:bg-blue-50">
											<Plus className="mb-2 h-8 w-8 text-blue-500" />
											<p className="text-sm font-medium text-blue-700">
												{isUploadingAudio
													? t('Yuklanmoqda...')
													: audioFileId
														? t('Audio faylni almashtirish')
														: t('Audio fayl yuklash uchun bosing')}
											</p>
											<p className="mt-1 text-xs text-gray-500">
												MP3, WAV, OGG yoki M4A (max 50MB)
											</p>
										</div>
									}
								/>
							)}
						/>
						{errors?.audio_file_id?.message && (
							<p className="text-sm font-medium text-red-600">
								{errors.audio_file_id.message}
							</p>
						)}
					</div>
				</div>

				{/* Sections Error */}
				{errors?.sections?.message && (
					<div className="rounded-lg border border-red-200 bg-red-50 p-4">
						<span className="font-medium text-red-600 text-sm">
							{errors.sections.message}
						</span>
					</div>
				)}

				{/* Sections List */}
				<div className="space-y-4">
					<div className="flex items-center justify-between">
						<h3 className="font-semibold text-lg">{t('Test qismlari')} (Parts)</h3>
						<Button
							type="button"
							onClick={addSection}
							variant="outline"
							size="sm"
							disabled={sections.length >= 4 || isLoadingTest}
						>
							<Plus className="mr-2 h-4 w-4" />
							{t("Bo'lim qo'shish")}
						</Button>
					</div>

					{isLoadingTest ? (
						<TestFormSkeleton variant="ielts" />
					) : (
						<>
							{sections.length === 0 && (
								<div className="rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 p-8 text-center">
									<p className="mb-4 text-gray-600">
										{t(
											"Hali bo'limlar yo'q. Birinchi bo'limni qo'shish uchun yuqoridagi tugmani bosing.",
										)}
									</p>
									<Button type="button" onClick={addSection} variant="default">
										<Plus className="mr-2 h-4 w-4" />
										{t("Birinchi bo'limni qo'shish")}
									</Button>
								</div>
							)}

							{sections.map((section, index) => {
								const handleRemoveSection = () => remove(index);
								return (
									<ListeningSectionCard
										key={section.id}
										sectionIndex={index}
										remove={handleRemoveSection}
									/>
								);
							})}

							{/* Bottom Add Section Button */}
							{sections.length > 0 && sections.length < 4 && (
								<div className="flex justify-center pt-2">
									<Button type="button" onClick={addSection} variant="outline" size="sm">
										<Plus className="mr-2 h-4 w-4" />
										{t("Bo'lim qo'shish")}
									</Button>
								</div>
							)}
						</>
					)}
				</div>

				{/* Submit Buttons */}
				{!readOnly && (
					<div className="fixed bottom-0 left-0 right-0 z-10 flex h-16 items-center justify-end gap-4 border-t bg-background px-6">
						<Button
							variant="outline"
							type="button"
							onClick={() => form.reset()}
							className="rounded-lg shadow-none hover:bg-background"
						>
							{t('Bekor qilish')}
						</Button>
						<Button
							type="submit"
							className="rounded-lg"
							disabled={isPending || isLoadingTest}
						>
							{isPending ? t('Saqlanmoqda...') : t('Saqlash')}
						</Button>
					</div>
				)}
			</div>
		</div>
	);
}
