import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from '@esm-front/shared-ui';
import { StudentStatusInGroup } from '@esm-front/shared';
import { ACTIONS_ICON_SIZE } from '@esm-front/shared/variables';
import {
	Coins,
	Eye,
	HistoryIcon,
	MoreVertical,
	Pause,
	Play,
	Power,
	Trash2,
	UserCog,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface StudentActionsMobileProps {
	handleNavigateToStudents: () => void;
	handleUnfreeze: () => void;
	handleFreeze: () => void;
	handleAddCoin: () => void;
	handleChangeGroup: () => void;
	handleShowStudentGroupHistory: () => void;
	handleRemoveStudent: () => void;
	studentNotActive: boolean;
	isActiveStudent: boolean;
	status_in_group: string;
}

export function StudentActionsMobile(props: StudentActionsMobileProps) {
	const { t } = useTranslation();
	const {
		handleNavigateToStudents,
		handleUnfreeze,
		handleFreeze,
		handleAddCoin,
		handleChangeGroup,
		handleShowStudentGroupHistory,
		handleRemoveStudent,
		studentNotActive,
		isActiveStudent,
		status_in_group,
	} = props;

	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				<div className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-sm bg-gray-100 hover:bg-gray-200 dark:bg-gray-900">
					<MoreVertical size={ACTIONS_ICON_SIZE} />
				</div>
			</DropdownMenuTrigger>
			<DropdownMenuContent side="right" align="start" className="bg-background">
				<DropdownMenuLabel>{t('Amallar')}</DropdownMenuLabel>
				<DropdownMenuSeparator />
				<DropdownMenuItem
					className="cursor-pointer hover:bg-accent"
					onClick={handleNavigateToStudents}
				>
					<Eye size={ACTIONS_ICON_SIZE} className="mr-2" />
					{t("Ko'rish")}
				</DropdownMenuItem>
				{!isActiveStudent ? (
					<>
						{status_in_group === StudentStatusInGroup.FREEZED ? (
							<DropdownMenuItem
								onClick={handleUnfreeze}
								className="cursor-pointer hover:bg-accent"
							>
								<Play size={ACTIONS_ICON_SIZE} className="mr-2" />
								{t('Asliga qaytarish')}
							</DropdownMenuItem>
						) : (
							<DropdownMenuItem
								onClick={handleFreeze}
								className="cursor-pointer hover:bg-accent"
							>
								<Pause size={ACTIONS_ICON_SIZE} className="mr-2" />
								{t('Muzlatish')}
							</DropdownMenuItem>
						)}
						<DropdownMenuItem
							onClick={handleAddCoin}
							className="cursor-pointer hover:bg-accent"
						>
							<Coins size={ACTIONS_ICON_SIZE} className="mr-2" />
							{t("Talabaga coin qo'shish")}
						</DropdownMenuItem>
						<DropdownMenuItem
							onClick={handleChangeGroup}
							className="cursor-pointer hover:bg-accent"
						>
							<UserCog size={ACTIONS_ICON_SIZE} className="mr-2" />
							{t("Guruhini o'zgartirish")}
						</DropdownMenuItem>
					</>
				) : (
					studentNotActive && (
						<DropdownMenuItem className="cursor-pointer hover:bg-accent">
							<Power size={ACTIONS_ICON_SIZE} className="mr-2" />
							{t('Aktivlashtirish')}
						</DropdownMenuItem>
					)
				)}
				<DropdownMenuItem
					onClick={handleShowStudentGroupHistory}
					className="cursor-pointer hover:bg-accent"
				>
					<HistoryIcon size={ACTIONS_ICON_SIZE} className="mr-2" />
					{t("Guruh tarixini ko'rish")}
				</DropdownMenuItem>
				<DropdownMenuItem
					onClick={handleRemoveStudent}
					className="cursor-pointer text-destructive hover:bg-destructive/10 hover:text-destructive"
				>
					<Trash2 size={ACTIONS_ICON_SIZE} className="mr-2" />
					{t('Guruhdan chiqarish')}
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
