import { TabsList, TabsTrigger } from '@esm-front/shared-ui';
import { ScheduleByEnum } from '@esm-front/shared/enum';
import { useTranslation } from 'react-i18next';

export function ScheduleTabList() {
	const { t } = useTranslation();

	return (
		<TabsList className="mb-1 flex h-9 items-center justify-start gap-0.5 overflow-y-hidden bg-secondary/50 p-0.5 responsive-mobile:overflow-x-auto md:w-max w-full rounded-lg">
			<TabsTrigger
				value={ScheduleByEnum.GROUP}
				className="h-8 rounded-md px-4 text-sm font-medium data-[state=active]:bg-background data-[state=active]:shadow-sm data-[state=active]:text-foreground text-muted-foreground transition-all"
			>
				{t("Guruh bo'yicha")}
			</TabsTrigger>
			<TabsTrigger
				value={ScheduleByEnum.ROOM}
				className="h-8 rounded-md px-4 text-sm font-medium data-[state=active]:bg-background data-[state=active]:shadow-sm data-[state=active]:text-foreground text-muted-foreground transition-all"
			>
				{t("Xona bo'yicha")}
			</TabsTrigger>
		</TabsList>
	);
}
