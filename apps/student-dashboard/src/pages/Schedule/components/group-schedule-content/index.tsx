import { useDeviceWidth, useLocale } from '@esm-front/shared/hooks';
import { Card, cn } from '@esm-front/shared-ui';
import type { ScheduleGroup } from '@esm-front/shared/types';
import type { EventClickArg, LocaleInput } from '@fullcalendar/core';
import enLocale from '@fullcalendar/core/locales/en-gb';
import ruLocale from '@fullcalendar/core/locales/ru';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import listPlugin from '@fullcalendar/list';
import FullCalendar from '@fullcalendar/react';
import timeGridPlugin from '@fullcalendar/timegrid';
import { format } from 'date-fns';
import { motion } from 'framer-motion';
import { type FC, useMemo, useRef, useState } from 'react';
import { EventDetailsModal } from '../event-details-modal';

interface Props {
	readonly scheduleData?: ScheduleGroup;
	readonly onEventClick?: (eventInfo: EventClickArg) => void;
	readonly maxEventsPerDay?: number;
}

const FullCalendarGroupSchedule: FC<Props> = ({
	scheduleData,
	onEventClick,
	maxEventsPerDay = 4,
}) => {
	const { currentLanguage } = useLocale();
	const [isCredenzaOpen, setIsCredenzaOpen] = useState(false);
	const [selectedEvent, setSelectedEvent] = useState<any>(null);
	const { isMobile } = useDeviceWidth();
	const [mobileView, setMobileView] = useState<'timeGridDay' | 'listWeek'>(
		'timeGridDay',
	);
	const calendarRef = useRef<FullCalendar>(null);

	const DAY_NAMES_SHORT = ['Dush', 'Sesh', 'Chor', 'Pay', 'Juma', 'Shan', 'Yak'];

	const customizedUzLocale: LocaleInput = {
		code: 'uz',
		dayHeaderContent: (arg) => DAY_NAMES_SHORT[arg.date.getDay()],
		buttonText: {
			prev: 'Oldingi',
			next: 'Keyingi',
			today: 'Bugun',
			month: 'Oy',
			week: 'Hafta',
			day: 'Kun',
			list: "Ro'yxat",
		},
		weekText: 'Hafta',
		allDayText: "Kun bo'yi",
		moreLinkText: 'Yana',
		noEventsText: "Voqealar yo'q",
	};

	const getLocale = (language: string) => {
		switch (language) {
			case 'uz':
				return customizedUzLocale;
			case 'ru':
				return ruLocale;
			default:
				return enLocale;
		}
	};

	const events = useMemo(() => {
		if (!scheduleData) return [];

		const eventsByDate: Record<string, any[]> = {};

		Object.entries(scheduleData).forEach(([date, dayEvents]) => {
			if (!Array.isArray(dayEvents)) return;

			eventsByDate[date] = dayEvents.map((event, index) => ({
				id: `${date}-${event.room_id}-${index}`,
				title: event.group,
				start: `${date}T${event.start_time}`,
				end: `${date}T${event.end_time}`,
				extendedProps: {
					room: event.room?.name,
					group: event.group,
					date: date,
				},
			}));
		});

		return eventsByDate;
	}, [scheduleData]);

	const handleEventClick = (eventInfo: EventClickArg) => {
		const { start, end, title, extendedProps } = eventInfo.event;
		setSelectedEvent({
			title,
			startTime: start?.toLocaleTimeString([], {
				hour: '2-digit',
				minute: '2-digit',
				hour12: false,
			}),
			endTime: end?.toLocaleTimeString([], {
				hour: '2-digit',
				minute: '2-digit',
				hour12: false,
			}),
			date: format(new Date(extendedProps.date), 'yyyy-MM-dd'),
			room: extendedProps.room,
			group: extendedProps.group,
		});
		setIsCredenzaOpen(true);
		onEventClick?.(eventInfo);
	};

	const toggleMobileView = () => {
		const newView = mobileView === 'timeGridDay' ? 'listWeek' : 'timeGridDay';
		setMobileView(newView);
		calendarRef.current?.getApi().changeView(newView);
	};

	const headerToolbar = isMobile
		? {
				left: 'prev,next today',
				center: 'title',
				right: 'mobileToggle',
			}
		: {
				left: 'prev,next today',
				center: 'title',
				right: 'dayGridMonth,timeGridWeek,timeGridDay,listWeek',
			};

	const customButtons = isMobile
		? {
				mobileToggle: {
					text: mobileView === 'timeGridDay' ? 'List' : 'Day',
					click: toggleMobileView,
				},
			}
		: {};

	const initialView = isMobile ? mobileView : 'dayGridMonth';

	return (
		<>
			<motion.div
				initial={{ opacity: 0, y: 20 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.4, ease: 'easeOut' }}
			>
				<Card className={cn('w-full border-none bg-transparent')}>
					<FullCalendar
						plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin, listPlugin]}
						initialView={initialView}
						headerToolbar={headerToolbar}
						// @ts-expect-error
						customButtons={customButtons}
						views={{
							dayGridMonth: {
								titleFormat: {
									year: 'numeric',
									month: 'long',
									day: 'numeric',
								},
								eventLimit: maxEventsPerDay,
								eventLimitClick: 'popover',
							},
							timeGridWeek: {
								titleFormat: {
									year: 'numeric',
									month: 'short',
									day: '2-digit',
								},
								eventLimit: maxEventsPerDay,
							},
							timeGridDay: {
								titleFormat: {
									year: 'numeric',
									month: 'short',
									day: '2-digit',
									weekday: 'short',
								},
							},
							listWeek: {
								titleFormat: {
									year: 'numeric',
									month: 'short',
								},
								listDayFormat: {
									weekday: 'short',
									month: 'short',
									day: '2-digit',
								},
								listDaySideFormat: false,
							},
						}}
						locales={[ruLocale, enLocale, customizedUzLocale]}
						locale={getLocale(currentLanguage)}
						events={Object.values(events).flat()}
						eventClick={handleEventClick}
						height="auto"
						themeSystem="standard"
						slotLabelFormat={{
							hour: 'numeric',
							minute: '2-digit',
							hour12: false,
						}}
						eventTimeFormat={{
							hour: 'numeric',
							minute: '2-digit',
							hour12: false,
						}}
						aspectRatio={isMobile ? 1 : 1.6}
						allDaySlot={false}
						editable={false}
						selectable={false}
						selectMirror={true}
						dayMaxEvents={maxEventsPerDay}
						weekends={true}
						nowIndicator={true}
						ref={calendarRef}
						eventContent={(arg) => {
							const { event, view } = arg;
							if (view.type === 'dayGridMonth') {
								return {
									html: `
                  <div class="fc-event-main">
                      <div class="fc-event-title">${event.title}</div>
                  </div>
              `,
								};
							}
							return true;
						}}
					/>
				</Card>
			</motion.div>

			<EventDetailsModal
				isOpen={isCredenzaOpen}
				onOpenChange={setIsCredenzaOpen}
				eventData={selectedEvent}
			/>
		</>
	);
};

export default FullCalendarGroupSchedule;
