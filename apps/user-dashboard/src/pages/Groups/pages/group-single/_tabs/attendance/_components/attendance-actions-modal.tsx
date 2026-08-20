import {
	Button,
	Sheet,
	SheetContent,
	SheetDescription,
	SheetHeader,
	SheetTitle,
} from '@esm-front/shared-ui';
import { ArrowDownUp, AwardIcon, ClipboardXIcon } from 'lucide-react';
import { parseAsString, useQueryState } from 'nuqs';
import { useTranslation } from 'react-i18next';
import useAttendanceActionsStore from '../store/useAttendanceDateActions';
import { AssignTeacher } from './feature-date-actions/assign-teacher';
import { CancelLecture } from './feature-date-actions/cancel-lecture';
import { MoveGroupClass } from './feature-date-actions/move-group-class';

export const AttendanceActionsModal = () => {
	const { t } = useTranslation();
	const [, setCancelLectureDate] = useQueryState(
		'cancelLectureDate',
		parseAsString,
	);
	const [, setMoveGroupClassDate] = useQueryState(
		'moveGroupClassDate',
		parseAsString,
	);
	const [, setAssignTeacherDate] = useQueryState(
		'assignTeacherDate',
		parseAsString,
	);
	const { actions, onOpenChange } = useAttendanceActionsStore();

	const ATTENDANCE_ACTION_TYPES = {
		ASSIGN_TEACHER: {
			icon: AwardIcon,
			title: t("O'qituvchi ni o'zgartirish"),
			description: t("Bu yerda dars uchun o'qituvchini almashtirishingiz mumkin."),
		},
		CANCEL_LECTURE: {
			icon: ClipboardXIcon,
			title: t("Yo'qlamanni bekor qilish"),
			description: t("Bu yerda dars yo'qlamasini bekor qilishingiz mumkin."),
		},
		MOVE_GROUP_CLASS: {
			icon: ArrowDownUp,
			title: t("Darsni o'zgartirish"),
			description: t("Bu yerda dars kunini o'zgartirishingiz mumkin."),
		},
	} as const;

	const currentActionType = actions.type;
	const ActionIcon = currentActionType
		? ATTENDANCE_ACTION_TYPES[currentActionType].icon
		: null;

	function handleOnOpenChange(open: boolean) {
		if (!open) {
			setCancelLectureDate(null);
			setMoveGroupClassDate(null);
			setAssignTeacherDate(null);
		}
		onOpenChange(open);
	}

	return (
		<Sheet open={actions.isOpen} onOpenChange={handleOnOpenChange}>
			<SheetContent className="p-0 pb-0">
				<SheetHeader className="border-b border-border/40 bg-muted/20 px-5 pb-4 pt-5">
					{ActionIcon && (
						<div className="mb-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
							<ActionIcon className="h-5 w-5" />
						</div>
					)}
					<SheetTitle className="font-semibold text-lg tracking-tight">
						{ATTENDANCE_ACTION_TYPES[currentActionType].title}
					</SheetTitle>
					<SheetDescription className="text-muted-foreground text-sm leading-relaxed">
						{ATTENDANCE_ACTION_TYPES[currentActionType].description}
					</SheetDescription>
				</SheetHeader>
				<CheckAttendanceActions />
			</SheetContent>
		</Sheet>
	);
};

function CheckAttendanceActions() {
	const type = useAttendanceActionsStore((state) => state.actions.type);

	switch (type) {
		case 'ASSIGN_TEACHER':
			return <AssignTeacher />;
		case 'CANCEL_LECTURE':
			return <CancelLecture />;
		case 'MOVE_GROUP_CLASS':
			return <MoveGroupClass />;
		default:
			return null;
	}
}
