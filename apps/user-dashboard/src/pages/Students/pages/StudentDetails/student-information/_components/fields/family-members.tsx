import { ParentType } from '@esm-front/shared';
import {
	Button,
	DynamicTooltip,
	FormControl,
	FormField,
	FormInput,
	FormItem,
	FormMessage,
	PhoneInput,
	ReactSelect,
} from '@esm-front/shared-ui';
import { relationsOptions } from '@esm-front/shared/variables';
import { MessageSquare, Plus, Trash2, UserRound } from 'lucide-react';
import { useState } from 'react';
import { useFieldArray, useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useStudentStore } from '../../../store/student-store';
import type { FormSchemaType } from '../../schema';
import { SendParentMessageModal } from '../send-parent-message-modal';

const MAX_PARENTS = 2;

const relationTheme: Record<
	string,
	{ ring: string; bg: string; text: string; dot: string }
> = {
	MOTHER: {
		ring: 'ring-rose-200 dark:ring-rose-500/30',
		bg: 'bg-rose-50 dark:bg-rose-500/10',
		text: 'text-rose-600 dark:text-rose-300',
		dot: 'bg-rose-500',
	},
	FATHER: {
		ring: 'ring-sky-200 dark:ring-sky-500/30',
		bg: 'bg-sky-50 dark:bg-sky-500/10',
		text: 'text-sky-600 dark:text-sky-300',
		dot: 'bg-sky-500',
	},
	DEFAULT: {
		ring: 'ring-border',
		bg: 'bg-muted',
		text: 'text-muted-foreground',
		dot: 'bg-muted-foreground',
	},
};

const FieldLabel = ({ children }: { children: React.ReactNode }) => (
	<span className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
		{children}
	</span>
);

