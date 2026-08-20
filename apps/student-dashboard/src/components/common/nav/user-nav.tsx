import {
	Avatar,
	AvatarFallback,
	AvatarImage,
	Button,
	defaultProfileImage,
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from '@esm-front/shared-ui';

import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useLogout } from '../../../hooks/use-logout';
import { routePaths } from '../../../routes/route-paths';
import { useStudentStore } from '../../../store/student-store';

export function UserNav() {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const { studentData } = useStudentStore();
	const handleLogOut = useLogout();

	if (!studentData) return null;

	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				<Button
					variant="ghost"
					size="icon"
					className="relative flex flex-col items-center justify-center w-10 ml-4 h-10 rounded-full"
				>
					<Avatar className="h-8 w-8">
						<AvatarImage src={defaultProfileImage} alt="student-photo" />
						<AvatarFallback>{studentData?.first_name?.slice(0, 1)}</AvatarFallback>
					</Avatar>
				</Button>
			</DropdownMenuTrigger>
			<DropdownMenuContent className="w-56" align="end" forceMount>
				<DropdownMenuLabel className="font-normal">
					<div className="flex flex-col space-y-1">
						<p className="font-medium text-sm leading-none">
							{`${studentData?.first_name} ${studentData?.last_name}`}
						</p>
					</div>
				</DropdownMenuLabel>
				<DropdownMenuSeparator />
				<DropdownMenuGroup>
					<DropdownMenuItem
						className="cursor-pointer"
						onClick={() => {
							navigate(routePaths.profile);
						}}
					>
						{t('Profil')}
					</DropdownMenuItem>
				</DropdownMenuGroup>
				<DropdownMenuSeparator />
				<DropdownMenuItem
					className="cursor-pointer text-destructive"
					onClick={handleLogOut}
				>
					{t('Chiqish')}
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
