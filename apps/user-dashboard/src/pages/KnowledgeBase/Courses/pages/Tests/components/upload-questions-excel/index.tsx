import { handleApiError, useTestControllerCreate } from '@esm-front/shared';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	Form,
} from '@esm-front/shared-ui';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import type { Dispatch, SetStateAction } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import useUserStore from '../../../../../../../store/useUserDataStore';
import { questionsFormSchema, type TQuestionsFormSchema } from '../../schema';
import DownloadQuestionsExcelTemplate from './download-questions-template';
import type { TransformattedQuestions } from './transformRowsToQuestionPayload';
import UploadQuestions from './upload-questions';
import UploadQuestionsForm from './upload-questions-form';

interface Props {
	isOpen: boolean;
	setIsOpen: Dispatch<SetStateAction<boolean>>;
}

export default function UploadQuestionsExcel({ isOpen, setIsOpen }: Props) {
	const { t } = useTranslation();
	const userStore = useUserStore();
	const queryClient = useQueryClient();

	const form = useForm<TQuestionsFormSchema>({
		resolver: zodResolver(questionsFormSchema()),
		mode: 'onChange',
		defaultValues: {
			name: '',
			course_id: '',
		},
	});

	const { mutateAsync: createTest, isPending } = useTestControllerCreate({
		mutation: {
			onSuccess: () => {
				setIsOpen(false);
				toast.success(t('Savollar muvaffaqiyatli yuklandi'));
				queryClient.invalidateQueries({ queryKey: ['test'] });
				form.reset();
			},
			onError: (err) => handleApiError(err),
		},
	});

	const fields = useWatch<TQuestionsFormSchema>({
		control: form.control,
	});

	function handleUpload(questions: TransformattedQuestions[]) {
		if (!userStore.userData?.active_branch_id) return;

		if (!fields?.name) {
			toast.error(t('Test nomini kiriting'));
			form.setError('name', {
				type: 'manual',
				message: t('Test nomini kiriting'),
			});
			return;
		}

		if (!fields?.course_id) {
			toast.error(t('Kursni tanlang'));
			form.setError('course_id', {
				type: 'manual',
				message: t('Kursni tanlang'),
			});
			return;
		}

		createTest({
			data: {
				branch_id: userStore.userData.active_branch_id,
				course_id: fields?.course_id,
				name: fields?.name,
				questions: questions.map((q) => ({
					...q,
					photo_id: null,
				})) as any,
			},
		});
	}

	return (
		<Dialog open={isOpen} onOpenChange={setIsOpen}>
			<DialogContent className="lg:max-w-2xl w-full overflow-x-hidden px-0">
				<DialogHeader className="px-4">
					<DialogTitle className="text-base sm:text-lg">
						{t('Savollarni exel orqali dasturga yuklash')}
					</DialogTitle>
					<DialogDescription className="text-sm text-muted-foreground">
						{t(
							"Ushbu bo'limdan exel shablonni yuklab olinshingiz va dasturga yuklashingiz mumkun",
						)}
					</DialogDescription>
				</DialogHeader>

				<div className="space-y-4 overflow-x-hidden px-4">
					<DownloadQuestionsExcelTemplate />
					<Form {...form}>
						<div className="space-y-4">
							<UploadQuestionsForm />
							<UploadQuestions handleUpload={handleUpload} isPending={isPending} />
						</div>
					</Form>
				</div>
			</DialogContent>
		</Dialog>
	);
}
