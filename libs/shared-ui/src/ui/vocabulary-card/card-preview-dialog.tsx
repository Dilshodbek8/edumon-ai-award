import { useMultilingualCardControllerGetCardById } from '@esm-front/shared';
import { BookOpen, Loader2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
	Sheet,
	SheetContent,
	SheetHeader,
	SheetTitle,
} from '../sheet';
import { ReviewModeCard } from './review-mode-card';
import { useVocabularyContext } from '@esm-front/shared/hooks';

interface CardPreviewDialogProps {
	cardId: string | null;
	open: boolean;
	onOpenChange: (open: boolean) => void;
}

export function CardPreviewDialog({
	cardId,
	open,
	onOpenChange,
}: CardPreviewDialogProps) {
	const { t } = useTranslation();
	const { creatorType, userData } = useVocabularyContext();

	const branchId =
		creatorType === 'CLIENT' ? userData?.active_branch_id : undefined;

	const { data: card, isLoading } = useMultilingualCardControllerGetCardById(
		cardId ?? '',
		{ branch_id: branchId },
		{
			query: {
				enabled: !!cardId && open,
				queryKey: ['/api/vocabulary/multilingual-cards', cardId, branchId],
			},
		},
	);

	return (
		<Sheet open={open} onOpenChange={onOpenChange}>
			<SheetContent side="right" className="w-full sm:max-w-md p-0 overflow-y-auto flex flex-col">
				<SheetHeader className="flex flex-row items-center gap-2 border-b px-5 py-3">
					<BookOpen className="h-4 w-4 text-primary" />
					<SheetTitle className="text-sm font-medium">
						{t("Kartochka ko'rish")}
					</SheetTitle>
				</SheetHeader>

				<div className="flex-1 flex items-center justify-center pb-6">
					{isLoading ? (
						<Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
					) : card ? (
						<ReviewModeCard
							card={card}
							onReview={() => {}}
							previewMode
						/>
					) : null}
				</div>
			</SheetContent>
		</Sheet>
	);
}
