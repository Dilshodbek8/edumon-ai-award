import { parseAsString, useQueryState } from 'nuqs';
import { useLocale } from '@esm-front/shared/hooks';
import {
	Balance,
	Button,
	Credenza,
	CredenzaClose,
	CredenzaContent,
	CredenzaDescription,
	CredenzaFooter,
	CredenzaHeader,
	EllipsesText,
	FinancialSituationBadge,
	GroupOfStudentBadge,
} from '@esm-front/shared-ui';
import type { StudentOfGroup } from '@esm-front/shared/types';
import { formatCurrency, formatDateLocal } from '@esm-front/shared/utils';
import { getDayLabel } from '@esm-front/shared/variables';
import { ArrowRight, MinusIcon, UsersRoundIcon } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

interface SeeDetailsTriggerProps {
	item: StudentOfGroup;
}

export function SeeDetailsTrigger({ item }: SeeDetailsTriggerProps) {
	const { t } = useTranslation();
	const [, setId] = useQueryState('id', parseAsString);
	const [isView, setIsView] = useState(false);
	const { currentLocalDateStringLang } = useLocale();
	const formattedDate = formatDateLocal(item?.started_at);
	const formattedCompletedDate = formatDateLocal(item?.completed_at);
	const formattedLastPayment = formatDateLocal(item?.last_payment_date ?? '');
	const formattedNextPayment = formatDateLocal(item?.next_payment_date ?? '');

	const classDays = item?.class_days ?? [];
	const balance = item?.student_info?.balance ?? 0;

	return (
		<Credenza
			open={isView}
			onOpenChange={(open) => {
				if (!open) setId(null);
				setIsView(open);
			}}
		>
			<div
				onClick={() => setIsView(!isView)}
				className="flex cursor-pointer items-center justify-between p-4 text-primary"
			>
				<p className="cursor-pointer text-base text-primary hover:underline">
					{t('Batafsil')}
				</p>
				<div>
					<ArrowRight className="h-5 w-5 cursor-pointer text-pretty" />
				</div>
			</div>
			<CredenzaContent className="flex flex-col px-0 pb-0 md:max-w-md max-w-full w-full">
				<CredenzaHeader className="my-2 px-4 shrink-0">
					<Button
						variant="outline"
						size="icon"
						className="my-2 [&_svg:not([class*='size-'])]:size-5 h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background"
					>
						<UsersRoundIcon className="h-5 w-5" />
					</Button>
					<EllipsesText
						side="bottom"
						align="center"
						name={item?.name}
						className="inline-block max-w-96 font-medium text-foreground lg:text-xl text-lg"
					/>
					<CredenzaDescription>
						{t("Bu yerdan talabaning guruh ma'lumotlarini ko'rishingiz mumkin")}
					</CredenzaDescription>
				</CredenzaHeader>
				<div className="flex-1 min-h-0 overflow-y-auto px-4">
					<ul className="mt-3 flex flex-col gap-1">
						{item.status && (
							<li className="my-2 flex items-center justify-between">
								<span className="text-base text-gray-600 dark:text-foreground">
									{t('Holat')}
								</span>
								<GroupOfStudentBadge status={item.status} />
							</li>
						)}
						{item?.group_type && (
							<li className="my-2 flex items-center justify-between">
								<span className="text-base text-gray-600 dark:text-foreground">
									{t('Guruh turi')}
								</span>
								<span className="font-medium text-base">
									{item.group_type === 'ONLINE' ? t('Online') : t('Offline')}
								</span>
							</li>
						)}
						{item?.course?.name && (
							<li className="my-2 flex items-start justify-between gap-4">
								<span className="text-base text-gray-600 dark:text-foreground">
									{t('Kurs nomi')}
								</span>
								<span className="font-medium text-base text-right">
									{item.course.name}
								</span>
							</li>
						)}
						<li className="my-2 flex items-center justify-between">
							<span className="text-base text-gray-600 dark:text-foreground">
								{t('Kursni narxi')}
							</span>
							<span className="font-medium text-base">
								{formatCurrency(
									item?.course_cost,
									currentLocalDateStringLang,
									'UZS',
									0,
								)}
							</span>
						</li>
						<li className="my-2 flex items-start justify-between gap-4">
							<span className="text-base text-gray-600 dark:text-foreground shrink-0">
								{t('Dars kunlari')}
							</span>
							{classDays.length > 0 ? (
								<div className="flex flex-col items-end gap-1">
									{classDays.map((d) => (
										<span key={d.id} className="font-medium text-base">
											{getDayLabel(d.day, t)} {d.start_time}–{d.end_time}
										</span>
									))}
								</div>
							) : (
								<MinusIcon />
							)}
						</li>
						<li className="my-2 flex items-center justify-between">
							<span className="text-base text-gray-600 dark:text-foreground">
								{t('Talaba xonasi')}
							</span>
							<span className="font-medium text-base">
								{item?.room?.name || <MinusIcon />}
							</span>
						</li>
						<li className="my-2 flex items-center justify-between">
							<span className="text-base text-gray-600 dark:text-foreground">
								{t("O'qituvchisi")}
							</span>
							<span className="font-medium text-base">
								{item?.teacher?.first_name} {item?.teacher?.last_name}
							</span>
						</li>
						<li className="my-2 flex items-center justify-between">
							<span className="text-base text-gray-600 dark:text-foreground">
								{t("Talaba qo'shilgan sana")}
							</span>
							{formattedDate ? (
								<span className="font-medium text-base">{formattedDate}</span>
							) : (
								<MinusIcon />
							)}
						</li>
						<li className="my-2 flex items-center justify-between">
							<span className="text-base text-gray-600 dark:text-foreground">
								{t('Yakunlanish sanasi')}
							</span>
							<span className="font-medium text-base">
								{formattedCompletedDate ? formattedCompletedDate : <MinusIcon />}
							</span>
						</li>
						<li className="my-2 flex items-center justify-between">
							<span className="text-base text-gray-600 dark:text-foreground">
								{t("Oxirgi to'lov sanasi")}
							</span>
							<span className="font-medium text-base">
								{formattedLastPayment ? formattedLastPayment : <MinusIcon />}
							</span>
						</li>
						<li className="my-2 flex items-center justify-between">
							<span className="text-base text-gray-600 dark:text-foreground">
								{t("Keyingi to'lov sanasi")}
							</span>
							<span className="font-medium text-base">
								{formattedNextPayment ? formattedNextPayment : <MinusIcon />}
							</span>
						</li>
						{item?.student_info?.financial_status_in_group && (
							<li className="my-2 flex items-center justify-between">
								<span className="text-base text-gray-600 dark:text-foreground">
									{t('Moliyaviy xolati')}
								</span>
								<FinancialSituationBadge
									financial_status_in_group={item.student_info.financial_status_in_group}
								/>
							</li>
						)}
						<li className="my-2 flex items-center justify-between">
							<span className="text-base text-gray-600 dark:text-foreground">
								{t('Hisobi')}
							</span>
							<Balance
								amount={balance}
								locale={currentLocalDateStringLang}
								className="text-base"
							/>
						</li>
					</ul>
				</div>
				<CredenzaFooter className="shrink-0 w-full bg-background border-t p-4">
					<CredenzaClose asChild>
						<Button
							variant="outline"
							className="w-full shadow-none hover:bg-background"
						>
							{t('Bekor qilish')}
						</Button>
					</CredenzaClose>
				</CredenzaFooter>
			</CredenzaContent>
		</Credenza>
	);
}
