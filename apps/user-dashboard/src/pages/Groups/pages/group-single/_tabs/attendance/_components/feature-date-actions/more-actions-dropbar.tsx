import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from '@esm-front/shared-ui';
import {
	AlertCircle,
	MoreHorizontal,
	ReplaceIcon,
	SendToBack,
} from 'lucide-react';
import { parseAsString, useQueryState } from 'nuqs';
import type { FC } from 'react';
import { useTranslation } from 'react-i18next';
import useAttendanceActionsStore from '../../store/useAttendanceDateActions';

interface MoreActionsDropdownMenuProps {
	readonly currentDate: string;
}

export const MoreActionsDropdownMenu: FC<MoreActionsDropdownMenuProps> = ({
	currentDate,
}) => {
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
	const openAction = useAttendanceActionsStore((state) => state.openAction);

	const [day, month, year] = currentDate.split(/[.\s]/);
	const parsedDate = new Date(Number(year), Number(month) - 1, Number(day));
	const today = new Date();
	today.setHours(0, 0, 0, 0);
	const isDatePast = parsedDate < today;

	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				<div>
					<MoreHorizontal className="h-4 w-4 cursor-pointer" />
					<span className="sr-only">Open menu</span>
				</div>
			</DropdownMenuTrigger>
			<DropdownMenuContent className="w-72">
				<DropdownMenuLabel>{t("Yo'qlama amallari")}</DropdownMenuLabel>
				<DropdownMenuSeparator />
				<DropdownMenuGroup>
					<DropdownMenuItem
						className="cursor-pointer"
						disabled={isDatePast}
						onClick={() => {
							openAction('CANCEL_LECTURE');
							setCancelLectureDate(currentDate);
						}}
					>
						<AlertCircle className="mr-2 h-4 w-4" />
						<span>{t('Darsni bekor qilish')}</span>
					</DropdownMenuItem>
				</DropdownMenuGroup>
				<DropdownMenuSeparator />
				<DropdownMenuGroup>
					<DropdownMenuItem
						className="cursor-pointer"
						disabled={isDatePast}
						onClick={() => {
							openAction('ASSIGN_TEACHER');
							setAssignTeacherDate(currentDate);
						}}
					>
						<ReplaceIcon className="mr-2 h-4 w-4" />
						<span>{t("O'qituvchini o'zgartirish")}</span>
					</DropdownMenuItem>
				</DropdownMenuGroup>
				<DropdownMenuSeparator />
				<DropdownMenuGroup>
					<DropdownMenuItem
						className="cursor-pointer"
						disabled={isDatePast}
						onClick={() => {
							openAction('MOVE_GROUP_CLASS');
							setMoveGroupClassDate(currentDate);
						}}
					>
						<SendToBack className="mr-2 h-4 w-4" />
						<span>{t("Darsni ko'chirish.")}</span>
					</DropdownMenuItem>
				</DropdownMenuGroup>
			</DropdownMenuContent>
		</DropdownMenu>
	);
};
