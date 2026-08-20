import {
	Button,
	DialogClose,
	DialogFooter,
	FileUploader,
} from '@esm-front/shared-ui';
import { EXCEL_ACCEPT } from '@esm-front/shared/variables';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import {
	filterValidQuestionRows,
	parseExcelFile,
	transformatedQuestions,
} from './excelUtils';
import PreviewDialog from './preview-uploaded-dialog';
import type { TransformattedQuestions } from './transformRowsToQuestionPayload';
import UploadRequirementHeading from './upload-requirement-heading';

interface Props {
	isPending?: boolean;
	handleUpload: (questions: TransformattedQuestions[]) => void;
}

const UploadQuestions = ({ handleUpload, isPending }: Props) => {
	const { t } = useTranslation();
	const [questions, setQuestions] = useState<TransformattedQuestions[]>([]);
	const [showPreview, setShowPreview] = useState(false);

	const resetUpload = useCallback(() => {
		setQuestions([]);
		setShowPreview(false);
	}, []);

	const handleFileUpload = useCallback(
		async (file?: File) => {
			if (!file) return;

			try {
				resetUpload();
				const json = await parseExcelFile(file);
				if (json.length < 2)
					return toast.info(t("Excel faylda hech qanday ma'lumotlar mavjud emas"));

				const [...rows] = json;

				const filteredRows = filterValidQuestionRows(rows);
				const parsed = transformatedQuestions(filteredRows);

				if (parsed?.questions?.length) {
					setQuestions(parsed.questions);
					setShowPreview(true);
				}
			} catch {
				toast.error(t("Faylni o'qishda xatolik yuz berdi"));
			}
		},
		[resetUpload, t],
	);

	const handleRemoveQuestion = useCallback((index: number) => {
		setQuestions((prev) => {
			if (prev.length === 1) setShowPreview(false);
			return prev.filter((_, i) => i !== index);
		});
	}, []);

	return (
		<div className="space-y-4">
			<div className="max-h-[400px] overflow-y-auto">
				{/* Upload form */}
				{questions.length === 0 && (
					<div className="flex flex-col gap-2">
						<UploadRequirementHeading />
						<FileUploader
							accept={EXCEL_ACCEPT}
							acceptFilesPlaceholder={t(
								'Faqat CSV, XLS, XLSX formatlarida fayl tanlang',
							)}
							onValueChange={handleFileUpload}
						/>
					</div>
				)}

				{/* Preview trigger */}
				{questions.length > 0 && (
					<div className="flex justify-end">
						<Button
							variant="ghost"
							onClick={() => setShowPreview(true)}
							className="text-sm underline text-primary"
						>
							{t("Yuklangan savollarni ko'rish")}
						</Button>
					</div>
				)}
			</div>

			{/* Preview Modal */}
			<PreviewDialog
				open={showPreview}
				onClose={() => setShowPreview(false)}
				questions={questions}
				onRemoveQuestion={handleRemoveQuestion}
				onReset={resetUpload}
			/>

			{/* Dialog footer */}
			<DialogFooter className="pt-4">
				<DialogClose asChild>
					<Button variant="outline">{t('Bekor qilish')}</Button>
				</DialogClose>
				<Button
					loading={isPending}
					type="button"
					disabled={questions.length === 0}
					onClick={() => handleUpload(questions)}
				>
					{t('Yuklash')}
				</Button>
			</DialogFooter>
		</div>
	);
};

export default UploadQuestions;
