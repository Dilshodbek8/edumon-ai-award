import { useCreateSelectOptions } from '@esm-front/shared/hooks';
import {
	useStudentAndGroupControllerCreateAttendanceDate,
	useStudentAndGroupControllerGetAttendanceDays,
	useSyllabusControllerGetSyllabusThemes,
	WorkingDaysEnum,
} from '@esm-front/shared';
import {
	Badge,
	Button,
	FormControl,
	FormField,
	FormItem,
	FormMessage,
	ReactSelect,
} from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import type {
	AttendanceData,
	SyllabusThemeType,
} from '@esm-front/shared/types';
import {
	ACTIONS_ICON_SIZE,
	PAGE_START,
	TAKE_DATA_LIMIT,
} from '@esm-front/shared/variables';
import { useQueryClient } from '@tanstack/react-query';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import { AxiosError } from 'axios';
import { format as dfFormat } from 'date-fns';
import { Check, ClockIcon } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import useGroupInfo from '../../../_shared/store/use-group-info';
import useAttendanceDaysStore from '../../../_shared/store/useAttendanceDaysStore';
import type { AttendanceFormSchema } from '../_schema';
import { ATTENDANCE_DATE_FORMAT } from '../attendance-instance';

interface AttendanceFormProps {
	setLastSubmittedDate: Dispatch<SetStateAction<string | null>>;
}

export const AttendanceForm = ({
	setLastSubmittedDate,
}: AttendanceFormProps) => {
	const { days, setDays } = useAttendanceDaysStore();
	const { t } = useTranslation();
	const { userData } = useUserStore();
	const queryClient = useQueryClient();
	const { groupInfo: groupData } = useGroupInfo();
	const form = useFormContext<AttendanceFormSchema>();
	const { id } = useParams<{ id: string }>();

	const daysOfWeek = Object.values(WorkingDaysEnum);
	const today = new Date();
	const adjustedDayIndex = today.getDay() === 0 ? 6 : today.getDay() - 1;
	const todayName = daysOfWeek[adjustedDayIndex];

	const todaySchedule = groupData?.class_days?.find(
		(item) => item.day === todayName,
	);
	const startTime = todaySchedule?.start_time ?? null;
	const endTime = todaySchedule?.end_time ?? null;

	const { refetch } =
		useStudentAndGroupControllerGetAttendanceDays<AttendanceData>(
			{ group_id: id! },
			{ query: { enabled: false } },
		);

	const addAttendanceEntry = useStudentAndGroupControllerCreateAttendanceDate({
		mutation: {
			onSuccess: async (mutationResponse) => {
				toast.success(t('Muvaffaqiyatli faollashtirildi'));
				queryClient.invalidateQueries({ queryKey: ['attendance-info'] });

				// Refetch days — the response now includes students_pre_fill
				// from building check-in logs, which attendance-instance reads
				// directly from the days store.
				const refetchData = await refetch();
				if (refetchData?.data) {
					setDays(refetchData.data as AttendanceData);
				}

				setLastSubmittedDate(
					form.getValues('formatted_date') ||
						dfFormat(new Date(), ATTENDANCE_DATE_FORMAT),
				);
			},
			onError: (error) => {
				if (error instanceof AxiosError) {
					if (error.response?.data?.message) {
						toast.error(error.response?.data?.message);
					}
					if (error.response?.data?.meta?.url) {
						window.open(error.response?.data?.meta?.url, '_blank');
					}
				}
			},
		},
	});

	const fields = useWatch<AttendanceFormSchema>({ control: form.control });

	const syllabusThemeQueryParams = {
		page: PAGE_START,
		take: TAKE_DATA_LIMIT,
		syllabus_id: groupData?.syllabus_id!,
	};

	const { data: syllabus, isLoading: isLoadingSyllabus } =
		useSyllabusControllerGetSyllabusThemes<APIResponse<SyllabusThemeType>>(
			syllabusThemeQueryParams,
		);

	const syllabusOptions = useCreateSelectOptions(syllabus?.data, {
		labelKey: 'name',
		valueKey: 'id',
	});

	const datesOptions =
		days?.futureDates?.map((date) => ({
			label: date,
			value: date,
		})) ?? [];

	const onSubmit = (data: AttendanceFormSchema) => {
		if (!(data.theme_id && data.formatted_date)) {
			toast.error(t('Iltimos, mavzular va sana tanlang'));
			return;
		}

		const existingEntry = days?.formattedAttendanceDates?.[data.formatted_date];

		if (existingEntry !== null && existingEntry !== undefined) {
			if (existingEntry.status) {
				toast.error(t('Bu sana uchun dars bekor qilingan'));
			} else {
				toast.error(t("Bu sana uchun yo'qlama mavjud"));
			}
			return;
		}

		addAttendanceEntry.mutate({
			data: {
				theme_id: data.theme_id,
				formatted_date:
					data.formatted_date || dfFormat(new Date(), ATTENDANCE_DATE_FORMAT),
				group_id: id!,
				created_by: userData?.worker_id as string,
			},
		});
	};

	return (
		<form
			className="flex w-full flex-col items-start lg:items-center justify-between gap-4 md:flex-row"
			onSubmit={form.handleSubmit(onSubmit)}
		>
			<FormField
				control={form.control}
				name="theme_id"
				render={({ field }) => (
					<FormItem className="w-full">
						<FormControl>
							<ReactSelect
								{...field}
								isClearable
								isLoading={isLoadingSyllabus}
								isSearchable
								placeholder={t('Mavzularni birikting')}
								options={syllabusOptions}
							/>
						</FormControl>
						<FormMessage />
					</FormItem>
				)}
			/>

			<FormField
				control={form.control}
				name="formatted_date"
				render={({ field, fieldState }) => (
					<FormItem className="w-full">
						<FormControl>
							<ReactSelect
								{...field}
								placeholder={t('Sanani tanlang')}
								options={datesOptions}
							/>
						</FormControl>
						<FormMessage>{fieldState?.error?.message}</FormMessage>
					</FormItem>
				)}
			/>

			{startTime && endTime && (
				<Badge
					variant="outline"
					className="w-max shrink-0 rounded-lg border-border/60 bg-muted/30 px-3 py-2 font-normal text-sm flex items-center gap-2"
				>
					<ClockIcon size={ACTIONS_ICON_SIZE} className="text-muted-foreground" />
					<span className="font-semibold tabular-nums tracking-wider">
						{startTime}-{endTime}
					</span>
				</Badge>
			)}

			<Button
				icon={<Check size={18} />}
				variant="outlined"
				type="submit"
				aria-label="Submit"
				loading={addAttendanceEntry.isPending}
				disabled={!(fields.formatted_date && fields.theme_id)}
				className="shrink-0 rounded-xl"
			>
				{t('Tasdiqlash')}
			</Button>
		</form>
	);
};
