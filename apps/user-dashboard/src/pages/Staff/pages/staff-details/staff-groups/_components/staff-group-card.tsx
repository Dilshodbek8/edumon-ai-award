import { useLocale } from '@esm-front/shared/hooks';
import {
	Badge,
	Button,
	Card,
	CardContent,
	CardDescription,
	EllipsesText,
} from '@esm-front/shared-ui';
import type { GroupTeacher } from '@esm-front/shared/types';
import { formatCurrency, formatDateLocal } from '@esm-front/shared/utils';
import { Users2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { SeeDetailsTrigger } from './see-staff-details-of-group';

interface StaffGroupCardProps {
	readonly item: GroupTeacher;
}

export function StaffGroupCard({ item }: StaffGroupCardProps) {
	const { t } = useTranslation();
	const { id } = useParams<{ id: string }>();
	const { currentLocalDateStringLang } = useLocale();

	return (
		<Card className="bg-gray-50 dark:bg-background relative rounded-sm">
			<CardContent className="max-h-40 rounded border bg-background p-4">
				<div className="flex gap-4">
					<div className="mt-3">
						<Button size="icon" variant="outline" className="size-12 rounded-full">
							<Users2 className="text-primary" size={24} />
						</Button>
					</div>
					<div>
						{item.teacher_id && id === item.teacher_id ? (
							<div className="absolute top-1 right-2">
								<Badge variant="outline" className="text-xs font-normal">
									{t("Asosiy o'qituvchi")}
								</Badge>
							</div>
						) : (
							<div className="absolute top-1 right-2">
								<Badge variant="outline" className="text-xs font-normal">
									{t("Yordamchi o'qituvchi")}
								</Badge>
							</div>
						)}
						<EllipsesText
							side="bottom"
							align="center"
							name={item?.name}
							className="inline-block max-w-52 text-foreground mt-3"
						/>
						<CardDescription>{formatDateLocal(item?.started_at)}</CardDescription>
					</div>
				</div>
				<div className="flex items-center justify-between pt-4 pl-2">
					<p className="font-medium text-foreground text-xl">
						{formatCurrency(item?.course_cost, currentLocalDateStringLang, 'UZS', 0)}
					</p>
				</div>
			</CardContent>
			<SeeDetailsTrigger item={item} />
		</Card>
	);
}
