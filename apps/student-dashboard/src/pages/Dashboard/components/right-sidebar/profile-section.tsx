import { useFileControllerFindOne } from '@esm-front/shared';
import {
	Avatar,
	AvatarFallback,
	AvatarImage,
	Badge,
	cn,
	defaultProfileImage,
} from '@esm-front/shared-ui';
import { useTranslation } from 'react-i18next';
import { formatPhoneNumberIntl } from 'react-phone-number-input';
import { useNavigate } from 'react-router-dom';
import { routePaths } from '../../../../routes/route-paths';
import { useStudentStore } from '../../../../store/student-store';

export function ProfileSection() {
	const navigate = useNavigate();
	const { t } = useTranslation();
	const { studentData } = useStudentStore();

	const { data, isLoading } = useFileControllerFindOne<string>(
		studentData?.photo?.id!,
		{ redirect: 'false' },
		{
			query: {
				enabled: !!studentData?.photo?.id,
				queryKey: ['student-photo', { id: studentData?.photo?.id }],
			},
		},
	);

	if (!studentData) return null;

	return (
		<div>
			<div className="bg-gradient-to-r min-h-32 p-4 rounded-t-md from-blue-200 to-pink-100 dark:from-indigo-700 dark:to-pink-800 relative">
				<Badge
					onClick={() => navigate(routePaths.profile)}
					variant="outline"
					className="absolute top-4 right-4 cursor-pointer bg-background font-normal"
				>
					{t('Profilni tahrirlash')}
				</Badge>
			</div>
			<div className="px-4 mb-3">
				<div className="flex items-center relative h-12">
					<Avatar className="h-24 w-24 rounded-full border-4 border-white shadow-md -top-10">
						<AvatarImage
							className={cn('object-cover', {
								'animate-pulse bg-muted': isLoading,
							})}
							src={data ? data : defaultProfileImage}
							alt="student user"
						/>
						<AvatarFallback>
							{studentData?.first_name?.slice(0, 1)}
							{studentData?.last_name?.slice(0, 1)}
						</AvatarFallback>
					</Avatar>
				</div>
				<div className="flex flex-col items-start gap-1">
					<h1 className="font-medium text-gray-900 text-xl dark:text-white">
						{`${studentData?.first_name} ${studentData?.last_name}`}
					</h1>
					<p className="text-gray-600 text-sm dark:text-gray-400">
						{formatPhoneNumberIntl(studentData?.phone_number as string)}
					</p>
				</div>
			</div>
		</div>
	);
}
