import {
	Button,
	FormControl,
	FormField,
	FormInput,
	FormItem,
	FormLabel,
	FormMessage,
	MinimalTiptapEditor,
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@esm-front/shared-ui';
import { getDifficultyLevelOptions } from '@esm-front/shared/schema';
import { useTestContext } from '@esm-front/shared/hooks';
import {
	Headphones,
	ChevronDown,
	ChevronUp,
	Plus,
	Trash2,
} from 'lucide-react';
import { useState, memo, useCallback, useMemo } from 'react';
import { useFormContext, useFieldArray } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { IELTSTestFormSchemaType } from '@esm-front/shared/schema';

import { ListeningQuestionGroupCard } from './listening-question-group-card';

interface ListeningSectionCardProps {
	sectionIndex: number;
	remove: () => void;
}

function ListeningSectionCardComponent({
	sectionIndex,
	remove,
}: ListeningSectionCardProps) {
	const { t } = useTranslation();
	const { userData } = useTestContext();

	const form = useFormContext<IELTSTestFormSchemaType>();
	const { control } = form;

	// Check if this is a new section (no ID means it's just created)
	const sectionId = form.watch(`sections.${sectionIndex}.id`);
	const isNewSection = !sectionId;

	// Start expanded if it's a new section OR the first section
	const [isExpanded, setIsExpanded] = useState(
		isNewSection || sectionIndex === 0,
	);

	// State for controlled number inputs
	const [partNumberLocal, setPartNumberLocal] = useState<string>(() => {
		const value = form.getValues(`sections.${sectionIndex}.part_number`);
		return value?.toString() || '';
	});
	const [timeLimitLocal, setTimeLimitLocal] = useState<string>(() => {
		const value = form.getValues(`sections.${sectionIndex}.time_limit_minutes`);
		return value?.toString() || '';
	});

	// Manage question groups within this section
	const {
		fields: questionGroups,
		append,
		remove: removeGroup,
	} = useFieldArray({
		control,
		name: `sections.${sectionIndex}.question_groups`,
	});

	const addQuestionGroup = useCallback(() => {
		const maxOrderNumber = questionGroups.reduce((max, group) => {
			const currentOrderNumber = form.getValues(
				`sections.${sectionIndex}.question_groups.${questionGroups.indexOf(group)}.order_number`,
			);
			return Math.max(max, currentOrderNumber || 0);
		}, 0);

		let nextQuestionNumber = 1;
		if (questionGroups.length > 0) {
			const lastGroupIndex = questionGroups.length - 1;
			const lastEndNum = form.getValues(
				`sections.${sectionIndex}.question_groups.${lastGroupIndex}.question_number_end`,
			);
			if (lastEndNum !== undefined) {
				nextQuestionNumber = lastEndNum + 1;
			}
		}

		append({
			question_type: 'LISTENING_MULTIPLE_CHOICE_SINGLE' as const,
			question_number_start: nextQuestionNumber,
			question_number_end: nextQuestionNumber,
			instruction: '',
			points: 1,
			order_number: maxOrderNumber + 1,
			questions: [],
		});
	}, [questionGroups, form, sectionIndex, append]);

	const sectionTitle = form.watch(`sections.${sectionIndex}.title`);
	const partNumber = form.watch(`sections.${sectionIndex}.part_number`);

	// Memoize difficulty options
	const difficultyOptions = useMemo(() => getDifficultyLevelOptions(t), [t]);

	return (
		<div className="overflow-hidden rounded-lg border-2 border-green-200 bg-green-50">
			{/* Section Header */}
			<div className="flex items-center justify-between rounded-t-lg bg-green-100 p-4">
				<div className="flex items-center gap-3">
					<Headphones className="h-5 w-5 text-green-600" />
					<h3 className="font-semibold text-green-900">
						Part {partNumber}: {sectionTitle || t("Nomsiz bo'lim")}
					</h3>
				</div>
				<div className="flex items-center gap-2">
					<Button
						type="button"
						size="icon"
						variant="ghost"
						onClick={() => setIsExpanded(!isExpanded)}
						aria-label={isExpanded ? t('Yopish') : t('Ochish')}
					>
						{isExpanded ? (
							<ChevronUp className="h-4 w-4" />
						) : (
							<ChevronDown className="h-4 w-4" />
						)}
					</Button>
					<Button
						type="button"
						size="icon"
						variant="ghost"
						onClick={remove}
						aria-label={t("Bo'limni o'chirish")}
						className="text-red-600 hover:text-red-700"
					>
						<Trash2 className="h-4 w-4" />
					</Button>
				</div>
			</div>

			{/* Section Content */}
			{isExpanded && (
				<div className="space-y-4 bg-white p-6">
					{/* Section Metadata */}
					<div className="grid gap-4 md:grid-cols-2">
						<div className="space-y-2">
							<FormInput
								name={`sections.${sectionIndex}.title`}
								placeholder={t("Bo'lim nomini kiriting")}
								label={t("Bo'lim nomi")}
								control={control}
								isRequired
							/>
						</div>

						<FormField
							control={control}
							name={`sections.${sectionIndex}.part_number`}
							render={({ field: { value, onChange, ...field } }) => (
								<FormItem>
									<FormLabel>
										{t('Qism raqami')} <span className="text-red-500">*</span>
									</FormLabel>
									<FormControl>
										<input
											{...field}
											type="number"
											placeholder="1"
											value={partNumberLocal}
											onChange={(e) => {
												const newValue = e.target.value;
												setPartNumberLocal(newValue);
												if (newValue === '') {
													onChange(undefined);
												} else {
													const num = Number(newValue);
													if (!Number.isNaN(num)) {
														onChange(num);
													}
												}
											}}
											className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
					</div>

					<div className="grid gap-4 md:grid-cols-2">
						<FormField
							control={control}
							name={`sections.${sectionIndex}.time_limit_minutes`}
							render={({ field: { value, onChange, ...field } }) => (
								<FormItem>
									<FormLabel>
										{t('Vaqt chegarasi (daqiqa)')} <span className="text-red-500">*</span>
									</FormLabel>
									<FormControl>
										<input
											{...field}
											type="number"
											placeholder="10"
											value={timeLimitLocal}
											onChange={(e) => {
												const newValue = e.target.value;
												setTimeLimitLocal(newValue);
												if (newValue === '') {
													onChange(undefined);
												} else {
													const num = Number(newValue);
													if (!Number.isNaN(num)) {
														onChange(num);
													}
												}
											}}
											className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={control}
							name={`sections.${sectionIndex}.difficulty`}
							render={({ field }) => (
								<FormItem>
									<FormLabel>{t('Qiyinlik darajasi')}</FormLabel>
									<Select onValueChange={field.onChange} value={field.value}>
										<FormControl>
											<SelectTrigger>
												<SelectValue placeholder={t('Qiyinlik darajasini tanlang')} />
											</SelectTrigger>
										</FormControl>
										<SelectContent>
											{difficultyOptions.map((option) => (
												<SelectItem key={option.value} value={option.value}>
													{option.label}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
									<FormMessage />
								</FormItem>
							)}
						/>
					</div>


					{/* Instructions Content */}
					<div>
						<FormLabel className="mb-2 block">
							{t("Ko'rsatma va kontekst")} <span className="text-red-500">*</span>
						</FormLabel>
						<FormField
							control={control}
							name={`sections.${sectionIndex}.content`}
							render={({ field }) => (
								<FormItem>
									<FormControl>
										<MinimalTiptapEditor
											{...field}
											organizationId={userData?.active_org_id}
											className="min-h-48 w-full rounded-xl"
											editorContentClassName="overflow-auto h-full flex grow"
											placeholder={t(
												'Listening bo\'limi uchun ko\'rsatma va kontekst kiriting (masalan: "You will hear a conversation between two students...")',
											)}
											editorClassName="focus:outline-none px-5 py-4 h-full grow"
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
					</div>

					{/* Question Groups */}
					<div className="mt-6 space-y-4">
						<div className="flex items-center justify-between">
							<h4 className="font-semibold text-base">{t('Savol guruhlari')}</h4>
							<Button
								type="button"
								onClick={addQuestionGroup}
								variant="outline"
								size="sm"
							>
								<Plus className="mr-2 h-4 w-4" />
								{t("Guruh qo'shish")}
							</Button>
						</div>

						{questionGroups.length === 0 && (
							<div className="rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 p-6 text-center">
								<p className="mb-3 text-gray-600 text-sm">
									{t("Bu bo'limda hali savol guruhlari yo'q")}
								</p>
								<Button
									type="button"
									onClick={addQuestionGroup}
									variant="default"
									size="sm"
								>
									<Plus className="mr-2 h-4 w-4" />
									{t("Birinchi guruhni qo'shish")}
								</Button>
							</div>
						)}

						{questionGroups.map((group, groupIndex) => {
							const handleRemoveGroup = () => removeGroup(groupIndex);
							return (
								<ListeningQuestionGroupCard
									key={group.id}
									sectionIndex={sectionIndex}
									groupIndex={groupIndex}
									remove={handleRemoveGroup}
								/>
							);
						})}

						{/* Bottom Add Question Group Button */}
						{questionGroups.length > 0 && (
							<div className="flex justify-center pt-2">
								<Button
									type="button"
									onClick={addQuestionGroup}
									variant="outline"
									size="sm"
								>
									<Plus className="mr-2 h-4 w-4" />
									{t("Guruh qo'shish")}
								</Button>
							</div>
						)}
					</div>
				</div>
			)}
		</div>
	);
}

export const ListeningSectionCard = memo(ListeningSectionCardComponent);
