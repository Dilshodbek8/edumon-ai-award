import { useTranslationHook, useLocale } from '@esm-front/shared/hooks';
import {
	Badge,
	Button,
	Credenza,
	CredenzaClose,
	CredenzaContent,
	CredenzaDescription,
	CredenzaFooter,
	CredenzaHeader,
	CredenzaTitle,
	GroupOfStudentBadge,
} from '@esm-front/shared-ui';
import {
	CourseTypeEnum,
	type GroupOfStudentEnum,
} from '@esm-front/shared/enum';
import type { GroupTeacher } from '@esm-front/shared/types';
import { formatCurrency, formatDateLocal } from '@esm-front/shared/utils';
import { ArrowRight, MinusIcon, Users2 } from 'lucide-react';
import { type ReactNode, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StaffSalaryCheck } from './salary-check-tsx';

interface Props {
	readonly item: GroupTeacher;
}

export function SeeDetailsTrigger({ item }: Props) {
	const { t } = useTranslation();
	const { translate } = useTranslationHook();
	const [isView, setIsView] = useState(false);
	const { currentLocalDateStringLang } = useLocale();

	const groupTeachingTypeOptions = useMemo(
		() => [
			{ label: t('Offline'), value: CourseTypeEnum.OFFLINE },
			{ label: t('Online'), value: CourseTypeEnum.ONLINE },
		],
		[t],
	);

	const toggleView = () => setIsView((prev) => !prev);

	return (
		<Credenza open={isView} onOpenChange={setIsView}>
			<div
				onClick={toggleView}
				className="flex cursor-pointer items-center justify-between border rounded-b-sm p-4 text-primary transition-all duration-300 ease-in-out"
			>
				<p className="font-normal text-base text-primary">{t('Batafsil')}</p>
				<ArrowRight className="lg:size-5 size-4 text-primary" />
			</div>
			<CredenzaContent className="md:max-w-2xl max-w-full w-full border-none px-0 pb-0">
				<CredenzaHeader className="px-4">
					<Button size="icon" variant="secondary" className="h-12 w-12 rounded-full">
						<Users2 />
					</Button>
					<CredenzaTitle className="font-medium md:text-xl text-lg">
						{item?.name}
					</CredenzaTitle>
					<CredenzaDescription className="text-sm lg:text-base">
						{t("Bu yerda guruhning batafsil ma'lumotlarini ko'rish mumkin.")}
					</CredenzaDescription>
				</CredenzaHeader>
				<div className="flex h-full flex-col justify-around gap-2">
					<div className="h-full space-y-6 px-6 py-4 overflow-y-auto">
						<ul className="space-y-4 flex flex-col gap-2">
							{item.status && (
								<ListItem
									label={t('Holat')}
									value={
										<GroupOfStudentBadge status={item.status as GroupOfStudentEnum} />
									}
								/>
							)}
							{item.payment_type && (
								<ListItem
									label={t("To'lov turi")}
									value={translate(item?.payment_type, 'name')}
								/>
							)}
							<StaffSalaryCheck group={item} />
							<ListItem
								label={t('Kursni narxi')}
								value={formatCurrency(
									item?.course_cost,
									currentLocalDateStringLang,
									'UZS',
									0,
								)}
							/>
							<ListItem
								label={t('Guruh yaratilgan sana')}
								value={formatDateLocal(item?.created_at)}
							/>
							<ListItem
								label={t("Guruh ta'lim turi")}
								value={
									groupTeachingTypeOptions.find(
										({ value }) => value === item?.group_type,
									)?.label || <MinusIcon />
								}
							/>
							<ListItem
								label={t('Yordamchi xodimlar')}
								value={
									item?.assistants_ids?.length ? (
										<Badge variant="secondary" className="text-xs">
											{item?.assistants_ids?.length}
										</Badge>
									) : (
										<Badge variant="secondary" className="text-xs">
											{t('Mavjud emas')}
										</Badge>
									)
								}
							/>
							{item.started_at && (
								<ListItem
									label={t("Qo'shilgan sana")}
									value={
										item?.started_at ? formatDateLocal(item?.started_at) : <MinusIcon />
									}
								/>
							)}
							{item.completed_at && (
								<ListItem
									label={t('Yakunlanish sanasi')}
									value={
										item?.completed_at ? (
											formatDateLocal(item?.completed_at)
										) : (
											<MinusIcon />
										)
									}
								/>
							)}
						</ul>
					</div>
					<CredenzaFooter className="sticky bottom-0 left-0 w-full bg-background border-t">
						<div className="flex w-full justify-center gap-4 p-4 align-middle">
							<CredenzaClose asChild>
								<Button
									variant="outline"
									className="w-full shadow-none hover:bg-background"
								>
									{t('Bekor qilish')}
								</Button>
							</CredenzaClose>
						</div>
					</CredenzaFooter>
				</div>
			</CredenzaContent>
		</Credenza>
	);
}

const ListItem = ({ label, value }: { label: string; value: ReactNode }) => (
	<li className="flex items-center justify-between">
		<div className="flex items-center space-x-3">
			<p className="font-normal lg:text-base text-foreground text-sm">{label}</p>
		</div>
		<p className="font-normal lg:text-base text-sm">{value}</p>
	</li>
);
