import {
	Card,
	CardContent,
	CardHeader,
	CardTitle,
	DynamicBreadcrumbs,
	Form,
	NumberTicker,
	Wrapper,
	Button,
} from '@esm-front/shared-ui';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Gamepad2 } from 'lucide-react';
import { useQueryStates } from 'nuqs';
import { dashboardSearchParams } from '../../hooks/query-params';
import { routePaths } from '../../routes/route-paths';
import { useStudentStore } from '../../store/student-store';
import { DashboardHeader } from './components/dashboard-header';
import RightSidebar from './components/right-sidebar';
import { StudentCoinsChart } from './components/statistics/coins-chart';
import { StudentActivesChart } from './components/statistics/student-actives-chart';
import { dashboardSchema, type DashboardSchemaType } from './schema';

export default function Dashboard() {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const { studentData } = useStudentStore();
	const [queryParams] = useQueryStates(dashboardSearchParams);

	const form = useForm<DashboardSchemaType>({
		resolver: zodResolver(dashboardSchema(t)),
		mode: 'onChange',
		defaultValues: {
			date: {
				from: queryParams?.from_date ? new Date(queryParams?.from_date) : undefined,
				to: queryParams?.to_date ? new Date(queryParams?.to_date) : undefined,
			},
		},
	});

	const { reset } = form;

	useEffect(() => {
		reset({
			group_id: queryParams?.group_id ?? undefined,
			date: {
				from: queryParams?.from_date ? new Date(queryParams.from_date) : undefined,
				to: queryParams?.to_date ? new Date(queryParams.to_date) : undefined,
			},
		});
	}, []);

	return (
		<Form {...form}>
			<div className="mx-2 my-3 sm:m-4">
				<DynamicBreadcrumbs
					items={[{ title: t('Boshqaruv paneli'), link: routePaths.index }]}
				/>
			</div>
			<Wrapper className="shadow-xl p-2 sm:p-4">
				<div className="flex flex-col lg:flex-row w-full gap-4 lg:gap-5 relative">
					<div className="w-full">
						<DashboardHeader />
						<Card className="mb-4 bg-gradient-to-r from-primary/10 to-primary/5 border-primary/20">
							<CardContent className="pt-4 sm:pt-6">
								<div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
									<div className="flex items-center gap-3 sm:gap-4">
										<div className="h-10 w-10 sm:h-12 sm:w-12 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
											<Gamepad2 className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
										</div>
										<div>
											<h3 className="font-semibold text-base sm:text-lg">
												{t("Jonli o'yinga qo'shilish")}
											</h3>
											<p className="text-xs sm:text-sm text-muted-foreground">
												{t("PIN kodni kiriting va lug'at o'yinida qatnashing")}
											</p>
										</div>
									</div>
									<Button
										onClick={() => navigate(routePaths.joinGame)}
										size="default"
										className="gap-2 w-full sm:w-auto"
									>
										<Gamepad2 className="h-5 w-5" />
										{t("O'yinga qo'shilish")}
									</Button>
								</div>
							</CardContent>
						</Card>

						<div className="grid grid-cols-2 gap-2">
							<Card className="w-full">
								<CardHeader className="p-3 sm:p-6">
									<CardTitle className="font-medium text-sm sm:text-base lg:text-lg">
										{t('Balans')}
									</CardTitle>
								</CardHeader>
								<CardContent className="grid gap-4 p-3 pt-0 sm:p-6 sm:pt-0">
									<div className="flex items-center justify-between">
										<div className="space-y-1">
											<div className="font-medium text-xl sm:text-2xl lg:text-3xl tracking-tighter">
												<NumberTicker value={studentData?.balance!} />
											</div>
										</div>
									</div>
								</CardContent>
							</Card>
							<Card className="w-full">
								<CardHeader className="p-3 sm:p-6">
									<CardTitle className="font-medium text-sm sm:text-base lg:text-lg">
										{t('Coinlar')}
									</CardTitle>
								</CardHeader>
								<CardContent className="grid gap-4 p-3 pt-0 sm:p-6 sm:pt-0">
									<div className="flex items-center justify-between">
										<div className="space-y-1">
											<div className="font-medium text-xl sm:text-2xl lg:text-3xl tracking-tighter">
												<NumberTicker value={studentData?.coins!} />
											</div>
										</div>
									</div>
								</CardContent>
							</Card>
						</div>
						<StudentActivesChart />
						<StudentCoinsChart />
					</div>
					<RightSidebar />
				</div>
			</Wrapper>
		</Form>
	);
}
