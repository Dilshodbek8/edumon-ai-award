import {
	handleApiError,
	useStudentNotificationsControllerGetStudentNotificationsByFilter,
	useStudentNotificationsControllerUpdateStudentNotifications,
	type StudentNotificationItemDto,
	type StudentNotificationsByFilterResponseDto,
} from '@esm-front/shared';
import { useLocale, usePagination } from '@esm-front/shared/hooks';
import {
	cn,
	EmptyPlaceholder,
	Pagination,
	Skeleton,
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from '@esm-front/shared-ui';
import { useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { format, formatDistance } from 'date-fns';
import {
	BookOpen,
	ChevronDown,
	ChevronUp,
	EyeIcon,
	MailIcon,
} from 'lucide-react';
import { parseAsString, useQueryState } from 'nuqs';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { useStudentStore } from '../../../store/student-store';

const SkeletonItem = () => (
	<div className="flex items-start gap-3 p-4 border rounded-md">
		<Skeleton className="h-5 w-5 rounded mt-1 bg-gray-300 dark:bg-gray-700" />

		<div className="flex-grow space-y-3">
			<div className="flex items-center justify-between">
				<div className="flex items-center gap-3">
					<Skeleton className="h-2 w-2 rounded-full bg-gray-300 dark:bg-gray-700" />
					<Skeleton className="h-4 w-32 bg-gray-300 dark:bg-gray-700" />
				</div>
				<Skeleton className="h-3 w-20 bg-gray-300 dark:bg-gray-700" />
			</div>

			<div className="space-y-2">
				<Skeleton className="h-4 w-full bg-gray-200 dark:bg-gray-700" />
				<Skeleton className="h-4 w-4/5 bg-gray-200 dark:bg-gray-700" />
			</div>

			<Skeleton className="h-3 w-16 bg-gray-200 dark:bg-gray-700 mt-2" />
		</div>
	</div>
);

export const MessageSection = () => {
	const { page, take } = usePagination();
	const { studentData } = useStudentStore();
	const [unReadMessageIdentifier, setUnReadMessageIdentifier] = useQueryState(
		'unReadMessageIdentifier',
		parseAsString,
	);
	const queryClient = useQueryClient();

	const query = {
		branch_id: studentData?.active_branch_id!,
		page: page,
		student_id: studentData?.student_id!,
		take: take,
	};

	const { data, isLoading, error } =
		useStudentNotificationsControllerGetStudentNotificationsByFilter<StudentNotificationsByFilterResponseDto>(
			query,
			{
				query: {
					enabled: !!studentData?.active_branch_id && !!studentData?.student_id,
					queryKey: ['std-notify', query],
				},
			},
		);

	const { currentLocale } = useLocale();
	const { t } = useTranslation();
	const patchMutation =
		useStudentNotificationsControllerUpdateStudentNotifications();
	const [expandedMessageId, setExpandedMessageId] = useState<string | null>(
		unReadMessageIdentifier,
	);

	function handleUpdate(section: StudentNotificationItemDto) {
		const payload = {
			seen: true,
			seen_at: new Date().toISOString(),
			group_id: section.group_id,
			student_id: section.student?.id,
			description: section.description,
		};

		patchMutation.mutate(
			{ id: section.id, data: payload },
			{
				onSuccess: () => {
					queryClient.invalidateQueries({
						queryKey: ['std-notify'],
					});
					if (section.id === unReadMessageIdentifier) {
						setUnReadMessageIdentifier(null);
					}
					toast.success(t('Muvaqiyatli yangilandi'));
				},
				onError: (err) => handleApiError(err),
			},
		);
	}

	const toggleMessageExpand = (messageId: string) => {
		setExpandedMessageId((prev) => (prev === messageId ? null : messageId));
		const isUnread = !data?.data?.find((section) => section.id === messageId)
			?.seen;
		if (isUnread) {
			handleUpdate(data?.data?.find((section) => section.id === messageId)!);
		}
	};

	if (isLoading) {
		return (
			<div className="space-y-4">
				{[...Array(4)].map((_, index) => (
					<SkeletonItem key={index} />
				))}
			</div>
		);
	}

	if (data?.meta?.total === 0) {
		return (
			<EmptyPlaceholder className="border-none text-center">
				<EmptyPlaceholder.Icon icon={<BookOpen className="mx-auto" />} />
				<EmptyPlaceholder.Title>
					{t('Hech qanday xabar topilmadi')}
				</EmptyPlaceholder.Title>
				<EmptyPlaceholder.Description>
					{t('Sizda hali hech qanday xabar mavjud emas')}
				</EmptyPlaceholder.Description>
			</EmptyPlaceholder>
		);
	}

	if (error instanceof AxiosError) {
		throw new Error(error.response?.data.message);
	}

	return (
		<div className="space-y-3">
			<div className="mb-4">
				<h1 className="md:text-2xl text-base font-medium">{t('Hamma xabarlar')}</h1>
			</div>

			{data?.data.map((element) => {
				const isUnread = !element.seen;
				const isExpanded = expandedMessageId === element.id;
				const formattedTime = format(new Date(element.created_at), 'MMM dd h:mm', {
					locale: currentLocale,
				});

				return (
					<div
						key={element.id}
						onClick={() => toggleMessageExpand(element.id)}
						className={cn(
							'group relative flex flex-col gap-2 p-4 border rounded-md hover:shadow-md cursor-pointer transition-all duration-200',
							!isUnread ? 'opacity-70' : 'opacity-100',
							isExpanded && 'bg-gray-50 dark:bg-gray-800',
						)}
					>
						<div className="flex items-start gap-3">
							<div className="flex-grow">
								<div className="flex items-center justify-between">
									<div className="flex items-center gap-3">
										{/* Unread indicator */}
										{isUnread && (
											<span className="h-2 w-2 rounded-full bg-primary flex-shrink-0" />
										)}

										<span
											className={cn(
												'text-base',
												isUnread ? 'font-semibold' : 'font-normal',
											)}
										>
											{element?.created_by?.first_name} {element?.created_by?.last_name}
										</span>
									</div>

									<div className="flex items-center gap-3">
										{/* Time distance (visible by default) */}
										<span className="text-sm text-gray-500">
											{formatDistance(new Date(element.created_at), new Date(), {
												addSuffix: true,
												locale: currentLocale,
											})}
										</span>

										{/* Mark as read button (visible on hover for unread messages) */}
										{isUnread && (
											<div className="opacity-0 group-hover:opacity-100 transition-opacity">
												<Tooltip>
													<TooltipTrigger asChild>
														<button
															type="button"
															onClick={(e) => {
																e.stopPropagation();
																handleUpdate(element);
															}}
															title={t('Mark as read')}
															className="p-1 rounded-full hover:bg-gray-100 transition-colors dark:hover:bg-gray-600"
														>
															<MailIcon className="h-5 w-5 text-primary" />
														</button>
													</TooltipTrigger>
													<TooltipContent>
														<p>{t('Mark as read')}</p>
													</TooltipContent>
												</Tooltip>
											</div>
										)}

										{/* Chevron (always visible) */}
										<button
											type="button"
											className="text-gray-400 hover:text-gray-600 transition-colors"
										>
											{isExpanded ? (
												<ChevronUp className="h-4 w-4" />
											) : (
												<ChevronDown className="h-4 w-4" />
											)}
										</button>
									</div>
								</div>

								<p
									className={cn(
										'mt-1 text-base',
										isUnread ? 'font-semibold' : 'font-normal',
										!isExpanded && 'line-clamp-2',
									)}
								>
									{element?.description}
								</p>

								{/* Formatted time (shown when expanded) */}
								{isExpanded && (
									<div className="mt-2 text-sm flex items-center gap-2">
										<EyeIcon className="w-4 h-4" />
										<span className="font-medium">{formattedTime}</span>
									</div>
								)}
							</div>
						</div>
					</div>
				);
			})}

			<Pagination total={data?.meta?.total} />
		</div>
	);
};
