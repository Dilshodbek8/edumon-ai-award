import { useLocale } from '@esm-front/shared/hooks';
import { Card, cn } from '@esm-front/shared-ui';
import type { ScheduleRoom } from '@esm-front/shared/types';
import type { EventClickArg } from '@fullcalendar/core';
import enLocale from '@fullcalendar/core/locales/en-gb';
import ruLocale from '@fullcalendar/core/locales/ru';
import uzLocale from '@fullcalendar/core/locales/uz';
import interactionPlugin from '@fullcalendar/interaction';
import FullCalendar from '@fullcalendar/react';
import resourceDayGridPlugin from '@fullcalendar/resource-daygrid';
import resourceTimeGridPlugin from '@fullcalendar/resource-timegrid';
import resourceTimelinePlugin from '@fullcalendar/resource-timeline';
import { format } from 'date-fns';
import { motion } from 'framer-motion';
import { type FC, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { EventDetailsModal } from '../event-details-modal';

interface Props {
	readonly roomScheduleData: ScheduleRoom;
}

const FullCalendarScheduleRoom: FC<Props> = ({ roomScheduleData }) => {
	const { currentLanguage } = useLocale();
	const [isCredenzaOpen, setIsCredenzaOpen] = useState(false);
	const [selectedEvent, setSelectedEvent] = useState<any>(null);

	const { t } = useTranslation();

	const getLocale = (language: string) => {
		switch (language) {
			case 'uz':
				return uzLocale;
			case 'ru':
				return ruLocale;
			default:
				return enLocale;
		}
	};

	const resources = useMemo(
		() =>
			Object.values(roomScheduleData || {})
				.filter(({ room }) => room?.id && room.name)
				.map(({ room }) => ({
					id: room.id,
					title: `${room.name}`,
					seats: room.seats,
				})),
		[roomScheduleData],
	);

	const events = useMemo(() => {
		if (!roomScheduleData) return [];

		return Object.entries(roomScheduleData || {})
			.filter(([roomId, data]) => roomId && data.dates)
			.flatMap(([roomId, { dates }]) =>
				Object.entries(dates)
					.filter(([date, events]) => date && Array.isArray(events))
					.flatMap(([date, events]) =>
						events
							.filter((event) => event?.group && event.start_time && event.end_time)
							.map((event) => ({
								id: `${roomId}-${date}-${event.start_time}`,
								resourceId: roomId,
								title: event.group,
								start: `${date}T${event.start_time}`,
								end: `${date}T${event.end_time}`,
								extendedProps: {
									room: event.room_id,
									group: event.group,
									date: date,
								},
							})),
					),
			);
	}, [roomScheduleData]);

	const handleEventClick = (
		eventInfo: EventClickArg,
		selectedResource:
			| {
					id: string;
					title: string;
					seats: number;
			  }
			| undefined,
	) => {
		const { start, end, title, extendedProps } = eventInfo.event;

		setSelectedEvent({
			title: title,
			startTime: start ? format(start, 'HH:mm') : undefined,
			endTime: end ? format(end, 'HH:mm') : undefined,
			date: extendedProps.date,
			room: selectedResource?.title,
			teacher: extendedProps.teacher,
			group: extendedProps.group,
		});
		setIsCredenzaOpen(true);
	};

	if (resources.length === 0) return null;
	if (!roomScheduleData || Object.keys(roomScheduleData || {}).length === 0)
		return null;

	return (
		<motion.div
			initial={{ opacity: 0, y: 20 }}
			animate={{ opacity: 1, y: 0 }}
			exit={{ opacity: 0, y: -20 }}
			transition={{ duration: 0.3, ease: 'easeInOut' }}
		>
			<Card
				className={cn(
					'h-[800px] w-full border-none',
					'dark:bg-background',
					'overflow-hidden rounded-xl',
				)}
			>
				<FullCalendar
					plugins={[
						resourceTimelinePlugin,
						resourceDayGridPlugin,
						resourceTimeGridPlugin,
						interactionPlugin,
					]}
					nowIndicator={true}
					eventClick={(event) => {
						const selectedResource = resources?.find((resource) => {
							return event.event?._def?.resourceIds?.includes(resource.id);
						});
						handleEventClick(event, selectedResource);
					}}
					locale={getLocale(currentLanguage)}
					initialView="resourceTimelineDay"
					headerToolbar={{
						left: 'prev,next today',
						center: 'title',
						right: 'resourceTimelineDay,resourceTimelineWeek',
					}}
					views={{
						resourceTimelineDay: {
							titleFormat: {
								day: 'numeric',
								weekday: 'short',
							},
							slotLabelFormat: [
								{
									hour: '2-digit',
									minute: '2-digit',
									hour12: false,
								},
							],
						},
						resourceTimelineWeek: {
							titleFormat: {
								month: 'short',
								day: 'numeric',
							},
							slotLabelFormat: [
								{
									hour: '2-digit',
									minute: '2-digit',
									hour12: false,
								},
							],
						},
					}}
					eventTimeFormat={{
						hour: '2-digit',
						minute: '2-digit',
						hour12: false,
					}}
					resourceAreaColumns={[
						{
							field: 'title',
							headerContent: t('Xona nomi'),
						},
						{
							field: 'seats', // Fixed typo from 'seats' to 'seats'
							headerContent: t("O'rindiqlar soni"),
						},
					]}
					resources={resources}
					events={events}
					selectable={true}
					selectMirror={true}
					dayMaxEvents={true}
					resourceAreaWidth="400px"
				/>
				<EventDetailsModal
					isOpen={isCredenzaOpen}
					onOpenChange={setIsCredenzaOpen}
					eventData={selectedEvent}
				/>
			</Card>
		</motion.div>
	);
};

export default FullCalendarScheduleRoom;
