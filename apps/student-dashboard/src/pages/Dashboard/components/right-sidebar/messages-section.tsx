import { useStudentNotificationsControllerGetStudentNotificationsByFilter } from '@esm-front/shared';
import { ExternalLink3, ScrollArea, Skeleton } from '@esm-front/shared-ui';
import { isDataUndefinedOrEmptyArray } from '@esm-front/shared/utils';
import { PAGE_START, TAKE_DATA_LIMIT } from '@esm-front/shared/variables';
import { format } from 'date-fns';
import { MessageCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { routePaths } from '../../../../routes/route-paths';
import { useStudentStore } from '../../../../store/student-store';
import { EmptyMessages } from './empty-messages';

const SkeletonItem = () => (
	<div className="m-4 flex items-start space-x-4">
		<Skeleton className="h-8 w-8 rounded-full" />
		<div className="space-y-2">
			<Skeleton className="h-4 w-48" />
			<Skeleton className="h-3 w-24" />
		</div>
	</div>
);

export function MessagesSection() {
	const { t } = useTranslation();
	const { studentData } = useStudentStore();

	const query = {
		branch_id: studentData?.active_branch_id!,
		page: PAGE_START,
		student_id: studentData?.student_id!,
		take: TAKE_DATA_LIMIT,
		seen: false,
	};

	const { data, isLoading } =
		useStudentNotificationsControllerGetStudentNotificationsByFilter(query, {
			query: {
				enabled: !!studentData?.active_branch_id && !!studentData?.student_id,
			},
		});

	return (
		<div className="p-4">
			<div className="flex items-center justify-between">
				<h3 className="font-medium lg:text-lg text-base">{t('Xabarlar')}</h3>
				<Link
					to={routePaths.messages}
					className="group flex items-center space-x-2 text-sm hover:underline hover:text-primary"
				>
					{t("Barcha xabarlarni ko'rish")}
					<ExternalLink3
						width={10}
						height={10}
						className="ml-1 group-hover:text-primary"
					/>
				</Link>
			</div>
			<div className="mt-4 space-y-2">
				{isLoading ? (
					<div>
						<SkeletonItem />
						<SkeletonItem />
						<SkeletonItem />
					</div>
				) : isDataUndefinedOrEmptyArray(data?.data) ? (
					<EmptyMessages />
				) : (
					<ScrollArea className="max-h-72">
						{data?.data?.map((notification) => (
							<Link
								to={`/messages?unReadMessageIdentifier=${notification.id}`}
								key={notification.id}
								className="mb-2 flex w-full cursor-pointer rounded-md border-b p-3 last:mb-0 hover:bg-muted"
							>
								<div className="flex items-start space-x-4">
									<div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-purple-100">
										<MessageCircle className="h-4 w-4 text-purple-500" />
									</div>
									<div className="flex flex-col items-start justify-start space-y-1">
										<h3 className="max-w-72 truncate text-sm">
											{notification?.description}
										</h3>
										<p className="mt-1 text-muted-foreground text-xs">
											{format(notification?.created_at, 'dd.MM.yyyy HH:mm')}
										</p>
									</div>
								</div>
							</Link>
						))}
					</ScrollArea>
				)}
			</div>
		</div>
	);
}
