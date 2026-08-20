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

// Deterministic color palette for group events
const GROUP_COLORS = [
	{ bg: 'hsl(258 90% 66% / 0.12)', border: 'hsl(258 90% 55%)', dot: '#7C3AED' },
	{ bg: 'hsl(213 94% 58% / 0.12)', border: 'hsl(213 94% 48%)', dot: '#2563EB' },
	{ bg: 'hsl(160 84% 39% / 0.12)', border: 'hsl(160 84% 32%)', dot: '#059669' },
	{ bg: 'hsl(45 96% 53% / 0.14)', border: 'hsl(45 80% 42%)', dot: '#D97706' },
	{ bg: 'hsl(350 89% 60% / 0.12)', border: 'hsl(350 89% 50%)', dot: '#DB2777' },
	{ bg: 'hsl(199 89% 48% / 0.12)', border: 'hsl(199 89% 38%)', dot: '#0284C7' },
	{ bg: 'hsl(24 95% 53% / 0.12)', border: 'hsl(24 95% 43%)', dot: '#EA580C' },
	{ bg: 'hsl(174 72% 40% / 0.12)', border: 'hsl(174 72% 32%)', dot: '#0D9488' },
];

function getGroupColor(name: string) {
	let hash = 0;
	for (let i = 0; i < name.length; i++) {
		hash = ((hash << 5) - hash + name.charCodeAt(i)) | 0;
	}
	return GROUP_COLORS[Math.abs(hash) % GROUP_COLORS.length];
}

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
	const { currentLanguage, currentLocale } = useLocale();
	const [isCredenzaOpen, setIsCredenzaOpen] = useState(false);
	const [selectedEvent, setSelectedEvent] = useState<any>(null);
	const { isMobile } = useDeviceWidth();
	const [mobileView, setMobileView] = useState<'timeGridDay' | 'listWeek'>(
		'timeGridDay',
	);

	const calendarRef = useRef<FullCalendar>(null);

	// Index matches JS getDay(): 0=Sunday, 1=Monday, ..., 6=Saturday
	const DAY_NAMES_SHORT = ['Yak', 'Dush', 'Sesh', 'Chor', 'Pay', 'Juma', 'Shan'];

	const customizedUzLocale: LocaleInput = {
		code: 'uz',
		firstDay: 1, // week starts on Monday, matching en-GB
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

			eventsByDate[date] = dayEvents.map((event, index) => {
				const color = getGroupColor(event.group || '');
				return {
					id: `${date}-${event.room_id}-${index}`,
					title: event.group,
					start: `${date}T${event.start_time}`,
					end: `${date}T${event.end_time}`,
					backgroundColor: color.bg,
					borderColor: color.border,
					textColor: 'inherit',
					extendedProps: {
						room: event.room?.name,
						group: event.group,
						date: date,
						dot: color.dot,
					},
				};
			});
		});

		return eventsByDate;
	}, [scheduleData]);

	const handleEventClick = (eventInfo: EventClickArg) => {
		const { start, end, title, extendedProps } = eventInfo.event;
		setSelectedEvent({
			title,
			startTime: start ? format(start, 'HH:mm') : undefined,
			endTime: end ? format(end, 'HH:mm') : undefined,
			date: extendedProps.date,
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
						customButtons={{
							mobileToggle: {
								text: mobileView === 'timeGridDay' ? 'List' : 'Day',
								click: toggleMobileView,
							},
						}}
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
						locales={[ruLocale, enLocale, customizedUzLocale]}
						locale={getLocale(currentLanguage)}
						selectable={false}
						selectMirror={true}
						dayMaxEvents={maxEventsPerDay}
						weekends={true}
						nowIndicator={true}
						ref={calendarRef}
						eventContent={(arg) => {
							const { event, view } = arg;
							const dot = event.extendedProps?.dot || '#7C3AED';
							if (view.type === 'dayGridMonth') {
								return {
									html: `<div style="display:flex;align-items:center;gap:4px;overflow:hidden;padding:1px 2px;">
										<span style="display:inline-block;width:6px;height:6px;border-radius:50%;background:${dot};flex-shrink:0;"></span>
										<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:0.71rem;font-weight:500;color:hsl(var(--foreground));">${event.title}</span>
									</div>`,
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
