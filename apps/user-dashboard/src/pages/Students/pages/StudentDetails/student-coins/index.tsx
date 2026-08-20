import { useStudentCoinControllerGetStudentCoinByFilter } from '@esm-front/shared';
import { usePagination } from '@esm-front/shared/hooks';
import type { APIResponse, TStudentCoin } from '@esm-front/shared/types';
import { EmptyPlaceholder, Pagination, cn } from '@esm-front/shared-ui';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import { CoinsIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { StudentTabHeader } from '../_components/student-tab-header';
import { StudentCoinCard } from './components/student-coins-card';
import StudentCoinsDrawer from './components/student-coins-drawer';

export default function StudentCoins() {
	const { take, page } = usePagination();
	const { userData } = useUserStore();
	const { t } = useTranslation();

	const params = useParams<{ id: string }>();
	const id = params?.id;

	const query = {
		branch_id: userData?.active_branch_id as string,
		page,
		student_id: id!,
		take,
	};

	const { data: coins, isLoading } =
		useStudentCoinControllerGetStudentCoinByFilter<APIResponse<TStudentCoin>>(
			query,
			{
				query: {
					enabled: !!id,
					queryKey: ['student-coin', query],
				},
			},
		);

	if (isLoading) {
		return (
			<div className="pt-2">
				<div className="my-2 h-[72px] animate-pulse rounded-md border border-border/60 bg-muted/40" />
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
					{Array.from({ length: 6 }).map((_, index) => (
						<CoinCardSkeleton key={index} index={index} />
					))}
				</div>
			</div>
		);
	}

	if (!coins?.data?.length) {
		return (
			<EmptyPlaceholder>
				<EmptyPlaceholder.Icon icon={<CoinsIcon className="h-8 w-8" />} />
				<EmptyPlaceholder.Title>
					{t('Talabada coin mavjud emas')}
				</EmptyPlaceholder.Title>
				<EmptyPlaceholder.Description>
					{t("Sizga hali hech qanday coin qo'shilmagan")}
				</EmptyPlaceholder.Description>
				<StudentCoinsDrawer />
			</EmptyPlaceholder>
		);
	}

	return (
		<div className="pt-2">
			<StudentTabHeader
				title={t("Talaba coinlar ro'yxati")}
				count={coins?.meta?.total as number}
				countLabel={t('coin')}
				actions={<StudentCoinsDrawer />}
			/>
			<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
				{coins?.data?.map((coin, index) => (
					<StudentCoinCard key={coin.id} coin={coin} index={index} />
				))}
			</div>
			<Pagination total={coins?.meta?.total as number} />
		</div>
	);
}

interface CoinCardSkeletonProps {
	readonly index: number;
}

function CoinCardSkeleton({ index }: CoinCardSkeletonProps) {
	return (
		<div
			className={cn(
				'relative flex flex-col gap-4 overflow-hidden rounded-2xl border border-border/60 bg-card/60 p-5',
				'fade-in-0 animate-in fill-mode-backwards',
			)}
			style={{ animationDelay: `${index * 60}ms` }}
		>
			<div className="absolute top-0 bottom-0 left-0 w-1 rounded-r-full bg-gradient-to-b from-muted to-muted-foreground/20" />
			<div className="flex items-start justify-between">
				<div className="space-y-2">
					<div className="h-3 w-24 animate-pulse rounded-full bg-muted" />
					<div className="h-8 w-32 animate-pulse rounded-md bg-muted" />
				</div>
				<div className="h-12 w-12 animate-pulse rounded-2xl bg-muted" />
			</div>
			<div className="h-16 animate-pulse rounded-xl border border-border/60 bg-muted/50" />
			<div className="flex items-center justify-between pt-2">
				<div className="h-5 w-24 animate-pulse rounded-full bg-muted" />
				<div className="h-3 w-28 animate-pulse rounded bg-muted" />
			</div>
		</div>
	);
}
