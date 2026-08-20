type TLectureStatusBase = {
	icon: JSX.Element;
	message: string;
	badgeColor: string;
	hasFeedback: boolean;
};

export type TLectureStatus =
	| (TLectureStatusBase & {
			score: number;
	  })
	| (TLectureStatusBase & {
			score?: undefined;
	  })
	| null;
