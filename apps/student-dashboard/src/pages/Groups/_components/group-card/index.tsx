import { useLocale } from '@esm-front/shared/hooks';
import {
	Button,
	Card,
	CardContent,
	CardDescription,
	EllipsesText,
	GroupOfStudentBadge,
} from '@esm-front/shared-ui';
import type { StudentOfGroup } from '@esm-front/shared/types';
import { formatCurrency, formatDateLocal } from '@esm-front/shared/utils';
import { ArrowRight, Users2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { routePaths } from '../../../../routes/route-paths';

interface Props {
	item: StudentOfGroup;
}

export const GroupCard = ({ item }: Props) => {
	const formattedDate = formatDateLocal(item?.started_at);
	const { t } = useTranslation();
	const navigate = useNavigate();
	const { currentLocalDateStringLang } = useLocale();
	return (
		<Card className="bg-gray-50 dark:bg-background">
			<CardContent className="max-h-40 rounded-lg border bg-background p-3 sm:p-4">
				<div className="flex gap-3 sm:gap-4">
					<div>
						<Button
							size="icon"
							variant="outline"
							className="size-10 sm:size-14 rounded-full"
						>
							<Users2 className="text-primary h-5 w-5 sm:h-6 sm:w-6" />
						</Button>
					</div>
					<div className="min-w-0 flex-1">
						<EllipsesText
							name={item?.name}
							className="font-medium text-base sm:text-lg md:text-xl"
						/>
						<CardDescription className="text-xs sm:text-sm">
							{formattedDate}
						</CardDescription>
					</div>
				</div>
				<div className="flex items-center justify-between pt-3 sm:pt-4 pl-1 sm:pl-2">
					<p className="font-medium text-foreground text-base sm:text-lg md:text-xl">
						{formatCurrency(item?.course_cost, currentLocalDateStringLang, 'UZS', 0)}
					</p>
					<GroupOfStudentBadge status={item?.status} />
				</div>
			</CardContent>
			<button
				type="button"
				onClick={() => {
					navigate(`${routePaths.groups}/${item?.id}?groupName=${item.name}`);
				}}
				className="flex w-full cursor-pointer items-center justify-between border-none bg-transparent p-2 text-primary"
			>
				<p className="cursor-pointer text-sm sm:text-base text-primary hover:underline">
					{t('Batafsil')}
				</p>
				<ArrowRight className="h-4 w-4 sm:h-5 sm:w-5 cursor-pointer text-pretty" />
			</button>
		</Card>
	);
};
