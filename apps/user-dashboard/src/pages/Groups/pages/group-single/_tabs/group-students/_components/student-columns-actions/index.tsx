import { useDeviceWidth } from '@esm-front/shared/hooks';
import { parseAsString, useQueryState } from 'nuqs';
import { Tooltip, TooltipContent, TooltipTrigger } from '@esm-front/shared-ui';
import { StudentStatusInGroup } from '@esm-front/shared';
import type { GroupStudent } from '@esm-front/shared/types';
import { ACTIONS_ICON_SIZE } from '@esm-front/shared/variables';
import {
	Coins,
	Eye,
	HistoryIcon,
	PauseIcon,
	Play,
	Power,
	Trash2,
	UserCog,
} from 'lucide-react';
import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useGroupOfStudentsContext } from '../../context/group-of-students-context';
import { StudentActionsMobile } from './student-mobile-actions';

interface Props {
	readonly row: GroupStudent;
}

export const StudentColumnsActions = React.memo(({ row }: Props) => {
	const { t } = useTranslation();
	const { isMobile } = useDeviceWidth();
	const { setActions } = useGroupOfStudentsContext();
	const navigate = useNavigate();
	const [, setStudentId] = useQueryState('student_id', parseAsString);
	const [, setFreezingDataId] = useQueryState('freezing_data_id', parseAsString);
	const { student_id, status_in_group, freezed_info } = row;

	const studentNotActive =
		status_in_group === StudentStatusInGroup.IN_TRIAL_LESSON ||
		status_in_group === StudentStatusInGroup.NOT_ACTIVE;

	const isActiveStudent = status_in_group === StudentStatusInGroup.ACTIVE;

	const handleNavigateToStudents = useCallback(() => {
		navigate(`/students/${student_id}`);
	}, [navigate, student_id]);

	const handleUnfreeze = useCallback(() => {
		if (!freezed_info?.id) return;
		setFreezingDataId(freezed_info.id);
		setStudentId(student_id);
		setActions({ isOpen: true, type: 'UNFREEZE' });
	}, [
		setFreezingDataId,
		setStudentId,
		setActions,
		freezed_info?.id,
		student_id,
	]);

	const handleFreeze = useCallback(() => {
		if (!student_id) return;
		setStudentId(student_id);
		setActions({ isOpen: true, type: 'FREEZE' });
	}, [setStudentId, setActions, student_id]);

	const handleAddCoin = useCallback(() => {
		if (!student_id) return;
		setStudentId(student_id);
		setActions({ isOpen: true, type: 'ADD_COIN' });
	}, [setStudentId, setActions, student_id]);

	const handleChangeGroup = useCallback(() => {
		if (!student_id) return;
		setStudentId(student_id);
		setActions({ isOpen: true, type: 'CHANGE_GROUP' });
	}, [setStudentId, setActions, student_id]);

	const handleRemoveStudent = useCallback(() => {
		if (!student_id) return;
		setStudentId(student_id);
		setActions({ isOpen: true, type: 'REMOVE_STUDENT_FROM_GROUP' });
	}, [setStudentId, setActions, student_id]);

	const handleActivateStudent = useCallback(() => {
		setStudentId(student_id);
		setActions({ isOpen: true, type: 'ACTIVATE_STUDENT' });
	}, [setStudentId, setActions, student_id]);

	const handleShowStudentGroupHistory = useCallback(() => {
		setStudentId(student_id);
		setActions({ isOpen: true, type: 'SHOW_STUDENT_GROUP_HISTORY' });
	}, [setStudentId, setActions, student_id]);

	if (isMobile) {
		return (
			<div className="flex justify-between gap-3">
				<StudentActionsMobile
					handleNavigateToStudents={handleNavigateToStudents}
					handleUnfreeze={handleUnfreeze}
					handleFreeze={handleFreeze}
					handleAddCoin={handleAddCoin}
					handleChangeGroup={handleChangeGroup}
					handleShowStudentGroupHistory={handleShowStudentGroupHistory}
					handleRemoveStudent={handleRemoveStudent}
					studentNotActive={studentNotActive}
					isActiveStudent={isActiveStudent}
					status_in_group={status_in_group}
				/>
			</div>
		);
	}

	return (
		<div className="flex justify-between gap-3">
			<Tooltip>
				<TooltipTrigger asChild onClick={handleNavigateToStudents}>
					<Eye size={ACTIONS_ICON_SIZE} />
				</TooltipTrigger>
				<TooltipContent>
					<p>{t("Ko'rish")}</p>
				</TooltipContent>
			</Tooltip>

			{status_in_group === StudentStatusInGroup.FREEZED && (
				<Tooltip>
					<TooltipTrigger asChild onClick={handleUnfreeze}>
						<Play size={ACTIONS_ICON_SIZE} />
					</TooltipTrigger>
					<TooltipContent>
						<p>{t('Asliga qaytarish')}</p>
					</TooltipContent>
				</Tooltip>
			)}

			{isActiveStudent && (
				<Tooltip>
					<TooltipTrigger asChild onClick={handleFreeze}>
						<PauseIcon size={ACTIONS_ICON_SIZE} />
					</TooltipTrigger>
					<TooltipContent>
						<p>{t('Muzlatish')}</p>
					</TooltipContent>
				</Tooltip>
			)}

			{isActiveStudent && (
				<>
					<Tooltip>
						<TooltipTrigger asChild onClick={handleAddCoin}>
							<Coins size={ACTIONS_ICON_SIZE} />
						</TooltipTrigger>
						<TooltipContent>
							<p>{t("Talabaga coin qo'shish")}</p>
						</TooltipContent>
					</Tooltip>

					<Tooltip>
						<TooltipTrigger asChild onClick={handleChangeGroup}>
							<UserCog size={ACTIONS_ICON_SIZE} />
						</TooltipTrigger>
						<TooltipContent>
							<p>{t("Guruhini o'zgartirish")}</p>
						</TooltipContent>
					</Tooltip>
				</>
			)}

			{studentNotActive && (
				<Tooltip>
					<TooltipTrigger asChild onClick={handleActivateStudent}>
						<Power size={ACTIONS_ICON_SIZE} />
					</TooltipTrigger>
					<TooltipContent>
						<p>{t('Talabani aktivlashtirish')}</p>
					</TooltipContent>
				</Tooltip>
			)}

			<Tooltip>
				<TooltipTrigger asChild onClick={handleShowStudentGroupHistory}>
					<HistoryIcon size={ACTIONS_ICON_SIZE} />
				</TooltipTrigger>
				<TooltipContent>
					<p>{t("Guruh tarixini ko'rish")}</p>
				</TooltipContent>
			</Tooltip>

			<Tooltip>
				<TooltipTrigger asChild onClick={handleRemoveStudent}>
					<Trash2 size={ACTIONS_ICON_SIZE} color="red" />
				</TooltipTrigger>
				<TooltipContent>
					<p>{t('Guruhdan chiqarish')}</p>
				</TooltipContent>
			</Tooltip>
		</div>
	);
});
