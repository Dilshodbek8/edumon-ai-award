import type { DeckResponseDto, LanguageResponseDto } from '@esm-front/shared';
import { Button } from '../button';
import { useBatchCardSubmit } from '@esm-front/shared/hooks';
import type {
	BatchCardFormSchemaType,
	SingleCardSchemaType,
} from '@esm-front/shared/schema';
import { Plus, Save } from 'lucide-react';
import { useEffect } from 'react';
import type {
	FieldArrayWithId,
	UseFieldArrayAppend,
	UseFieldArrayRemove,
} from 'react-hook-form';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { BatchCardItem } from './batch-card-item';
import { CommonSettingsCard } from './common-settings-card';

interface ManualCreateTabProps {
	languages: LanguageResponseDto[];
	decks: DeckResponseDto[];
	fields: FieldArrayWithId<BatchCardFormSchemaType, 'cards', 'id'>[];
	append: UseFieldArrayAppend<BatchCardFormSchemaType, 'cards'>;
	remove: UseFieldArrayRemove;
}

export function ManualCreateTab({
	languages,
	decks,
	fields,
	append,
	remove,
}: ManualCreateTabProps) {
	const { t } = useTranslation();
	const {
		handleSubmit,
		formState: { isValid, isDirty },
	} = useFormContext<BatchCardFormSchemaType>();

	const { onSubmit, isPending, cleanupUploadedFiles } = useBatchCardSubmit();

	// Cleanup uploaded files when component unmounts (user navigates away without saving)
	useEffect(() => {
		return () => {
			// Run cleanup in background when component unmounts
			cleanupUploadedFiles();
		};
	}, [cleanupUploadedFiles]);

	const handleAddCard = () => {
		const emptyCard: SingleCardSchemaType = {
			source_text: '',
			target_text: '',
			source_pronunciation: '',
			target_pronunciation: '',
			word_type: '',
			source_definition: '',
			target_definition: '',
			examples: [],
			target_synonyms: [],
			source_audio: undefined,
			target_audio: undefined,
			image: undefined,
			is_from_database: false,
		};
		append(emptyCard);
	};

	return (
		<form onSubmit={handleSubmit(onSubmit)} className="flex h-full flex-col">
			{/* Scrollable Content */}
			<div className="flex-1 space-y-6 overflow-y-auto pb-4">
				{/* Common Settings Card */}
				<CommonSettingsCard languages={languages} decks={decks} />

				{/* Cards List */}
				<div className="space-y-4">
					<div className="flex items-center justify-between">
						<h2 className="text-lg font-medium">
							{t('Kartochkalar')} ({fields.length})
						</h2>
					</div>

					<div className="grid gap-4">
						{fields.map((field, index) => (
							<BatchCardItem
								key={field.id}
								index={index}
								onRemove={() => remove(index)}
								canRemove={fields.length > 1}
							/>
						))}
					</div>
				</div>
			</div>

			{/* Fixed Bottom Action Bar */}
			<div className="flex-shrink-0 border-t bg-background py-4">
				<div className="flex justify-end gap-4">
					<Button type="button" variant="outline" onClick={handleAddCard}>
						<Plus className="mr-2 h-4 w-4" />
						{t("Yana kartochka qo'shish")}
					</Button>
					<Button
						type="submit"
						disabled={!isValid || !isDirty || isPending}
						loading={isPending}
					>
						<Save className="mr-2 h-4 w-4" />
						{t('Barchasini saqlash')} ({fields.length})
					</Button>
				</div>
			</div>
		</form>
	);
}
