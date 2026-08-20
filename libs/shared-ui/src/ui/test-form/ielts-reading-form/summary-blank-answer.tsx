import { Button, Checkbox, FormLabel, Input } from '@esm-front/shared-ui';
import { Plus, X } from 'lucide-react';
import { useCallback } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

interface SummaryBlankAnswerProps {
	sectionIndex: number;
	groupIndex: number;
	questionIndex: number;
}

/**
 * Component for SUMMARY_COMPLETION questions where each question IS one blank.
 * Each question stores:
 * - correctAnswers: string[] - array of acceptable answers
 * - caseSensitive: boolean - whether to match case
 */
export function SummaryBlankAnswer({
	sectionIndex,
	groupIndex,
	questionIndex,
}: SummaryBlankAnswerProps) {
	const { t } = useTranslation();
	const {
		setValue,
		watch,
		formState: { errors },
	} = useFormContext();

	const basePath = `sections.${sectionIndex}.question_groups.${groupIndex}.questions.${questionIndex}`;

	const correctAnswers: string[] = watch(
		`${basePath}.question_config.correctAnswers` as any,
	) || [''];
	const caseSensitive: boolean =
		watch(`${basePath}.question_config.caseSensitive` as any) || false;

	// Get validation error
	const answersError = (errors as any)?.sections?.[sectionIndex]
		?.question_groups?.[groupIndex]?.questions?.[questionIndex]?.question_config
		?.correctAnswers?.message;

	// Add a new answer option
	const handleAddAnswer = useCallback(() => {
		setValue(`${basePath}.question_config.correctAnswers` as any, [
			...correctAnswers,
			'',
		]);
	}, [correctAnswers, basePath, setValue]);

	// Remove an answer option
	const handleRemoveAnswer = useCallback(
		(answerIndex: number) => {
			const filteredAnswers = correctAnswers.filter(
				(_: string, i: number) => i !== answerIndex,
			);
			setValue(
				`${basePath}.question_config.correctAnswers` as any,
				filteredAnswers.length > 0 ? filteredAnswers : [''],
			);
		},
		[correctAnswers, basePath, setValue],
	);

	// Update answer text
	const handleAnswerChange = useCallback(
		(answerIndex: number, value: string) => {
			const newAnswers = [...correctAnswers];
			newAnswers[answerIndex] = value;
			setValue(`${basePath}.question_config.correctAnswers` as any, newAnswers);
		},
		[correctAnswers, basePath, setValue],
	);

	// Toggle case sensitivity
	const handleCaseSensitiveChange = useCallback(
		(value: boolean) => {
			setValue(`${basePath}.question_config.caseSensitive` as any, value);
		},
		[basePath, setValue],
	);

	return (
		<div className="space-y-3">
			{/* Case Sensitive Toggle */}
			<div className="flex items-center space-x-2">
				<Checkbox
					id={`case-sensitive-${sectionIndex}-${groupIndex}-${questionIndex}`}
					checked={caseSensitive}
					onCheckedChange={(checked) =>
						handleCaseSensitiveChange(checked as boolean)
					}
				/>
				<label
					htmlFor={`case-sensitive-${sectionIndex}-${groupIndex}-${questionIndex}`}
					className="cursor-pointer text-xs leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
				>
					{t('Katta-kichik harflarni farqlash')}
				</label>
			</div>

			{/* Correct Answers */}
			<div className="space-y-2">
				<div className="flex items-center justify-between">
					<FormLabel className="text-xs">
						{t('Qabul qilinadigan javoblar')}
					</FormLabel>
					<Button
						type="button"
						onClick={handleAddAnswer}
						variant="ghost"
						size="sm"
						className="h-6"
					>
						<Plus className="mr-1 h-3 w-3" />
						{t("Javob qo'shish")}
					</Button>
				</div>

				{/* Validation Error */}
				{answersError && (
					<p className="text-xs text-red-500 font-medium">{answersError}</p>
				)}

				{correctAnswers.map((answer: string, answerIndex: number) => (
					<div key={answerIndex} className="flex items-center gap-2">
						<Input
							value={answer}
							onChange={(e) => handleAnswerChange(answerIndex, e.target.value)}
							placeholder={t("To'g'ri javobni kiriting")}
							className="h-8 text-xs"
						/>
						{correctAnswers.length > 1 && (
							<Button
								type="button"
								size="icon"
								variant="ghost"
								onClick={() => handleRemoveAnswer(answerIndex)}
								className="h-6 w-6 text-red-600 hover:text-red-700"
							>
								<X className="h-3 w-3" />
							</Button>
						)}
					</div>
				))}

				<p className="text-xs text-gray-500">
					{t(
						"Bir nechta to'g'ri javob bo'lishi mumkin (masalan: 'economy' va 'the economy')",
					)}
				</p>
			</div>
		</div>
	);
}
