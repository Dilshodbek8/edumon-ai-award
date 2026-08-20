import {
	type StudentNotificationsByFilterResponseDto,
	useStudentNotificationsControllerGetStudentNotificationsByFilter,
} from '@esm-front/shared';
import {
	Button,
	Popover,
	PopoverContent,
	PopoverTrigger,
	ScrollArea,
	Skeleton,
} from '@esm-front/shared-ui';
import { PAGE_START, TAKE_DATA_LIMIT } from '@esm-front/shared/variables';
import { format } from 'date-fns';
import { Bell, BookOpen, MessageCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useStudentStore } from '../store/student-store';

const SkeletonItem = () => (
	<div className="m-4 flex items-start space-x-4">
		<Skeleton className="h-8 w-8 rounded-full" />
		<div className="space-y-2">
			<Skeleton className="h-4 w-48" />
			<Skeleton className="h-3 w-24" />
		</div>
	</div>
);

export const NotificationDropdown = () => {
	const { t } = useTranslation();
	const { studentData } = useStudentStore();
	const navigate = useNavigate();

	const query = {
		branch_id: studentData?.active_branch_id!,
		page: PAGE_START,
		student_id: studentData?.student_id!,
		take: TAKE_DATA_LIMIT,
		seen: false,
	};

	const { data, isLoading } =
		useStudentNotificationsControllerGetStudentNotificationsByFilter<StudentNotificationsByFilterResponseDto>(
			query,
			{
				query: {
					enabled: !!studentData?.active_branch_id && !!studentData?.student_id,
				},
			},
		);

	return (
		<Popover>
			<PopoverTrigger asChild>
				<Button variant="outline" size="icon" className="relative">
					<Bell className="h-5 w-5" />
					{data?.data && data?.data.length > 0 && (
						<span className="absolute top-0 right-0 h-2 w-2 rounded-full bg-red-500" />
					)}
					<span className="sr-only">Toggle notifications</span>
				</Button>
			</PopoverTrigger>
			<PopoverContent className="w-80 p-0">
				<div className="border-b p-4">
					<h2 className="font-medium lg:text-lg text-base">
						{t('Bildirishnomalar')}
					</h2>
				</div>
				<div>
					{isLoading ? (
						<div>
							<SkeletonItem />
							<SkeletonItem />
							<SkeletonItem />
						</div>
					) : data?.data.length === 0 ? (
						<div className="flex flex-col items-center justify-center py-8 text-center">
							<div className="mb-4 rounded-full bg-secondary p-3">
								<BookOpen className="h-6 w-6 text-secondary-foreground" />
							</div>
							<h3 className="font-medium text-base">
								{t('Bildirishnomalar mavjud emas')}
							</h3>
							<p className="mt-1 text-muted-foreground text-sm">
								{t("Hali yangi bildirishnomalar yo'q")}
							</p>
						</div>
					) : (
						<ScrollArea className="max-h-72">
							{data?.data?.map((notification) => (
								<button
									type="button"
									onClick={() =>
										navigate(`/messages?unReadMessageIdentifier=${notification.id}`)
									}
									key={notification.id}
									className="w-full hover:bg-secondary"
								>
									<div className="flex w-full items-start gap-2 border p-2">
										<div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-purple-100">
											<MessageCircle className="h-4 w-4 text-purple-500" />
										</div>
										<div className="flex flex-col items-start">
											<p className="max-w-60 truncate font-medium text-xs">
												{notification.description}
											</p>
											<p className="mt-1 text-muted-foreground text-xs">
												{format(notification?.created_at, 'dd.MM.yyyy HH:mm')}
											</p>
										</div>
									</div>
								</button>
							))}
						</ScrollArea>
					)}
				</div>
			</PopoverContent>
		</Popover>
	);
};
