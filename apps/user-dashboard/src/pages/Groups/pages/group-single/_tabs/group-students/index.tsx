import GroupOfStudentsProvider from './context/group-of-students-context';
import GroupStudentsInstance from './groupStudents';

const GroupStudents = () => {
	return (
		<GroupOfStudentsProvider>
			<GroupStudentsInstance />
		</GroupOfStudentsProvider>
	);
};

export default GroupStudents;
