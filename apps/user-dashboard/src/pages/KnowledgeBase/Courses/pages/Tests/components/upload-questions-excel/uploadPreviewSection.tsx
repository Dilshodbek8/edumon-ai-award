import { Button } from '@esm-front/shared-ui';
import { FileUp, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { TransformattedQuestions } from './transformRowsToQuestionPayload';
import UploadedQuestionsView from './uploaded-questions-view';

interface Props {
	questions: TransformattedQuestions[];
	onClose: () => void;
	onReset: () => void;
	onRemoveQuestion: (index: number) => void;
}

const UploadPreviewSection = ({
	questions,
	onClose,
	onReset,
	onRemoveQuestion,
}: Props) => {
	const { t } = useTranslation();

	return (
		<div className="border rounded-md p-4 shadow-inner space-y-2 w-full">
			<div className="max-h-96 overflow-y-auto overflow-x-auto w-full">
				<UploadedQuestionsView
					removeQuestion={onRemoveQuestion}
					questions={questions}
				/>
				<div className="flex justify-end items-center gap-2 mt-3">
					<Button onClick={onReset} variant="ghost">
						<FileUp className="w-4 h-4 mr-2" />
						{t('Boshqa fayl yuklash')}
					</Button>
					<Button
						onClick={onClose}
						variant="ghost"
						className="text-muted-foreground"
						disabled={questions.length === 0}
					>
						<X className="w-4 h-4 mr-2" />
						{t('Yopish')}
					</Button>
				</div>
			</div>
		</div>
	);
};

export default UploadPreviewSection;