export const FamilyMembers = () => {
	const { t } = useTranslation();
	const { control, watch } = useFormContext<FormSchemaType>();
	const { student } = useStudentStore();

	const { fields, append, remove } = useFieldArray({
		control: control,
		name: 'parent',
	});

	const {
		formState: { errors },
	} = useFormContext<FormSchemaType>();

	const watchedParents = watch('parent') || [];
	const atLimit = fields.length >= MAX_PARENTS;

	const [messageTargetParentId, setMessageTargetParentId] = useState<
		string | null
	>(null);

	// Resolve the parent.id for a given form row. The form schema doesn't
	// bind `id`, so we look it up from `student.parent` (the backend response)
	// by phone_number. Rows that were just `append`-ed and not yet saved
	// have no matching backend record, so the message button stays disabled.
	const resolveParentId = (index: number): string | undefined => {
		const phone = watchedParents[index]?.phone_number;
		if (!phone) return undefined;
		const backendParents = Array.isArray(student?.parent)
			? (student?.parent as Array<{ id?: string; phone_number?: string }>)
			: [];
		return backendParents.find((p) => p.phone_number === phone)?.id;
	};

	const messageTargetMeta = (() => {
		if (!messageTargetParentId) return null;
		const idx = fields.findIndex(
			(_, i) => resolveParentId(i) === messageTargetParentId,
		);
		const row = idx >= 0 ? watchedParents[idx] : undefined;
		const parentName = [row?.first_name, row?.last_name]
			.filter(Boolean)
			.join(' ')
			.trim();
		const studentName = [student?.first_name, student?.last_name]
			.filter(Boolean)
			.join(' ')
			.trim();
		return { parentName, studentName };
	})();

	return (
		<div className="flex w-full flex-col gap-4">
			{fields.map((field, index) => {
				const currentType =
					(watchedParents[index]?.type as string | undefined) ?? 'DEFAULT';
				const theme = relationTheme[currentType] ?? relationTheme.DEFAULT;
				const rootError = errors?.parent?.[index]?.root?.message;

				return (
					<div
						key={field.id}
						className="group relative overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm transition-all hover:shadow-md"
					>
						<div
							className={`flex items-center gap-3 border-b border-border/60 px-4 py-3 ${theme.bg}`}
						>
							<div
								className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-background ring-1 ${theme.ring} ${theme.text}`}
							>
								<UserRound className="h-5 w-5" strokeWidth={2.25} />
							</div>
							<div className="flex-1">
								<FormField
									control={control}
									name={`parent.${index}.type`}
									render={({ field }) => (
										<FormItem className="w-full">
											<FormControl>
												<ReactSelect
													{...field}
													isSearchable={false}
													placeholder={t('Qarindoshlik turi tanlang')}
													options={relationsOptions(t)}
												/>
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>
							</div>
							<DynamicTooltip
								content={
									resolveParentId(index)
										? t('Ota-onaga xabar yuborish')
										: t('Saqlangandan keyin xabar yuborish mumkin')
								}
							>
								<Button
									type="button"
									variant="ghost"
									size="icon"
									disabled={!resolveParentId(index)}
									onClick={() => {
										const id = resolveParentId(index);
										if (id) setMessageTargetParentId(id);
									}}
									className="shrink-0 text-muted-foreground hover:bg-primary/5 hover:text-primary disabled:opacity-40"
									aria-label={t('Ota-onaga xabar yuborish')}
								>
									<MessageSquare className="h-4 w-4" />
								</Button>
							</DynamicTooltip>
							<Button
								type="button"
								variant="ghost"
								size="icon"
								onClick={() => remove(index)}
								className="shrink-0 text-muted-foreground hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10"
								aria-label={t('Qarindoshni olib tashlash')}
							>
								<Trash2 className="h-4 w-4" />
							</Button>
						</div>

						<div className="flex flex-col gap-4 p-4">
							<div className="grid gap-3 sm:grid-cols-2">
								<div>
									<FieldLabel>{t('Ismi')}</FieldLabel>
									<FormInput
										control={control}
										name={`parent.${index}.first_name`}
										placeholder={t('Ota onasi ismi kiriting')}
									/>
								</div>
								<div>
									<FieldLabel>{t('Familiyasi')}</FieldLabel>
									<FormInput
										control={control}
										name={`parent.${index}.last_name`}
										placeholder={t('Ota onasi familiyasi kiriting')}
									/>
								</div>
							</div>

							<div>
								<FieldLabel>{t('Tel')}</FieldLabel>
								<FormField
									control={control}
									name={`parent.${index}.phone_number`}
									render={({ field }) => (
										<FormItem className="flex flex-col items-start">
											<FormControl>
												<PhoneInput {...field} />
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>
							</div>

							<div>
								<FieldLabel>{t('Email')}</FieldLabel>
								<FormInput
									control={control}
									name={`parent.${index}.email`}
									placeholder={t('Email kiriting')}
									type="email"
								/>
							</div>

							{rootError && (
								<div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-2.5 text-sm text-red-600 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
									<span
										className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${theme.dot}`}
									/>
									<FormMessage className="text-sm">{rootError}</FormMessage>
								</div>
							)}
						</div>
					</div>
				);
			})}

			<button
				type="button"
				disabled={atLimit}
				onClick={() => {
					append({
						type: ParentType.MOTHER,
						phone_number: '',
						first_name: '',
						last_name: '',
					});
				}}
				className="group flex items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-muted/20 px-4 py-4 text-sm font-medium text-muted-foreground transition-all hover:border-primary/40 hover:bg-primary/5 hover:text-primary disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-border disabled:hover:bg-muted/20 disabled:hover:text-muted-foreground"
			>
				<span className="flex h-8 w-8 items-center justify-center rounded-full bg-background ring-1 ring-border transition-all group-hover:ring-primary/40 group-disabled:group-hover:ring-border">
					<Plus className="h-4 w-4" />
				</span>
				<span>
					{atLimit
						? t("Maksimal 2 ta qarindosh qo'shish mumkin")
						: t("Qarindosh qo'shish")}
				</span>
			</button>

			{messageTargetParentId && (
				<SendParentMessageModal
					open={true}
					onOpenChange={(open) => {
						if (!open) setMessageTargetParentId(null);
					}}
					parentId={messageTargetParentId}
					parentName={messageTargetMeta?.parentName || undefined}
					studentName={messageTargetMeta?.studentName || undefined}
				/>
			)}
		</div>
	);
};
