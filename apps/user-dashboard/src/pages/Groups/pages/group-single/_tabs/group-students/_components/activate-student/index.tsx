import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
} from '@esm-front/shared-ui';
import { Play } from 'lucide-react';
import { parseAsString, useQueryState } from 'nuqs';
import { useTranslation } from 'react-i18next';
import { useGroupOfStudentsContext } from '../../context/group-of-students-context';
import { ActivateStudentForm } from './activate-student-form';

const ActivateGroupStudent = () => {
	const { t } = useTranslation();
	const [, setStudentId] = useQueryState('student_id', parseAsString);
	const { actions, setActions } = useGroupOfStudentsContext();

	return (
		<Dialog
			open={actions.isOpen}
			onOpenChange={(state) => {
				setStudentId(null);
				setActions({ isOpen: state, type: 'ACTIVATE_STUDENT' });
			}}
		>
			<DialogContent className="my-10 w-full max-w-sm p-6">
				<DialogHeader className="m-auto flex flex-col items-center">
					<div className="flex h-16 w-16 items-center justify-center rounded-full border-8 border-green-100 bg-green-200 p-4">
						<Play width={24} height={24} color="#079455" />
					</div>
					<h3 className="font-medium text-foreground text-lg">
						{t('Talabani aktivlashtirish')}
					</h3>
					<DialogDescription className="mb-5 text-center">
						{t('Talaba ni aktivlashtirishni xoxlaysizmi?')}
					</DialogDescription>
				</DialogHeader>
				<ActivateStudentForm setActions={setActions} />
			</DialogContent>
		</Dialog>
	);
};

export default ActivateGroupStudent;
