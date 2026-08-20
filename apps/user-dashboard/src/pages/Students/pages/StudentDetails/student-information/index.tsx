import { StudentForm } from './_components/student-form';
import { StudentInformationHeader } from './_components/student-info-header';

export default function StudentInfo() {
	return (
		<div className="mt-2">
			<StudentInformationHeader />
			<StudentForm />
		</div>
	);
}
