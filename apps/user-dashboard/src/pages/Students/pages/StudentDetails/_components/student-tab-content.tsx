import { parseAsString, useQueryState } from 'nuqs';

import StudentActiveness from '../student-activeness';
import StudentCoins from '../student-coins';
import StudentDiscount from '../student-discount';
import StudentGroups from '../student-groups';
import StudentHistory from '../student-history';
import StudentInfo from '../student-information';
import StudentNotes from '../student-notes';
import StudentNotifications from '../student-notifications';
import StudentPayments from '../student-payments';

export default function StudentTabContent() {
	const [current] = useQueryState('current', parseAsString);
	switch (current) {
		case 'student-info':
			return <StudentInfo />;
		case 'students-notes':
			return <StudentNotifications />;
		case 'student-coins':
			return <StudentCoins />;
		case 'student-payments':
			return <StudentPayments />;
		case 'student-activeness':
			return <StudentActiveness />;
		case 'student-comments':
			return <StudentNotes />;
		case 'student-groups':
			return <StudentGroups />;
		case 'student-discount':
			return <StudentDiscount />;
		case 'student-history':
			return <StudentHistory />;
		default:
			return <StudentInfo />;
	}
}
