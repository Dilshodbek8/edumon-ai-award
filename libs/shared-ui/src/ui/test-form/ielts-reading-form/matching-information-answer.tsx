import {
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@esm-front/shared-ui';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

interface MatchingInformationAnswerProps {
	sectionIndex: number;
	groupIndex: number;
	questionIndex: number;
}

/**
 * Component for MATCHING_INFORMATION questions.
 * Each question shows a dropdown to select the correct option (A, B, C, etc.)
 * from the shared_options list defined at the group level.
 */
export function MatchingInformationAnswer({
	sectionIndex,
	groupIndex,
	questionIndex,
}: MatchingInformationAnswerProps) {
	const { t } = useTranslation();
	const { control, watch } = useFormContext();

	// Get shared options from the group level
	const sharedOptions =
		watch(
			`sections.${sectionIndex}.question_groups.${groupIndex}.shared_options`,
		) || [];

	// Filter out options with empty optionKey to prevent Select validation errors
	const validOptions = sharedOptions.filter(
		(option: any) => option.optionKey && option.optionKey.trim() !== '',
	);

	return (
		<div className="space-y-3">
			<FormField
				control={control}
				name={`sections.${sectionIndex}.question_groups.${groupIndex}.questions.${questionIndex}.question_config.correctAnswer`}
				render={({ field }) => (
					<FormItem>
						<FormLabel className="text-xs">
							{t("To'g'ri javob")} <span className="text-red-500">*</span>
						</FormLabel>
						<Select onValueChange={field.onChange} value={field.value}>
							<FormControl>
								<SelectTrigger className="h-9 text-xs">
									<SelectValue placeholder={t('Variantni tanlang')} />
								</SelectTrigger>
							</FormControl>
							<SelectContent>
								{validOptions.map((option: any, index: number) => (
									<SelectItem key={index} value={option.optionKey}>
										{option.optionKey} - {option.optionText}
									</SelectItem>
								))}
								{validOptions.length === 0 && (
									<div className="p-2 text-center text-xs text-gray-500">
										{t("Avval guruh darajasida variantlar qo'shing")}
									</div>
								)}
							</SelectContent>
						</Select>
						<FormMessage />
					</FormItem>
				)}
			/>
		</div>
	);
}
