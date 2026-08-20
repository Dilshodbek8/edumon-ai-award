import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from '@esm-front/shared-ui';
import { useTranslation } from 'react-i18next';
import type { TransformattedQuestions } from './transformRowsToQuestionPayload';
import UploadPreviewSection from './uploadPreviewSection';

interface Props {
	open: boolean;
	onClose: () => void;
	questions: TransformattedQuestions[];
	onRemoveQuestion: (index: number) => void;
	onReset: () => void;
}

const PreviewDialog = ({
	open,
	onClose,
	questions,
	onRemoveQuestion,
	onReset,
}: Props) => {
	const { t } = useTranslation();
	return (
		<Dialog open={open} onOpenChange={onClose}>
			<DialogContent className="max-w-7xl max-h-[90vh] overflow-y-auto">
				<DialogHeader>
					<DialogTitle>{t("Yuklangan savollarni ko'rish")}</DialogTitle>
				</DialogHeader>
				<div className="pt-4">
					<UploadPreviewSection
						onRemoveQuestion={onRemoveQuestion}
						questions={questions}
						onClose={onClose}
						onReset={onReset}
					/>
				</div>
			</DialogContent>
		</Dialog>
	);
};

export default PreviewDialog;
