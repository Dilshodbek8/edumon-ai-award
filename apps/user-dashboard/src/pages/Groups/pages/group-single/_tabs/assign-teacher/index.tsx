import { useTeacherReplacementControllerGetTeacherReplacementByFilter } from '@esm-front/shared';
import { usePagination } from '@esm-front/shared/hooks';
import {
	EmptyPlaceholder,
	Form,
	Pagination,
	Skeleton,
} from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import type { TTeacherReplacement } from '@esm-front/shared/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { AxiosError } from 'axios';
import { UserRoundMinus } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';
import { AssignTeacherActionsModal } from './_components/assign-teacher-actions-modal';
import { AssignTeacherCard } from './_components/assign-teacher-card';
import {
	assignTeacherSchema,
	type attendanceAssignTeacherSchemaType,
} from './_schema';

function CardSkeleton({ index }: { index: number }) {
	return (
		<div
			className="rounded-lg border border-l-[3px] border-l-muted p-4"
			style={{
				animationDelay: `${index * 100}ms`,
				animation: 'pulse 1.5s ease-in-out infinite both',
			}}
		>
			{/* Status badge */}
			<div className="mb-4 flex items-center justify-between">
				<Skeleton className="h-5 w-16 rounded-full" />
				<div className="flex gap-1">
					<Skeleton className="h-7 w-7 rounded-full" />
					<Skeleton className="h-7 w-7 rounded-full" />
				</div>
			</div>
			{/* Teacher swap */}
			<div className="mb-4 flex items-center gap-3">
				<Skeleton className="h-4 w-28 flex-1" />
				<Skeleton className="h-6 w-6 shrink-0 rounded-full" />
				<Skeleton className="h-4 w-28 flex-1" />
			</div>
			{/* Separator */}
			<Skeleton className="mb-3 h-px w-full" />
			{/* Date row */}
			<div className="flex items-center gap-2">
				<Skeleton className="h-3.5 w-3.5 rounded" />
				<Skeleton className="h-4 w-20" />
				<Skeleton className="h-4 w-4" />
				<Skeleton className="h-4 w-20" />
			</div>
		</div>
	);
}

const AssignTeacher = () => {
	const [open, setOpen] = useState<boolean>(false);
	const { t } = useTranslation();
	const params = useParams<{ id: string }>() as { id: string };

	const { page, take } = usePagination();

	const query = {
		group_id: params.id as string,
		page,
		take,
	};

	const { data, isLoading, error } =
		useTeacherReplacementControllerGetTeacherReplacementByFilter<
			APIResponse<TTeacherReplacement>
		>(
			{
				group_id: params.id as string,
				page,
				take,
			},
			{
				query: {
					enabled: !!params?.id && typeof params.id === 'string',
					queryKey: ['teacher-replacement', query],
				},
			},
		);

	const form = useForm<attendanceAssignTeacherSchemaType>({
		resolver: zodResolver(assignTeacherSchema(t)),
		mode: 'onChange',
		defaultValues: {
			date: undefined,
			description: '',
			is_salary_transferred: false,
			substitute_teacher_id: undefined,
		},
	});

	if (isLoading) {
		return (
			<div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
				{Array.from({ length: 3 }).map((_, i) => (
					<CardSkeleton key={i} index={i} />
				))}
			</div>
		);
	}

	if (data?.data?.length === 0) {
		return (
			<EmptyPlaceholder className="w-full border-none shadow-none">
				<EmptyPlaceholder.Icon icon={<UserRoundMinus />} />
				<EmptyPlaceholder.Title>
					{t("O'qituvchi hali o'zgarmagan")}
				</EmptyPlaceholder.Title>
				<EmptyPlaceholder.Description>
					{t("Guruhga yangi o'qituvchi tayinlash uchun")}
					<Link to="/groups" className="text-blue-500">
						{t('guruhlarga')}
					</Link>
					{t('qayting')}
				</EmptyPlaceholder.Description>
			</EmptyPlaceholder>
		);
	}

	if (error instanceof AxiosError) {
		throw new Error(error?.response?.data?.message);
	}

	return (
		<>
			{/* Keyframe for card entrance animation */}
			<style>{`
				@keyframes fadeInUp {
					from {
						opacity: 0;
						transform: translateY(8px);
					}
					to {
						opacity: 1;
						transform: translateY(0);
					}
				}
			`}</style>

			<div className="grid w-full grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
				{data?.data?.map((item, index) => {
					return (
						<AssignTeacherCard
							item={item}
							key={item.id}
							setOpen={setOpen}
							index={index}
						/>
					);
				})}
			</div>

			<Form {...form}>
				<AssignTeacherActionsModal open={open} setOpen={setOpen} />
			</Form>

			<Pagination total={data?.meta?.total} />
		</>
	);
};

export default AssignTeacher;
