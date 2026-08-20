import {
	type AiModelProviders,
	handleApiError,
	useAiActionConfigControllerFindAll,
	useAiActionConfigControllerToggle,
	useAiModelsControllerFindAll,
	useOrganizationControllerGetAllBranchesByOrgId,
} from '@esm-front/shared';
import { AiModelProvider } from '@esm-front/shared/enum';
import type { AIModelType, TBranch } from '@esm-front/shared/types';
import {
	cn,
	Credenza,
	CredenzaContent,
	CredenzaDescription,
	CredenzaHeader,
	CredenzaTitle,
	FullScreenLoader,
	Switch,
} from '@esm-front/shared-ui';
import { Cpu, Lock, Sliders, Sparkles, Wand2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { queryClient } from '../../../main';
import useUserStore from '../../../store/useUserDataStore';
import { AiActionsForm } from './_components/ai-actions-form';
import { AI_ACTIONS } from './_constants';
import type {
	AiActionClientConfigType,
	AiActionConfigResult,
	AiActionDefaultType,
} from './_schema';

export default function AiActions() {
	const { t } = useTranslation();
	const { userData } = useUserStore();
	const organizationId = userData?.active_org_id as string;

	const [editAction, setEditAction] = useState<string | null>(null);

	const configParams = { organization_id: organizationId };
	const { data, isLoading } =
		useAiActionConfigControllerFindAll<AiActionConfigResult>(configParams, {
			query: {
				queryKey: ['ai-action-config', configParams],
				enabled: !!organizationId,
			},
		});

	const { data: branches } = useOrganizationControllerGetAllBranchesByOrgId<
		TBranch[]
	>(organizationId, {
		query: {
			enabled: !!organizationId,
			queryKey: ['branches', { orgId: organizationId }],
		},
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

	const toggleMutation = useAiActionConfigControllerToggle();

	const defaultsByAction = useMemo(() => {
		const map = new Map<string, AiActionDefaultType>();
		(data?.defaults || []).forEach((d) => map.set(d.action, d));
		return map;
	}, [data]);

	const configsByAction = useMemo(() => {
		const map = new Map<string, AiActionClientConfigType>();
		(data?.configs || []).forEach((c) => map.set(c.action, c));
		return map;
	}, [data]);

	const activeCount = AI_ACTIONS.filter((m) => {
		const adminDefault = defaultsByAction.get(m.action);
		const clientConfig = configsByAction.get(m.action);
		return (
			adminDefault?.is_enabled !== false && (clientConfig?.is_enabled ?? true)
		);
	}).length;

	const modelLabel = (modelId: string | null) => {
		const m = (models || []).find((x) => x.id === modelId);
		return m?.model_name;
	};

	function handleToggle(action: string, isEnabled: boolean) {
		toggleMutation.mutate(
			{
				action,
				data: { organization_id: organizationId, is_enabled: isEnabled },
			},
			{
				onSuccess: () => {
					queryClient.invalidateQueries({ queryKey: ['ai-action-config'] });
				},
				onError: (error) => handleApiError(error),
			},
		);
	}

	const editingMeta = AI_ACTIONS.find((a) => a.action === editAction);
	const editingDefault = editAction
		? defaultsByAction.get(editAction)
		: undefined;

	if (isLoading) return <FullScreenLoader />;

	return (
		<div className="flex flex-col gap-5 p-1">
			<header className="flex items-start gap-3.5">
				<div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/15">
					<Sparkles className="h-5 w-5" />
				</div>
				<div className="min-w-0">
					<h2 className="text-base font-semibold tracking-tight">
						{t('AI amallari')}
					</h2>
					<p className="text-sm text-muted-foreground">
						{t("AI funksiyalarini yoqing, o'chiring va o'zingizga moslang.")}
					</p>
				</div>
				<div className="ml-auto hidden shrink-0 items-center gap-1.5 self-center rounded-full border border-border/60 bg-muted/40 px-3 py-1 text-xs font-medium text-muted-foreground sm:flex">
					<span className="h-2 w-2 rounded-full bg-emerald-500" />
					{activeCount}/{AI_ACTIONS.length} {t('faol')}
				</div>
			</header>

			<div className="flex flex-col gap-2.5">
				{AI_ACTIONS.map((meta) => {
					const adminDefault = defaultsByAction.get(meta.action);
					const clientConfig = configsByAction.get(meta.action);
					const platformOff = adminDefault?.is_enabled === false;
					const clientOn = clientConfig?.is_enabled ?? true;
					const effectiveOn = !platformOff && clientOn;
					const isCustomized = Boolean(
						clientConfig &&
							(clientConfig.model_id ||
								clientConfig.extra_prompt ||
								clientConfig.temperature != null ||
								clientConfig.branches.length > 0),
					);
					const overriddenModel = clientConfig?.model_id
						? modelLabel(clientConfig.model_id)
						: null;
					const Icon = meta.icon;

					return (
						<div
							key={meta.action}
							className={cn(
								'group relative flex items-center gap-4 rounded-xl border border-border/60 bg-card p-4 transition-all duration-200',
								effectiveOn && 'hover:border-primary/40 hover:shadow-sm',
								platformOff && 'opacity-70',
							)}
						>
							<div
								className={cn(
									'flex h-11 w-11 shrink-0 items-center justify-center rounded-lg',
									meta.iconClass,
									!effectiveOn && 'grayscale',
								)}
							>
								<Icon className="h-[1.15rem] w-[1.15rem]" strokeWidth={1.9} />
							</div>

							<div className="min-w-0 flex-1 space-y-1">
								<div className="flex flex-wrap items-center gap-2">
									<h3 className="truncate font-medium leading-none">
										{t(meta.labelKey)}
									</h3>
									{isCustomized && !platformOff && (
										<span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium leading-none text-primary">
											<Wand2 className="h-2.5 w-2.5" />
											{t('Maxsus sozlangan')}
										</span>
									)}
								</div>
								<p className="truncate text-sm text-muted-foreground">
									{t(meta.descKey)}
								</p>
								{platformOff ? (
									<p className="inline-flex items-center gap-1 pt-0.5 text-xs text-destructive">
										<Lock className="h-3 w-3" />
										{t('Bu amal platforma darajasida o‘chirilgan.')}
									</p>
								) : (
									overriddenModel && (
										<p className="inline-flex items-center gap-1 pt-0.5 text-xs text-muted-foreground">
											<Cpu className="h-3 w-3" />
											{overriddenModel}
										</p>
									)
								)}
							</div>

							<div className="flex shrink-0 items-center gap-2 sm:gap-3">
								<button
									type="button"
									onClick={() => adminDefault && setEditAction(meta.action)}
									disabled={!adminDefault}
									className="inline-flex items-center gap-1.5 rounded-lg border border-border/60 px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50"
								>
									<Sliders className="h-3.5 w-3.5" />
									<span className="hidden sm:inline">{t('Sozlash')}</span>
								</button>
								<Switch
									checked={clientOn}
									disabled={platformOff || toggleMutation.isPending}
									onCheckedChange={(value) => handleToggle(meta.action, value)}
								/>
							</div>
						</div>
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
							{t('Model, prompt va temperaturani o‘zingizga moslang')}
						</CredenzaDescription>
					</CredenzaHeader>
					{editingMeta && editingDefault && (
						<AiActionsForm
							key={editingMeta.action}
							action={editingMeta.action}
							organizationId={organizationId}
							clientConfig={configsByAction.get(editingMeta.action)}
							models={models || []}
							branches={branches || []}
							onClose={() => setEditAction(null)}
						/>
					)}
				</CredenzaContent>
			</Credenza>
		</div>
	);
}
