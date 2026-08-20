import {
	type ClientFeedbackPriority,
	ClientFeedbackStatus,
	type ClientFeedbackType,
	useClientFeedbackControllerAdminGetResource,
} from '@esm-front/shared';
import type { ClientFeedbackEntity } from '@esm-front/shared/types';
import { usePagination } from '@esm-front/shared/hooks';
import { Input, Pagination, Wrapper } from '@esm-front/shared-ui';
import { MessageSquareWarning, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { FeedbackTable } from './_components/feedback-table';
import { StatsStrip } from './_components/stats-strip';
import { TypeFilterPills } from './_components/type-filter-pills';

interface FilterState {
	type?: ClientFeedbackType;
	status?: ClientFeedbackStatus;
	priority?: ClientFeedbackPriority;
	search?: string;
}

export default function ClientFeedbackListPage() {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const { page, take } = usePagination();
	const [filters, setFilters] = useState<FilterState>({});
	const [debouncedSearch, setDebouncedSearch] = useState<string | undefined>(
		undefined,
	);
	useEffect(() => {
		const id = window.setTimeout(() => {
			setDebouncedSearch(filters.search?.trim() || undefined);
		}, 300);
		return () => window.clearTimeout(id);
	}, [filters.search]);

	const { data, isLoading } = useClientFeedbackControllerAdminGetResource<{
		data: ClientFeedbackEntity[];
		meta: { total: number; page: number; last_page: number };
	}>(
		{
			page: String(page),
			take: String(take),
			type: filters.type,
			status: filters.status,
			priority: filters.priority,
			search: debouncedSearch,
		},
		{
			query: {
				queryKey: [
					'client-feedback',
					'admin',
					page,
					take,
					filters.type,
					filters.status,
					filters.priority,
					debouncedSearch,
				],
			},
		},
	);

	const rows = data?.data ?? [];

	const counts = useMemo(() => {
		// Bucket only the visible page rows. For a global breakdown we'd add
		// a separate aggregated endpoint — this is a fast at-a-glance hint.
		const c = {
			total: data?.meta?.total ?? 0,
			new: 0,
			in_review: 0,
			in_progress: 0,
			resolved: 0,
			rejected: 0,
		};
		for (const r of rows) {
			if (r.status === ClientFeedbackStatus.NEW) c.new++;
			else if (r.status === ClientFeedbackStatus.IN_REVIEW) c.in_review++;
			else if (r.status === ClientFeedbackStatus.IN_PROGRESS) c.in_progress++;
			else if (r.status === ClientFeedbackStatus.RESOLVED) c.resolved++;
			else if (r.status === ClientFeedbackStatus.REJECTED) c.rejected++;
		}
		return c;
	}, [rows, data?.meta?.total]);

	return (
		<Wrapper className="relative flex flex-col gap-5">
			{/* atmospheric mesh */}
			<div
				aria-hidden
				className="pointer-events-none absolute -top-20 left-1/3 -z-10 h-72 w-72 rounded-full bg-primary/5 blur-3xl"
			/>

			<header className="flex flex-col items-start gap-3 rounded-2xl border bg-card/40 p-5">
				<span className="inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-[11px] font-medium uppercase tracking-wider text-primary">
					<MessageSquareWarning className="h-3.5 w-3.5" />
					{t('Mijoz murojaatlari')}
				</span>
				<h1 className="text-2xl font-semibold leading-tight md:text-3xl">
					{t('Inbox: foydalanuvchi murojaatlari')}
				</h1>
				<p className="max-w-2xl text-sm text-muted-foreground md:text-base">
					{t(
						"Foydalanuvchilardan kelgan xatolik hisobotlari, takliflar va shikoyatlar bu yerda jamlanadi. Filterlash, ko'rib chiqish va javob berish — barchasi shu sahifada.",
					)}
				</p>
			</header>

			<StatsStrip
				counts={counts}
				active={filters.status}
				onSelect={(status) => setFilters({ ...filters, status })}
			/>

			<div className="flex flex-col gap-3 rounded-2xl border bg-card/40 p-4 md:flex-row md:items-center md:justify-between">
				<TypeFilterPills
					value={filters.type}
					onChange={(type) => setFilters({ ...filters, type })}
				/>
				<div className="relative md:w-72">
					<Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
					<Input
						placeholder={t('Qidirish...')}
						value={filters.search ?? ''}
						onChange={(e) =>
							setFilters({ ...filters, search: e.target.value })
						}
						className="pl-8"
					/>
				</div>
			</div>

			<FeedbackTable
				data={rows}
				isLoading={isLoading}
				onView={(id) => navigate(`/client-feedback/${id}`)}
			/>

			<Pagination total={data?.meta?.total ?? 0} />
		</Wrapper>
	);
}
