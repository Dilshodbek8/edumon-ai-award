import {
	type AiModelProviders,
	useAiActionDefaultsControllerFindAll,
	useAiModelsControllerFindAll,
} from '@esm-front/shared';
import { AiModelProvider } from '@esm-front/shared/enum';
import type { AIModelType } from '@esm-front/shared/types';
import {
	cn,
	Credenza,
	CredenzaContent,
	CredenzaDescription,
	CredenzaHeader,
	CredenzaTitle,
	FullScreenLoader,
} from '@esm-front/shared-ui';
import { ChevronRight, Cpu, Sparkles, Thermometer } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import AiActionsForm from './components/ai-actions-form';
import { AI_ACTIONS } from './constants';
import type { AiActionDefaultType } from './schema';

const AiActions = () => {
	const { t } = useTranslation();
	const [editAction, setEditAction] = useState<string | null>(null);

	const { data: defaults, isLoading } = useAiActionDefaultsControllerFindAll<
		AiActionDefaultType[]
	>({
		query: { queryKey: ['ai-action-defaults'] },
	});

	const modelParams = {
		provider: [
			AiModelProvider.OPENAI,
			AiModelProvider.ANTHROPIC,
		] as unknown as Array<AiModelProviders>,
	};
	const { data: models } = useAiModelsControllerFindAll<AIModelType[]>(
		modelParams,
		{ query: { queryKey: ['ai-models', modelParams] } },
	);

	const byAction = useMemo(() => {
		const map = new Map<string, AiActionDefaultType>();
		(defaults || []).forEach((d) => map.set(d.action, d));
		return map;
	}, [defaults]);

	const enabledCount = (defaults || []).filter((d) => d.is_enabled).length;

	const modelName = (modelId: string | null) => {
		if (!modelId) return t('Tizim standart modeli');
		const m = (models || []).find((x) => x.id === modelId);
		return m ? `${m.model_name}` : t('Tizim standart modeli');
	};

	const editing = editAction ? byAction.get(editAction) : undefined;
	const editingMeta = AI_ACTIONS.find((a) => a.action === editAction);

	if (isLoading) return <FullScreenLoader />;

	return (
		<div className="flex flex-col gap-5">
			<header className="flex items-start gap-3.5">
				<div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/15">
					<Sparkles className="h-5 w-5" />
				</div>
				<div className="min-w-0">
					<h2 className="text-base font-semibold tracking-tight">
						{t('AI amallari')}
					</h2>
					<p className="text-sm text-muted-foreground">
						{t(
							"Platforma bo'yicha standart AI sozlamalari. Har bir tashkilot ularni o'zgartira oladi.",
						)}
					</p>
				</div>
				<div className="ml-auto hidden shrink-0 items-center gap-1.5 self-center rounded-full border border-border/60 bg-muted/40 px-3 py-1 text-xs font-medium text-muted-foreground sm:flex">
					<span className="relative flex h-2 w-2">
						<span className="absolute inline-flex h-full w-full rounded-full bg-emerald-500/70" />
					</span>
					{enabledCount}/{AI_ACTIONS.length} {t('faol')}
				</div>
			</header>

			<div className="flex flex-col gap-2.5">
				{AI_ACTIONS.map((meta) => {
					const row = byAction.get(meta.action);
					const enabled = row?.is_enabled !== false;
					const Icon = meta.icon;
					return (
						<button
							key={meta.action}
							type="button"
							onClick={() => row && setEditAction(meta.action)}
							disabled={!row}
							className={cn(
								'group relative flex items-center gap-4 overflow-hidden rounded-xl border border-border/60 bg-card p-4 text-left transition-all duration-200',
								'hover:border-primary/40 hover:shadow-[0_2px_16px_-6px] hover:shadow-primary/20 disabled:cursor-not-allowed disabled:opacity-60',
							)}
						>
							<div
								className={cn(
									'flex h-11 w-11 shrink-0 items-center justify-center rounded-lg transition-transform duration-200 group-hover:scale-105',
									meta.iconClass,
								)}
							>
								<Icon className="h-[1.15rem] w-[1.15rem]" strokeWidth={1.9} />
							</div>

							<div className="min-w-0 flex-1 space-y-1">
								<div className="flex items-center gap-2">
									<h3 className="truncate font-medium leading-none">
										{t(meta.labelKey)}
									</h3>
									<span
										className={cn(
											'inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium leading-none',
											enabled
												? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
												: 'bg-muted text-muted-foreground',
										)}
									>
										<span
											className={cn(
												'h-1.5 w-1.5 rounded-full',
												enabled
													? 'bg-emerald-500 shadow-[0_0_0_3px] shadow-emerald-500/20'
													: 'bg-muted-foreground/50',
											)}
										/>
										{enabled ? t('Yoqilgan') : t("O'chiq")}
									</span>
								</div>
								<p className="truncate text-sm text-muted-foreground">
									{t(meta.descKey)}
								</p>
								<div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-0.5 text-xs text-muted-foreground">
									<span className="inline-flex items-center gap-1">
										<Cpu className="h-3 w-3" />
										{modelName(row?.model_id ?? null)}
									</span>
									{row?.temperature != null && (
										<span className="inline-flex items-center gap-1">
											<Thermometer className="h-3 w-3" />
											{row.temperature}
										</span>
									)}
								</div>
							</div>

							<ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground/50 transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-foreground" />
						</button>
					);
				})}
			</div>

			<Credenza
				open={!!editAction}
				onOpenChange={(open) => !open && setEditAction(null)}
			>
				<CredenzaContent className="w-full max-w-full px-0 pb-0 md:max-w-xl">
					<CredenzaHeader className="px-4">
						<CredenzaTitle>
							{editingMeta ? t(editingMeta.labelKey) : t('AI amali')}
						</CredenzaTitle>
						<CredenzaDescription>
							{t('Standart promptini, modelini va sozlamalarini tahrirlang')}
						</CredenzaDescription>
					</CredenzaHeader>
					{editing && (
						<AiActionsForm
							key={editing.action}
							actionDefault={editing}
							models={models || []}
							onClose={() => setEditAction(null)}
						/>
					)}
				</CredenzaContent>
			</Credenza>
		</div>
	);
};

export default AiActions;
