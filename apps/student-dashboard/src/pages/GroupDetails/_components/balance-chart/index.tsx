import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
	EmptyChartMessage,
} from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import type { StudentActivenessType } from '@esm-front/shared/types';
import { format } from 'date-fns';
import { Loader } from 'lucide-react';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import BalanceAreaChart from './area-chart';

interface Props {
	studentActivates: APIResponse<StudentActivenessType>;
	isLoading: boolean;
	selectedRange: string;
}

export default function StudentGroupBalanceAreaChart({
	studentActivates,
	isLoading,
	selectedRange,
}: Props) {
	const { t } = useTranslation();

	const chartData = useMemo(() => {
		if (!studentActivates?.data) return [];
		return studentActivates.data.map((item) => ({
			subject: item?.theme?.name,
			score_for_practice: item?.score_for_practice,
			score_for_activeness: item?.score_for_activeness,
			score_for_homework: item?.score_for_homework,
			created_at: format(item?.created_at, 'dd.MM'),
		}));
	}, [studentActivates]);

	if (isLoading) {
		return (
			<Card className="relative h-96 w-full overflow-hidden">
				<div className="absolute inset-0 z-10 flex items-center justify-center bg-background/50 backdrop-blur-md">
					<div className="flex flex-col items-center space-y-2">
						<Loader className="h-6 w-6 animate-spin text-primary" />
						<span className="text-muted-foreground">{t('Yuklanmoqda...')}</span>
					</div>
				</div>
			</Card>
		);
	}

	return (
		<Card className="w-full shadow p-2 overflow-hidden">
			<CardHeader className="p-4">
				<div className="flex items-center justify-between">
					<div className="text-left space-y-2">
						<CardTitle className="font-medium text-lg lg:text-2xl">
							{t('Ballar statistikasi')}
						</CardTitle>
						<CardDescription className="text-sm">
							{t('Faollik va amaliyot ballarining progressi')}
						</CardDescription>
					</div>
				</div>
			</CardHeader>
			<CardContent className="p-0">
				{!chartData?.length ? (
					<EmptyChartMessage
						date={selectedRange}
						emphasisText={t('Ballar statistikasi')}
						feedBack={t(
							"Ushbu filtr amallarida ballar statistikasi ni topib bo'lmadi boshqa ma'lumotlarini ko'rish uchun iltimos filtrni o'zgartiring",
						)}
					/>
				) : (
					<BalanceAreaChart chartData={chartData} />
				)}
			</CardContent>
		</Card>
	);
}
