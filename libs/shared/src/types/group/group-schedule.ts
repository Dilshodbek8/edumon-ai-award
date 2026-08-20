import type { RoomType } from '@esm-front/shared/types';

type ScheduleGroupData = {
	group: string;
	start_time: string;
	end_time: string;
	room_id: string;
	room: RoomType;
};

export type ScheduleGroup = {
	[key: string]: ScheduleGroupData[];
};

type ScheduleRoomData = {
	dates: ScheduleGroup;
	room: RoomType;
};

export type ScheduleRoom = {
	[key: string]: ScheduleRoomData;
};

type ScheduleEventDetails = {
	title: string;
	room?: string;
	group?: string;
	startTime: string;
	endTime?: string;
	date: string;
};

export type EventDetailsProps = {
	readonly isOpen: boolean;
	readonly onOpenChange: (open: boolean) => void;
	readonly eventData?: ScheduleEventDetails;
};
