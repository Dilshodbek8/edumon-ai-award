import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	EllipsesText,
} from '@esm-front/shared-ui';
import type { EventDetailsProps } from '@esm-front/shared/types';
import { formatDateLocal } from '@esm-front/shared/utils';
import { CalendarDays, Clock, Home } from 'lucide-react';

import type { FC } from 'react';
import { useTranslation } from 'react-i18next';

export const EventDetailsModal: FC<EventDetailsProps> = ({
	isOpen,
	onOpenChange,
	eventData,
}) => {
	const { t } = useTranslation();

	if (!eventData) return null;

	return (
		<Dialog open={isOpen} onOpenChange={onOpenChange}>
			<DialogContent className="p-6 ">
				<DialogHeader className="pb-6">
					<DialogTitle className="font-medium lg:text-xl text-lg">
						<EllipsesText
							align="start"
							name={eventData.title}
							side="bottom"
							className="z-[100] max-w-xs"
						/>
					</DialogTitle>

					<DialogDescription>
						{t("Xona va Guruh bo'yicha batafsil ko'rish")}
					</DialogDescription>
				</DialogHeader>
				<div className="space-y-6">
					{/* Date */}
					<div className="flex items-center gap-3">
						<div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
							<CalendarDays className="h-5 w-5 text-primary" />
						</div>
						<div>
							<p className="text-muted-foreground text-sm">{t('Sana')}</p>
							<p className="font-medium">{formatDateLocal(eventData.date)}</p>
						</div>
					</div>

					{/* Time */}
					<div className="flex items-center gap-3">
						<div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
							<Clock className="h-5 w-5 text-primary" />
						</div>
						<div>
							<p className="text-muted-foreground text-sm">
								{t('Boshlanish & Tugash vaqti')}
							</p>
							<p className="font-medium">
								{eventData.startTime}
								{eventData.endTime && ` - ${eventData.endTime}`}
							</p>
						</div>
					</div>

					{/* Room */}
					{eventData.room && (
						<div className="flex items-center gap-3">
							<div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
								<Home className="h-5 w-5 text-primary" />
							</div>
							<div>
								<p className="text-muted-foreground text-sm">{t('Xona')}</p>
								<EllipsesText
									name={eventData.room}
									className="max-w-xs"
									align="start"
									side="bottom"
								/>
							</div>
						</div>
					)}
				</div>
			</DialogContent>
		</Dialog>
	);
};
