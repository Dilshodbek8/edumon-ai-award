import {
	handleApiError,
	useSalaryControllerGetPayrollLineItems,
} from '@esm-front/shared';
import {
	Badge,
	Button,
	Sheet,
	SheetClose,
	SheetContent,
	SheetDescription,
	SheetFooter,
	SheetHeader,
	SheetTitle,
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from '@esm-front/shared-ui';
import { renderLineItemDescriptor } from '@esm-front/shared/utils';
import { FileText, Loader2 } from 'lucide-react';
import { type Dispatch, type SetStateAction, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

interface PayrollLineItemsTableProps {
	readonly open: boolean;
	readonly setOpen: Dispatch<SetStateAction<boolean>>;
	readonly staff_salary_log_id: string;
	readonly staffName?: string;
}

const LINE_ITEM_TYPE_LABELS: Record<string, string> = {
	BASE_SALARY: 'Asosiy maosh',
	PER_LESSON: 'Darslar uchun',
	PER_STUDENT: "O'quvchilar uchun",
	REVENUE_SHARE: 'Foiz',
	HOURLY: 'Soatlik',
	ADVANCE_DEDUCTION: "To'langan avans",
	MANUAL_BONUS: 'Bonus',
	MANUAL_PENALTY: 'Jarima',
	CANCELLATION_PAY: 'Bekor qilingan dars',
	REPLACEMENT_PAY: "O'rnini bosuvchi",
	REFUND_ADJUSTMENT: 'Qaytarish',
	RETRO_ADJUSTMENT: 'Retro tuzatish',
};

const LINE_ITEM_TYPE_COLORS: Record<string, string> = {
	BASE_SALARY:
		'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300',
	PER_LESSON:
		'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-300',
	PER_STUDENT:
		'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/20 dark:text-indigo-300',
	REVENUE_SHARE:
		'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300',
	HOURLY: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900/20 dark:text-cyan-300',
	ADVANCE_DEDUCTION:
		'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-300',
	MANUAL_BONUS:
		'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/20 dark:text-emerald-300',
	MANUAL_PENALTY: 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300',
	RETRO_ADJUSTMENT:
		'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300',
};

export function PayrollLineItemsTable({
	open,
	setOpen,
	staff_salary_log_id,
	staffName,
}: PayrollLineItemsTableProps) {
	const { t } = useTranslation();

	const {
		data: lineItems,
		isPending: isLoading,
		error,
		mutate,
	} = useSalaryControllerGetPayrollLineItems();

	useEffect(() => {
		if (open && staff_salary_log_id) {
			mutate({
				data: {
					staff_salary_log_id,
				},
			});
		}
	}, [open, staff_salary_log_id, mutate]);

	if (error) {
		handleApiError(error);
	}

	function formatCurrency(amount: number) {
		return new Intl.NumberFormat('uz-UZ', {
			style: 'decimal',
			minimumFractionDigits: 2,
			maximumFractionDigits: 2,
		}).format(amount);
	}

	// Group line items by type and calculate subtotals
	const groupedItems = useMemo(() => {
		if (!lineItems) return {};

		const groups: Record<string, { items: typeof lineItems; subtotal: number }> =
			{};

		lineItems.forEach((item) => {
			if (!groups[item.type]) {
				groups[item.type] = { items: [], subtotal: 0 };
			}
			groups[item.type].items.push(item);
			groups[item.type].subtotal += item.amount;
		});

		return groups;
	}, [lineItems]);

	const totalAmount = useMemo(() => {
		if (!lineItems) return 0;
		return lineItems.reduce((sum, item) => sum + item.amount, 0);
	}, [lineItems]);

	return (
		<Sheet open={open} onOpenChange={setOpen}>
			<SheetContent className="sm:max-w-4xl overflow-y-auto">
				<SheetHeader>
					<SheetTitle className="flex items-center gap-2">
						<FileText className="h-5 w-5" />
						{t('Maosh tafsilotlari (Audit)')}
					</SheetTitle>
					<SheetDescription>
						{staffName
							? t('{{name}} uchun barcha hisob-kitob qatorlari', { name: staffName })
							: t('Har bir hisob-kitob hodisasi uchun batafsil')}
					</SheetDescription>
				</SheetHeader>

				{isLoading ? (
					<div className="flex items-center justify-center py-12">
						<Loader2 className="h-8 w-8 animate-spin text-primary" />
					</div>
				) : lineItems && lineItems.length > 0 ? (
					<div className="space-y-6 py-6">
						{/* Summary */}
						<div className="rounded-lg bg-primary/5 border-2 border-primary/20 p-4">
							<div className="flex items-center justify-between">
								<span className="font-semibold">{t('Jami summa')}</span>
								<span className="text-2xl font-bold text-primary">
									{formatCurrency(totalAmount)} {t("so'm")}
								</span>
							</div>
							<div className="mt-2 text-sm text-muted-foreground">
								{lineItems.length} {t('ta qator')}
							</div>
						</div>

						{/* Grouped Line Items */}
						{Object.entries(groupedItems).map(([type, group]) => (
							<div key={type} className="space-y-2">
								<div className="flex items-center justify-between sticky top-0 bg-background pb-2">
									<div className="flex items-center gap-2">
										<Badge className={LINE_ITEM_TYPE_COLORS[type] || ''}>
											{t(LINE_ITEM_TYPE_LABELS[type] || type)}
										</Badge>
										<span className="text-sm text-muted-foreground">
											{group.items.length} {t('ta')}
										</span>
									</div>
									<span className="font-semibold">
										{formatCurrency(group.subtotal)} {t("so'm")}
									</span>
								</div>

								<div className="rounded-lg border overflow-hidden">
									<Table>
										<TableHeader>
											<TableRow>
												<TableHead>{t('Manba')}</TableHead>
												<TableHead className="text-right">{t('Stavka')}</TableHead>
												<TableHead className="text-right">{t('Miqdor')}</TableHead>
												<TableHead className="text-right">{t('Summa')}</TableHead>
											</TableRow>
										</TableHeader>
										<TableBody>
											{group.items.map((item) => (
												<TableRow key={item.id}>
													<TableCell>
														<div className="space-y-1">
															<div className="text-sm font-medium">
																{renderLineItemDescriptor(
																	(item as { descriptor?: never }).descriptor,
																	t,
																) || t("Tavsif yo'q")}
															</div>
															{item.lesson_date && (
																<div className="text-xs text-muted-foreground">
																	{t('Dars')}: {item.lesson_date}
																</div>
															)}
															{item.student_count_snapshot && (
																<div className="text-xs text-muted-foreground">
																	{t("O'quvchilar")}: {item.student_count_snapshot}
																</div>
															)}
															{item.duration_minutes_snapshot && (
																<div className="text-xs text-muted-foreground">
																	{t('Davomiyligi')}: {item.duration_minutes_snapshot}{' '}
																	{t('daqiqa')}
																</div>
															)}
														</div>
													</TableCell>
													<TableCell className="text-right tabular-nums">
														{formatCurrency(item.rate_snapshot)}
													</TableCell>
													<TableCell className="text-right tabular-nums">
														{item.quantity.toFixed(4)}
													</TableCell>
													<TableCell className="text-right tabular-nums font-medium">
														{formatCurrency(item.amount)}
													</TableCell>
												</TableRow>
											))}
										</TableBody>
									</Table>
								</div>
							</div>
						))}

						{/* Info Message */}
						<div className="rounded-lg border-l-4 border-blue-500 bg-blue-50 p-4 dark:bg-blue-950/20">
							<p className="text-sm text-blue-700 dark:text-blue-300">
								{t(
									"Bu qatorlar o'zgarmas audit jurnali hisoblanadi. Har bir hisob-kitob hodisasi uchun to'liq ma'lumot beradi.",
								)}
							</p>
						</div>
					</div>
				) : (
					<div className="py-12 text-center">
						<FileText className="mx-auto h-12 w-12 text-muted-foreground/50" />
						<p className="mt-2 text-sm text-muted-foreground">
							{t('Hisob-kitob qatorlari topilmadi')}
						</p>
					</div>
				)}

				<SheetFooter>
					<SheetClose asChild>
						<Button variant="outline">{t('Yopish')}</Button>
					</SheetClose>
				</SheetFooter>
			</SheetContent>
		</Sheet>
	);
}
