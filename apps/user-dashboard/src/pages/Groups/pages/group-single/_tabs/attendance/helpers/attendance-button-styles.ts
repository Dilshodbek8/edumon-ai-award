import { AttendanceStatusEnum } from '@esm-front/shared/enum';

const buttonStyles = {
	[AttendanceStatusEnum.PRESENT]: {
		base:
			'border-transparent bg-muted/60 text-muted-foreground hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 hover:shadow-sm hover:shadow-emerald-100 dark:hover:border-emerald-600 dark:hover:bg-emerald-900/30 dark:hover:text-emerald-200 transition-all duration-200',
		active:
			'!bg-emerald-100 !border-emerald-300 !text-emerald-800 shadow-sm shadow-emerald-100 font-semibold dark:!bg-emerald-900/40 dark:!border-emerald-500 dark:!text-emerald-200 dark:shadow-emerald-900/20',
	},
	[AttendanceStatusEnum.ABSENT]: {
		base:
			'border-transparent bg-muted/60 text-muted-foreground hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 hover:shadow-sm hover:shadow-rose-100 dark:hover:border-rose-600 dark:hover:bg-rose-900/30 dark:hover:text-rose-200 transition-all duration-200',
		active:
			'!bg-rose-100 !border-rose-300 !text-rose-800 shadow-sm shadow-rose-100 font-semibold dark:!bg-rose-900/40 dark:!border-rose-500 dark:!text-rose-200 dark:shadow-rose-900/20',
	},
	[AttendanceStatusEnum.LATE]: {
		base:
			'border-transparent bg-muted/60 text-muted-foreground hover:border-amber-300 hover:bg-amber-50 hover:text-amber-700 hover:shadow-sm hover:shadow-amber-100 dark:hover:border-amber-600 dark:hover:bg-amber-900/30 dark:hover:text-amber-200 transition-all duration-200',
		active:
			'!bg-amber-100 !border-amber-300 !text-amber-800 shadow-sm shadow-amber-100 font-semibold dark:!bg-amber-900/40 dark:!border-amber-500 dark:!text-amber-200 dark:shadow-amber-900/20',
	},
};
export default buttonStyles;
