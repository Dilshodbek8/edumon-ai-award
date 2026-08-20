import {
	Sheet,
	SheetContent,
	SheetHeader,
	SheetTitle,
} from '@esm-front/shared-ui';
import { parseAsString, useQueryState } from 'nuqs';
import { useTranslation } from 'react-i18next';
import StudentGroupHistory from '../../../student-group-history';
import { useGroupOfStudentsContext } from '../../context/group-of-students-context';

const StudentGroupHistoryDialog = () => {
	const { t } = useTranslation();
	const [, setStudentId] = useQueryState('student_id', parseAsString);
	const { actions, setActions } = useGroupOfStudentsContext();
	return (
		<Sheet
			open={actions.isOpen}
			onOpenChange={(open) => {
				if (!open) setStudentId(null);
				setActions({ ...actions, isOpen: open });
			}}
		>
			<SheetContent className="px-0 pb-0">
				<SheetHeader className="px-4">
					<SheetTitle className="my-3 font-medium">
						{t('Talabaning guruh tarixi')}
					</SheetTitle>
				</SheetHeader>
				<StudentGroupHistory />
			</SheetContent>
		</Sheet>
	);
};

export default StudentGroupHistoryDialog;
