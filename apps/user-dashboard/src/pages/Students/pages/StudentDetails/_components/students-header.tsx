import { useStudentStore } from '../store/student-store';
import { SendSMS } from './send-sms';

export const StudentHeader = () => {
	const { student } = useStudentStore();
	return (
		<div className="my-4">
			<div className="flex items-center justify-between">
				<div className="flex items-center gap-2 font-medium text-xl">
					{`${student?.first_name} ${student?.last_name}`}
				</div>
				<SendSMS />
			</div>
		</div>
	);
};
