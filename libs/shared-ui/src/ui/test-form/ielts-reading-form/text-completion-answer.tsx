import { Button, Checkbox, FormLabel, Input } from '@esm-front/shared-ui';
import { Plus, X } from 'lucide-react';
import { useCallback } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

interface BlankConfig {
	id: string;
	position: number;
	correctAnswers: string[];
	caseSensitive: boolean;
}

interface TextCompletionAnswerProps {
	sectionIndex: number;
	groupIndex: number;
	questionIndex: number;
}

/**
 * Unified component for text completion question types:
 * - FILL_IN_BLANK (General tests)
 * - READING_SUMMARY_COMPLETION (IELTS)
 * - READING_SENTENCE_COMPLETION (IELTS)
 * - READING_NOTE_COMPLETION (IELTS)
 * - etc.
 *
 * Each question can have multiple blanks, and each blank can have
 * multiple acceptable answers with per-blank case sensitivity.
 */
export function TextCompletionAnswer({
	sectionIndex,
	groupIndex,
	questionIndex,
}: TextCompletionAnswerProps) {
	const { t } = useTranslation();
	const {
		setValue,
		watch,
		formState: { errors },
	} = useFormContext();

	const basePath = `sections.${sectionIndex}.question_groups.${groupIndex}.questions.${questionIndex}`;

	const blanks: BlankConfig[] =
		watch(`${basePath}.question_config.blanks` as any) || [];

	// Get validation error for blanks
	const blanksError = (errors as any)?.sections?.[sectionIndex]
		?.question_groups?.[groupIndex]?.questions?.[questionIndex]?.question_config
		?.blanks?.message;

	// Add a new blank
	const handleAddBlank = useCallback(() => {
		const newBlank: BlankConfig = {
			id: `blank-${blanks.length + 1}`,
			position: blanks.length,
			correctAnswers: [''],
			caseSensitive: false,
		};
		setValue(`${basePath}.question_config.blanks` as any, [...blanks, newBlank]);
	}, [blanks, basePath, setValue]);

	// Remove a blank
	const handleRemoveBlank = useCallback(
		(blankIndex: number) => {
			const newBlanks = blanks
				.filter((_: BlankConfig, i: number) => i !== blankIndex)
				.map((blank: BlankConfig, idx: number) => ({
					...blank,
					id: `blank-${idx + 1}`,
					position: idx,
				}));
			setValue(`${basePath}.question_config.blanks` as any, newBlanks);
		},
		[blanks, basePath, setValue],
	);

	// Add answer to a specific blank
	const handleAddAnswer = useCallback(
		(blankIndex: number) => {
			const newBlanks = [...blanks];
			newBlanks[blankIndex] = {
				...newBlanks[blankIndex],
				correctAnswers: [...newBlanks[blankIndex].correctAnswers, ''],
			};
			setValue(`${basePath}.question_config.blanks` as any, newBlanks);
		},
		[blanks, basePath, setValue],
	);

	// Remove answer from a specific blank
	const handleRemoveAnswer = useCallback(
		(blankIndex: number, answerIndex: number) => {
			const newBlanks = [...blanks];
			const filteredAnswers = newBlanks[blankIndex].correctAnswers.filter(
				(_: string, i: number) => i !== answerIndex,
			);
			newBlanks[blankIndex] = {
				...newBlanks[blankIndex],
				correctAnswers: filteredAnswers.length > 0 ? filteredAnswers : [''],
			};
			setValue(`${basePath}.question_config.blanks` as any, newBlanks);
		},
		[blanks, basePath, setValue],
	);

	// Update answer text
	const handleAnswerChange = useCallback(
		(blankIndex: number, answerIndex: number, value: string) => {
			const newBlanks = [...blanks];
			const newAnswers = [...newBlanks[blankIndex].correctAnswers];
			newAnswers[answerIndex] = value;
			newBlanks[blankIndex] = {
				...newBlanks[blankIndex],
				correctAnswers: newAnswers,
			};
			setValue(`${basePath}.question_config.blanks` as any, newBlanks);
		},
		[blanks, basePath, setValue],
	);

	// Toggle case sensitivity for a blank
	const handleCaseSensitiveChange = useCallback(
		(blankIndex: number, value: boolean) => {
			const newBlanks = [...blanks];
			newBlanks[blankIndex] = {
				...newBlanks[blankIndex],
				caseSensitive: value,
			};
			setValue(`${basePath}.question_config.blanks` as any, newBlanks);
		},
		[blanks, basePath, setValue],
	);

	return (
		<div className="space-y-4">
			<div className="flex items-center justify-between">
				<FormLabel className="text-xs">
					{t("Bo'sh joylar va to'g'ri javoblar")}
				</FormLabel>
				<Button
					type="button"
					onClick={handleAddBlank}
					variant="outline"
					size="sm"
					className="h-7"
				>
					<Plus className="mr-1 h-3 w-3" />
					{t("Bo'sh joy qo'shish")}
				</Button>
			</div>

			{/* Empty State */}
			{blanks.length === 0 && (
				<div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 p-4 text-center">
					<p className="mb-2 text-gray-600 text-xs">{t("Hali bo'sh joylar yo'q")}</p>
					<Button
						type="button"
						onClick={handleAddBlank}
						variant="default"
						size="sm"
						className="h-7"
					>
						<Plus className="mr-1 h-3 w-3" />
						{t("Birinchi bo'sh joyni qo'shish")}
					</Button>
				</div>
			)}

			{/* Validation Error */}
			{blanksError && (
				<p className="text-xs text-red-500 font-medium">{blanksError}</p>
			)}

			{/* Blanks List */}
			{blanks.map((blank: BlankConfig, blankIndex: number) => (
				<div
					key={blank.id || blankIndex}
					className="rounded-lg border bg-white p-3"
				>
					<div className="mb-3 flex items-center justify-between">
						<h6 className="font-medium text-xs">
							{t("Bo'sh joy")} #{blankIndex + 1}
						</h6>
						<Button
							type="button"
							size="icon"
							variant="ghost"
							onClick={() => handleRemoveBlank(blankIndex)}
							className="h-6 w-6 text-red-600 hover:text-red-700"
						>
							<X className="h-3 w-3" />
						</Button>
					</div>

					{/* Case Sensitive Toggle */}
					<div className="mb-3 flex items-center space-x-2">
						<Checkbox
							id={`case-sensitive-${sectionIndex}-${groupIndex}-${questionIndex}-${blankIndex}`}
							checked={blank.caseSensitive}
							onCheckedChange={(checked) =>
								handleCaseSensitiveChange(blankIndex, checked as boolean)
							}
						/>
						<label
							htmlFor={`case-sensitive-${sectionIndex}-${groupIndex}-${questionIndex}-${blankIndex}`}
							className="cursor-pointer text-xs leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
						>
							{t('Katta-kichik harflarni farqlash')}
						</label>
					</div>

					{/* Correct Answers */}
					<div className="space-y-2">
						<div className="flex items-center justify-between">
							<label className="text-xs font-medium">{t("To'g'ri javoblar")}</label>
							<Button
								type="button"
								onClick={() => handleAddAnswer(blankIndex)}
								variant="ghost"
								size="sm"
								className="h-6"
							>
								<Plus className="mr-1 h-3 w-3" />
								{t("Javob qo'shish")}
							</Button>
						</div>

						{blank.correctAnswers.map((answer: string, answerIndex: number) => (
							<div key={answerIndex} className="flex items-center gap-2">
								<Input
									value={answer}
									onChange={(e) =>
										handleAnswerChange(blankIndex, answerIndex, e.target.value)
									}
									placeholder={t("To'g'ri javobni kiriting")}
									className="h-8 text-xs"
								/>
								{blank.correctAnswers.length > 1 && (
									<Button
										type="button"
										size="icon"
										variant="ghost"
										onClick={() => handleRemoveAnswer(blankIndex, answerIndex)}
										className="h-6 w-6 text-red-600 hover:text-red-700"
									>
										<X className="h-3 w-3" />
									</Button>
								)}
							</div>
						))}
					</div>
				</div>
			))}

			{/* Bottom Add Blank Button */}
			{blanks.length > 0 && (
				<div className="flex justify-center pt-2">
					<Button
						type="button"
						onClick={handleAddBlank}
						variant="outline"
						size="sm"
						className="h-7"
					>
						<Plus className="mr-1 h-3 w-3" />
						{t("Bo'sh joy qo'shish")}
					</Button>
				</div>
			)}
		</div>
	);
}
