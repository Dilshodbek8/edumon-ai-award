'use client';

import {
	handleApiError,
	useAIFunctionControllerAnalysisOfStudent,
} from '@esm-front/shared';
import {
	Button,
	Dialog,
	DialogClose,
	DialogContentWithoutClose,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
	FlexibleDateRangePicker,
} from '@esm-front/shared-ui';
import type { AnalysisOfStudentResponse } from '@esm-front/shared/types';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import {
	BotIcon,
	CalendarIcon,
	EyeIcon,
	SearchIcon,
	SparklesIcon,
} from 'lucide-react';
import { useState } from 'react';
import type { DateRange } from 'react-day-picker';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import AiReportsAnalysis from './ai-reports-analysis';

interface StudentInsightsDialogProps {
	studentIdentifier: string;
	disableAiReports: boolean;
}

export function StudentInsightsDialog({
	studentIdentifier,
	disableAiReports,
}: StudentInsightsDialogProps) {
	const [open, setOpen] = useState(false);
	const { t } = useTranslation();
	const params = useParams<{ id: string }>();
	const { userData } = useUserStore();
	const [analysisData, setAnalysisData] =
		useState<AnalysisOfStudentResponse | null>(null);

	const [dateRange, setDateRange] = useState<DateRange | undefined>({
		from: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
		to: new Date(),
	});

	const [lastRequestedRange, setLastRequestedRange] = useState<DateRange | null>(
		null,
	);

	const { mutateAsync: analysisOfStudent, isPending } =
		useAIFunctionControllerAnalysisOfStudent({
			mutation: {
				onSuccess: (data) => {
					setAnalysisData(data as unknown as AnalysisOfStudentResponse);
				},
				onError: (error) => {
					handleApiError(error);
				},
			},
		});

	function generateAnalysis() {
		const from = dateRange?.from;
		const to = dateRange?.to;

		if (!from || !to) {
			toast.error('Sanalar kiritilishi shart');
			return;
		}

		if (
			lastRequestedRange &&
			lastRequestedRange.from?.toISOString() === from.toISOString() &&
			lastRequestedRange.to?.toISOString() === to.toISOString()
		) {
			toast.info("Bu sanalar bo'yicha tahlil allaqachon bajarilgan");
			return;
		}

		if (!params?.id) {
			toast.error('Guruh ID topilmadi');
			return;
		}

		if (!userData?.active_branch_id) {
			toast.error('Filial ID topilmadi');
			return;
		}

		analysisOfStudent({
			data: {
				from_date: from.toISOString(),
				to_date: to.toISOString(),
				student_id: studentIdentifier,
				group_id: params.id,
				organization_id: userData?.active_org_id!,
				language: localStorage.getItem('language') || 'uz',
			},
		}).then(() => {
			setLastRequestedRange({ from, to });
		});
	}

	function isSameDateRange(a?: DateRange, b?: DateRange) {
		return (
			a?.from?.toISOString() === b?.from?.toISOString() &&
			a?.to?.toISOString() === b?.to?.toISOString()
		);
	}

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogTrigger disabled={disableAiReports} asChild>
				<Button
					disabled={disableAiReports}
					variant="ghost"
					size="icon"
					className="size-8 cursor-pointer rounded-full border-0 text-muted-foreground hover:bg-primary/10 hover:text-primary"
				>
					<EyeIcon className="h-4 w-4" />
				</Button>
			</DialogTrigger>
			<DialogContentWithoutClose className="max-w-screen-xl px-0 w-full max-h-[calc(100vh-5rem)] overflow-hidden">
				<DialogHeader className="px-5 pb-3 border-b">
					<div className="flex items-center justify-between gap-3">
						<div className="flex items-center gap-3">
							<div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10">
								<SparklesIcon className="size-4 text-primary" />
							</div>
							<DialogTitle className="xl:text-lg lg:text-base text-sm font-semibold">
								{t('Talaba faoliyat tahlili')}
							</DialogTitle>
						</div>
						<div className="flex items-center gap-3">
							<FlexibleDateRangePicker
								className="w-auto max-w-64"
								popoverPlacement="bottom"
								align="end"
								range={{ from: dateRange?.from, to: dateRange?.to }}
								onChange={setDateRange}
							/>
							<Button
								loading={isPending}
								disabled={
									!dateRange?.from ||
									!dateRange?.to ||
									isSameDateRange(dateRange, lastRequestedRange || undefined)
								}
								onClick={() => generateAnalysis()}
								icon={<SearchIcon className="w-4 h-4" />}
								className="shrink-0"
							>
								{t('Tahlil qilish')}
							</Button>
						</div>
					</div>
				</DialogHeader>

				<div>
					{analysisData ? (
						<AiReportsAnalysis
							analysisData={analysisData}
							isPending={isPending}
							selectedRange={{
								from: dateRange?.from?.toISOString() as string,
								to: dateRange?.to?.toISOString() as string,
							}}
						/>
					) : (
						<div className="flex flex-col items-center justify-center min-h-80 px-6 py-8">
							<div className="flex flex-col items-center text-center max-w-md">
								<div className="relative mb-5">
									<div className="flex size-16 items-center justify-center rounded-2xl bg-muted/60">
										<BotIcon className="size-7 text-muted-foreground/60" />
									</div>
									<div className="absolute -right-1 -top-1 flex size-6 items-center justify-center rounded-full bg-primary shadow-sm">
										<CalendarIcon className="size-3 text-primary-foreground" />
									</div>
								</div>

								<h3 className="text-base font-medium mb-2">{t('Sanalarni tanlang')}</h3>
								<p className="text-sm text-muted-foreground leading-relaxed mb-5">
									{t(
										"Talabaning darslardagi faolligi, amaliy mashg'ulotlardagi ishtiroki va umumiy o'sish dinamikasini ko'rish uchun yuqoridagi sanalarni tanlang.",
									)}
								</p>

								<div className="w-full rounded-lg border bg-muted/30 p-3 text-left">
									<ul className="space-y-2 text-xs text-muted-foreground">
										<li className="flex items-start gap-2">
											<span className="mt-0.5 size-1 shrink-0 rounded-full bg-primary" />
											<span>
												{t(
													"Sanalarni aniq tanlang — tizim faqat shu oraliqdagi ma'lumotlarni ko'rib chiqadi.",
												)}
											</span>
										</li>
										<li className="flex items-start gap-2">
											<span className="mt-0.5 size-1 shrink-0 rounded-full bg-primary" />
											<span>
												{t(
													'AI talabaning kuchli va kuchsiz tomonlarini aniqlab, tavsiyalar beradi.',
												)}
											</span>
										</li>
									</ul>
								</div>
							</div>
						</div>
					)}
				</div>
			</DialogContentWithoutClose>
		</Dialog>
	);
}
