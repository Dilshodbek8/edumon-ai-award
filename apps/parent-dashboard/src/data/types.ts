export type DebtStatus = 'NO_DEBT' | 'WITH_DEBT' | 'WITH_DISCOUNT';
export type AttendanceMark = 'PRESENT' | 'LATE' | 'ABSENT' | 'NONE';
export type TodayStatus = 'UPCOMING' | 'PRESENT' | 'LATE' | 'ABSENT' | 'NONE';

export interface Teacher {
	name: string;
	subject: string;
	initials: string;
	color: string;
}

export interface NextLesson {
	date: string;
	time: string;
	topic: string;
	minutesAway: number | null;
}

export interface MonthAttendance {
	rate: number;
	present: number;
	late: number;
	absent: number;
	total: number;
	deltaPct: number;
}

export interface Scores {
	homework: number;
	practice: number;
	activeness: number;
	deltaHw: number;
	deltaPr: number;
	deltaAc: number;
}

export interface IeltsBreakdown {
	reading: number;
	listening: number;
	writing: number;
	speaking: number;
	target: number;
}

export interface Discount {
	name: string;
	amountPct: number;
	until: string;
}

export interface Kid {
	id: string;
	firstName: string;
	fullName: string;
	initials: string;
	age: number;
	avatarBg: string;
	course: string;
	courseShort: string;
	level: string;
	teacher: Teacher;
	branch: string;
	group: string;
	schedule: string;
	mode: 'OFFLINE' | 'ONLINE';
	room: string;
	balance: number;
	debt: number;
	status: DebtStatus;
	discount?: Discount;
	nextLesson: NextLesson;
	todayStatus: TodayStatus;
	weekAttendance: AttendanceMark[];
	monthAttendance: MonthAttendance;
	scores: Scores;
	coins: number;
	ielts?: IeltsBreakdown;
}

export type HomeworkType = 'TEXT' | 'QUIZ' | 'FILE' | 'IELTS_TEST';
export type HomeworkStatus = 'pending' | 'submitted' | 'graded';

export interface HomeworkItem {
	id: number;
	title: string;
	type: HomeworkType;
	assignedDate: string;
	fromLesson: string;
	dueDate?: string;
	dueIn?: string;
	submittedAt?: string;
	gradedAt?: string;
	gradedDate?: string;
	topic: string;
	wordCount?: string;
	questions?: number;
	recording?: string;
	score?: number;
	max?: number;
	band?: number;
	feedback?: string;
	sectionScores?: Partial<IeltsBreakdown>;
}

export interface HomeworkBucket {
	pending: HomeworkItem[];
	submitted: HomeworkItem[];
	graded: HomeworkItem[];
}

export type NotifChannel = 'telegram' | 'sms' | 'inapp';

export interface NotificationItem {
	id: number;
	type: string;
	kid: string | null;
	when: string;
	title: string;
	body: string;
	unread: boolean;
	channels: NotifChannel[];
}

export type Lang = 'en' | 'ru' | 'uz';
