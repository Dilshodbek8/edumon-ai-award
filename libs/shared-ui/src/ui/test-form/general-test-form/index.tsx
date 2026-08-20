import { Button } from '@esm-front/shared-ui';
import { Plus } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useFieldArray, useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import {
	type GeneralTestFormSchemaType,
	GeneralQuestionType,
} from '@esm-front/shared/schema';
import { TestFormSkeleton } from '../test-type-selector/test-form-skeleton';
import { GeneralQuestionCard } from './general-question-card';

interface GeneralTestFormProps {
	isLoadingTest?: boolean;
}

export default function GeneralTestForm({
	isLoadingTest = false,
}: GeneralTestFormProps) {
	const { t } = useTranslation();

	const form = useFormContext<GeneralTestFormSchemaType>();
	const {
		control,
		formState: { errors },
	} = form;

	const {
		fields: questions,
		append,
		remove,
	} = useFieldArray({
		control,
		name: 'questions',
	});

	// Auto-scroll to the first newly AI-generated question when a batch arrives.
	const listRef = useRef<HTMLDivElement>(null);
	const prevNewCount = useRef(0);
	const newCount = questions.filter(
		(q) => (q as { __isNew?: boolean }).__isNew,
	).length;

	const scrollToFirstNew = () => {
		listRef.current
			?.querySelector('[data-new-question="true"]')
			?.scrollIntoView({ behavior: 'smooth', block: 'start' });
	};

	useEffect(() => {
		if (newCount > prevNewCount.current) {
			requestAnimationFrame(scrollToFirstNew);
		}
		prevNewCount.current = newCount;
	}, [newCount]);

	const addQuestion = () => {
		append({
			question_number: questions.length + 1,
			question_text: '',
			question_type: GeneralQuestionType.SINGLE_CHOICE,
			points: 1,
			explanation: '',
			test_variants: [],
			tags: [],
		});
	};

	return (
		<div ref={listRef} className="space-y-4 border-t p-6">
			<div className="flex items-center justify-between">
				<h3 className="font-semibold text-base">{t('Savollar')}</h3>
				<Button
					type="button"
					onClick={addQuestion}
					variant="outline"
					size="sm"
					disabled={isLoadingTest}
				>
					<Plus className="mr-2 h-4 w-4" />
					{t("Savol qo'shish")}
				</Button>
			</div>

			{/* Questions Error */}
			{errors?.questions?.message && (
				<div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4">
					<span className="font-medium text-destructive text-sm">
						{errors.questions.message}
					</span>
				</div>
			)}

			{/* Newly generated, unsaved questions — count + jump-to */}
			{newCount > 0 && (
				<div className="flex items-center justify-between gap-3 rounded-lg border border-primary/30 bg-primary/5 px-4 py-2.5">
					<span className="text-primary text-sm">
						<span className="font-semibold">{newCount}</span>{' '}
						{t("ta yangi savol qo'shildi — saqlashni unutmang")}
					</span>
					<Button
						type="button"
						variant="ghost"
						size="sm"
						className="h-7 shrink-0 text-primary hover:text-primary"
						onClick={scrollToFirstNew}
					>
						{t("Ko'rish")}
					</Button>
				</div>
			)}

			{isLoadingTest ? (
				<TestFormSkeleton variant="general" />
			) : (
				<>
					{questions.length === 0 && (
						<div className="rounded-lg border-2 border-dashed border-border bg-muted/40 p-8 text-center">
							<p className="mb-4 text-muted-foreground">
								{t(
									"Hali savollar yo'q. Birinchi savolni qo'shish uchun yuqoridagi tugmani bosing.",
								)}
							</p>
							<Button type="button" onClick={addQuestion} variant="default">
								<Plus className="mr-2 h-4 w-4" />
								{t("Birinchi savolni qo'shish")}
							</Button>
						</div>
					)}

					{questions.map((question, index) => {
						const isNew = !!(question as { __isNew?: boolean }).__isNew;
						return (
							<div
								key={question.id}
								data-new-question={isNew ? 'true' : undefined}
								className={isNew ? 'scroll-mt-24' : undefined}
							>
								<GeneralQuestionCard
									questionIndex={index}
									remove={() => remove(index)}
									isNew={isNew}
								/>
							</div>
						);
					})}

					{/* Bottom Add Button */}
					{questions.length > 0 && (
						<div className="flex justify-center pt-2">
							<Button type="button" onClick={addQuestion} variant="outline" size="sm">
								<Plus className="mr-2 h-4 w-4" />
								{t("Savol qo'shish")}
							</Button>
						</div>
					)}
				</>
			)}
		</div>
	);
}
