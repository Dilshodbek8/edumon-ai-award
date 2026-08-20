import { useFileControllerFindOne } from '@esm-front/shared';
import type { UserDataProps } from '@esm-front/shared/types';
import { formatPhoneNumberIntl } from 'react-phone-number-input';
import defaultProfileImage from '../../../assets/images/student-avatar.png';
import { cn } from '../../../lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from '../../avatar';

interface SidebarUserProps {
	userData: UserDataProps | undefined;
}

export function SidebarUser({ userData }: SidebarUserProps) {
	const { data: file, isLoading } = useFileControllerFindOne<string>(
		userData?.photo?.id!,
		{ redirect: 'false' },
		{
			query: {
				enabled: !!userData?.photo?.id,
			},
		},
	);

	return (
		<div className="flex flex-col items-center pt-4">
			<Avatar className="h-20 w-20">
				<AvatarImage
					src={userData?.photo ? file : defaultProfileImage}
					alt={`${userData?.first_name} ${userData?.last_name}`}
					width={80}
					height={80}
					className={cn('object-cover', isLoading && 'animate-pulse')}
					loading="lazy"
				/>
				<AvatarFallback className="bg-slate-800 border border-slate-700 text-white">
					{userData?.first_name?.charAt(0)}
				</AvatarFallback>
			</Avatar>

			<div className="text-center">
				<h1 className="text-ellipsis pt-6 font-medium text-sm leading-normal">
					{userData?.first_name}
				</h1>
				<p className="text-sm text-gray-400">
					{formatPhoneNumberIntl(userData?.phone_number as string)}
				</p>
			</div>
		</div>
	);
}
