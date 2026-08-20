import { useLocale } from '@esm-front/shared/hooks';
import {
	Badge,
	Card,
	CardContent,
	CardHeader,
	CardTitle,
	EmptyPlaceholder,
	FullScreenLoader,
} from '@esm-front/shared-ui';
import { formatCurrency } from '@esm-front/shared/utils';
import {
	AlertTriangle,
	CheckCircle2,
	Clock,
	DollarSign,
	TrendingUp,
	Users,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { useSalaryControllerCalculateStaffSalary } from '@esm-front/shared';
import type { SalaryCalculationResult } from '@esm-front/shared/types';
import useUserStore from '../../../../../store/useUserDataStore';
import { getDefaultDateRange } from '@esm-front/shared/utils';

export const StaffSalary = () => {
	const { t } = useTranslation();
	const { id: staffId } = useParams<{ id: string }>();
	const { userData } = useUserStore();
	const { currentLocalDateStringLang } = useLocale();
	const { from_date, to_date } = getDefaultDateRange();

	const query = {
		branch_id: userData?.active_branch_id!,
		from_date: from_date?.toISOString(),
		to_date: to_date?.toISOString(),
	};

	const { data: calculation, isLoading } =
		useSalaryControllerCalculateStaffSalary<{
			data: SalaryCalculationResult[];
		}>(query, {
			query: {
				enabled: !!userData?.active_branch_id && !!staffId,
				queryKey: ['staff-salary-preview', staffId, query],
			},
		});

	if (isLoading) {
		return <FullScreenLoader />;
	}

	const staffData = calculation?.data?.find(
		(item) => item.staff?.id === staffId,
	);

	if (!staffData) {
		return (
			<EmptyPlaceholder>
				<EmptyPlaceholder.Icon icon={<DollarSign className="h-8 w-8" />} />
				<EmptyPlaceholder.Title>
					{t("Maosh ma'lumotlari mavjud emas")}
				</EmptyPlaceholder.Title>
				<EmptyPlaceholder.Description>
					{t('Ushbu xodim uchun hali maosh hisob-kitobi amalga oshirilmagan')}
				</EmptyPlaceholder.Description>
			</EmptyPlaceholder>
		);
	}

	const realized = staffData.breakdown?.realized_amount ?? 0;
	const predicted = staffData.breakdown?.predicted_amount ?? 0;
	const groupComponents = staffData.breakdown?.group_components ?? [];
	const totalGroups = groupComponents.length;
	const totalLessons = (staffData.line_items ?? []).filter(
		(li) => li.group_id && li.attendance_date_id,
	).length;

	return (
		<div className="space-y-6">
			{/* Summary Metrics */}
			<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
				<Card>
					<CardContent className="flex items-center gap-4 p-4">
						<div className="rounded-full bg-green-100 p-3 dark:bg-green-900/30">
							<DollarSign className="h-5 w-5 text-green-600 dark:text-green-400" />
						</div>
						<div>
							<p className="text-sm text-muted-foreground">{t('Umumiy maosh')}</p>
							<p className="text-lg font-semibold">
								{formatCurrency(
									staffData.net_amount,
									currentLocalDateStringLang,
									'UZS',
									0,
								)}
							</p>
						</div>
					</CardContent>
				</Card>

				<Card>
					<CardContent className="flex items-center gap-4 p-4">
						<div className="rounded-full bg-blue-100 p-3 dark:bg-blue-900/30">
							<CheckCircle2 className="h-5 w-5 text-blue-600 dark:text-blue-400" />
						</div>
						<div>
							<p className="text-sm text-muted-foreground">{t('Tasdiqlangan')}</p>
							<p className="text-lg font-semibold text-blue-600 dark:text-blue-400">
								{formatCurrency(realized, currentLocalDateStringLang, 'UZS', 0)}
							</p>
						</div>
					</CardContent>
				</Card>

				<Card>
					<CardContent className="flex items-center gap-4 p-4">
						<div className="rounded-full bg-amber-100 p-3 dark:bg-amber-900/30">
							<Clock className="h-5 w-5 text-amber-600 dark:text-amber-400" />
						</div>
						<div>
							<p className="text-sm text-muted-foreground">{t('Prognoz')}</p>
							<p className="text-lg font-semibold text-amber-600 dark:text-amber-400">
								{formatCurrency(predicted, currentLocalDateStringLang, 'UZS', 0)}
							</p>
						</div>
					</CardContent>
				</Card>

				<Card>
					<CardContent className="flex items-center gap-4 p-4">
						<div className="rounded-full bg-purple-100 p-3 dark:bg-purple-900/30">
							<Users className="h-5 w-5 text-purple-600 dark:text-purple-400" />
						</div>
						<div>
							<p className="text-sm text-muted-foreground">{t('Guruhlar')}</p>
							<p className="text-lg font-semibold">
								{totalGroups} {t('guruh')} / {totalLessons} {t('dars')}
							</p>
						</div>
					</CardContent>
				</Card>
			</div>

			{predicted > 0 && (
				<div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-900/20">
					<AlertTriangle className="h-5 w-5 flex-shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
					<div>
						<p className="text-sm font-medium text-amber-800 dark:text-amber-200">
							{t('Eng yaxshi holat')}
						</p>
						<p className="text-sm text-amber-700 dark:text-amber-300">
							{t("Prognoz qilingan summa hali tasdiqlanmagan va o'zgarishi mumkin.")}
						</p>
					</div>
				</div>
			)}

			{/* Group Earnings Breakdown */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2 text-base">
						<TrendingUp className="h-5 w-5" />
						{t("Guruhlar bo'yicha daromad")}
					</CardTitle>
				</CardHeader>
				<CardContent className="space-y-3">
					{groupComponents.length ? (
						groupComponents.map((group) => {
							const lessonCount = (staffData.line_items ?? []).filter(
								(li) => li.group_id === group.group_id && li.attendance_date_id,
							).length;
							const hasLessons = lessonCount > 0;
							return (
								<div
									key={group.group_id}
									className="flex items-center justify-between rounded-lg border p-3"
								>
									<div className="flex items-center gap-3">
										<div className="min-w-0">
											<p className="font-medium text-sm">
												{group.group_name || group.group_id}
											</p>
											<p className="text-xs text-muted-foreground">
												{lessonCount} {t('ta dars')}
											</p>
										</div>
									</div>
									<div className="flex items-center gap-2">
										<Badge
											variant={hasLessons ? 'default' : 'outline'}
											className={
												hasLessons
													? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'
													: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300'
											}
										>
											{hasLessons ? t('Tasdiqlangan') : t('Prognoz')}
										</Badge>
										<span className="font-semibold text-sm">
											{formatCurrency(group.amount, currentLocalDateStringLang, 'UZS', 0)}
										</span>
									</div>
								</div>
							);
						})
					) : (
						<EmptyPlaceholder className="py-6">
							<EmptyPlaceholder.Icon icon={<Users className="h-6 w-6" />} />
							<EmptyPlaceholder.Title className="text-sm">
								{t("Guruh ma'lumotlari mavjud emas")}
							</EmptyPlaceholder.Title>
						</EmptyPlaceholder>
					)}
				</CardContent>
			</Card>
		</div>
	);
};
