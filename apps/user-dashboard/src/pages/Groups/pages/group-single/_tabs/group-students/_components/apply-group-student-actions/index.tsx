import { useGroupOfStudentsContext } from '../../context/group-of-students-context';
import ActivateGroupStudent from '../activate-student';
import AddCoinToStudent from '../add-coin-student';
import ChangeStudentGroup from '../change-group';
import FreezeStudent from '../freeze-students';
import RemoveStudentFromGroup from '../remove-student-from-group';
import StudentGroupHistoryDialog from '../student-group-history-dialog';
import UnFreezeStudent from '../unfreeze-student';

const actionComponents = {
	ADD_COIN: {
		component: AddCoinToStudent,
	},
	CHANGE_GROUP: {
		component: ChangeStudentGroup,
	},
	FREEZE: {
		component: FreezeStudent,
	},
	UNFREEZE: {
		component: UnFreezeStudent,
	},
	REMOVE_STUDENT_FROM_GROUP: {
		component: RemoveStudentFromGroup,
	},
	ACTIVATE_STUDENT: {
		component: ActivateGroupStudent,
	},
	SHOW_STUDENT_GROUP_HISTORY: {
		component: StudentGroupHistoryDialog,
	},
} as const;

export function ApplyGroupStudentActions() {
	const { actions } = useGroupOfStudentsContext();
	const actionConfig = actionComponents[actions.type];

	if (!actionConfig) return null;

	const Component = actionConfig.component;

	return <Component />;
}
