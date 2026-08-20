import {
	PermissionAction,
	PermissionType,
	useFormControllerGetForms,
} from '@esm-front/shared';
import { usePagination } from '@esm-front/shared/hooks';
import { DynamicBreadcrumbs, Pagination, cn } from '@esm-front/shared-ui';
import type { APIResponse, FormResponse } from '@esm-front/shared/types';
import { FileStack, Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import PermissionWrapper from '../../components/permission-handler/permissionWrapper';
import useUserStore from '../../store/useUserDataStore';
import DynamicFormDrawer from './components/dynamic-form-drawer';
import FormCardSkeleton from './components/form-card-skeleton';
import FormCards from './components/form-cards';

export default function DynamicFormPage() {
	const { t } = useTranslation();
	const { userData } = useUserStore();

	const { page, take } = usePagination();

	const queryOptions = useMemo(
		() => ({
			branch_id: userData?.active_branch_id as string,
			page,
			take,
		}),
		[userData?.active_branch_id, page, take],
	);

	const {
		data: forms,
		isLoading,
		isFetching,
	} = useFormControllerGetForms<APIResponse<FormResponse>>(queryOptions, {
		query: {
			enabled: !!userData?.active_branch_id,
			queryKey: ['form', queryOptions],
		},
	});

	const [open, setOpen] = useState<boolean>(false);
	const total = forms?.meta?.total ?? 0;
	const isEmpty = !isLoading && forms?.data?.length === 0;

	const publishedCount = useMemo(
		() => (forms?.data ?? []).filter((f) => f.published).length,
		[forms?.data],
	);
	const totalSubmissions = useMemo(
		() =>
			(forms?.data ?? []).reduce<number>(
				(acc, f) => acc + (f.submissions ?? 0),
				0,
			),
		[forms?.data],
	);

	return (
		<div className="flex-1 bg-muted/30">
			<div className="border-b border-border/70 bg-background">
				<div className="mx-auto max-w-[1400px] px-6 py-4">
					<DynamicBreadcrumbs
						items={[{ link: '/dynamic-page-form', title: t('Dinamik Shakllar') }]}
					/>
				</div>
			</div>

			<DynamicFormDrawer open={open} setOpen={setOpen} />

			<div className="mx-auto max-w-[1400px] px-6">
				{/* MASTHEAD */}
				<header className="relative grid gap-10 border-b border-border/70 py-12 lg:grid-cols-12 lg:gap-8">
					<div className="relative lg:col-span-8">
						<div className="mb-5 flex items-center gap-3">
							<span aria-hidden className="h-[1px] w-8 bg-foreground/60" />
							<span className="font-mono text-[10px] uppercase tracking-[0.28em] text-muted-foreground">
								§ {t('Dinamik Shakllar')}
							</span>
						</div>

						<h1 className="font-serif text-[2.75rem] leading-[1.05] tracking-tight text-foreground sm:text-[3.25rem] lg:text-[3.75rem]">
							{t('Shakllar arxivi')}
						</h1>

						<p className="mt-6 max-w-[58ch] text-[15px] leading-relaxed text-muted-foreground">
							{t(
								"Murojaatlarni yig'ish uchun shakllarni yarating, nazorat qiling va natijalarni hisobotda ko'ring.",
							)}
						</p>

						<div className="mt-8">
							<PermissionWrapper
								action={PermissionAction.CREATE}
								type={PermissionType.DYNAMIC_FORM}
							>
								<button
									type="button"
									onClick={() => setOpen(true)}
									disabled={isFetching}
									className={cn(
										'group inline-flex items-center gap-2.5 rounded-full',
										'bg-foreground px-5 py-2.5 text-[12px] font-medium tracking-wide text-background',
										'transition-transform hover:-translate-y-[1px]',
										'disabled:cursor-not-allowed disabled:opacity-60',
									)}
								>
									<Plus className="h-4 w-4" />
									<span>{t('Yangi shakl')}</span>
								</button>
							</PermissionWrapper>
						</div>
					</div>

					{/* meta rail */}
					<aside className="relative flex flex-col gap-6 lg:col-span-4 lg:border-l lg:border-border/70 lg:pl-8">
						<span className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
							{t('Sharh')}
						</span>

						<dl className="grid grid-cols-2 gap-y-5 gap-x-4">
							<div className="flex flex-col gap-1">
								<dt className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-muted-foreground">
									{t('Shakllar')}
								</dt>
								<dd className="font-serif text-3xl leading-none tabular-nums">
									{total}
								</dd>
							</div>
							<div className="flex flex-col gap-1">
								<dt className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-muted-foreground">
									{t('Efirda')}
								</dt>
								<dd className="flex items-baseline gap-2 font-serif text-3xl leading-none tabular-nums">
									{publishedCount}
									<span className="font-mono text-[10px] tracking-[0.18em] text-muted-foreground">
										/ {forms?.data?.length ?? 0}
									</span>
								</dd>
							</div>
							<div className="col-span-2 flex flex-col gap-1">
								<dt className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-muted-foreground">
									{t('Topshirilgan')}
								</dt>
								<dd className="font-serif text-3xl leading-none tabular-nums">
									{totalSubmissions.toLocaleString()}
								</dd>
							</div>
						</dl>
					</aside>
				</header>

				{/* LEDGER */}
				<section className="pb-16 pt-10">
					<div className="mb-6 flex items-end justify-between">
						<div>
							<h2 className="flex items-center gap-3 font-serif text-2xl tracking-tight">
								{t('Barcha shakllar')}
								<span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-foreground px-2 font-mono text-[10.5px] font-medium text-background tabular-nums">
									{total}
								</span>
							</h2>
						</div>
					</div>

					{isLoading ? (
						<div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
							{Array.from({ length: 6 }).map((_, index) => (
								<FormCardSkeleton key={index} />
							))}
						</div>
					) : isEmpty ? (
						<EmptyArchive onCreate={() => setOpen(true)} />
					) : (
						<>
							<div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
								<FormCards forms={forms?.data!} />
							</div>
							<div className="mt-8">
								<Pagination total={total} />
							</div>
						</>
					)}
				</section>
			</div>
		</div>
	);
}

function EmptyArchive({ onCreate }: { onCreate: () => void }) {
	const { t } = useTranslation();
	return (
		<div className="relative overflow-hidden rounded-3xl border border-dashed border-border/80 bg-background px-6 py-16">
			<div
				aria-hidden
				className="pointer-events-none absolute inset-0 opacity-[0.04] [background-image:linear-gradient(to_right,currentColor_1px,transparent_1px),linear-gradient(to_bottom,currentColor_1px,transparent_1px)] [background-size:26px_26px]"
			/>
			<div className="relative z-10 mx-auto flex max-w-md flex-col items-center text-center">
				<div className="mb-6 flex h-14 w-14 items-center justify-center rounded-full border border-border/70 bg-muted/30 text-muted-foreground">
					<FileStack className="h-6 w-6" strokeWidth={1.5} />
				</div>
				<span className="mb-3 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.26em] text-muted-foreground">
					<span aria-hidden className="h-[1px] w-5 bg-foreground/60" />
					{t('Bo‘sh')}
				</span>
				<h3 className="font-serif text-2xl tracking-tight">
					{t("Dinamik shakllar ro'yhati mavjud emas")}
				</h3>
				<p className="mt-3 max-w-[40ch] text-[13.5px] leading-relaxed text-muted-foreground">
					{t("Siz hali hech qanday dinamik shakl qo'shmagansiz.")}
				</p>
				<PermissionWrapper
					action={PermissionAction.CREATE}
					type={PermissionType.DYNAMIC_FORM}
				>
					<button
						type="button"
						onClick={onCreate}
						className="mt-7 inline-flex items-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-[12px] font-medium tracking-wide text-background transition-transform hover:-translate-y-[1px]"
					>
						<Plus className="h-4 w-4" />
						{t("Yangi dinamik shakl qo'shish")}
					</button>
				</PermissionWrapper>
			</div>
		</div>
	);
}
