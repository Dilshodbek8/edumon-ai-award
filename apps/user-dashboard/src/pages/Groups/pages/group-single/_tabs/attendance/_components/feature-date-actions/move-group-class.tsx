import {
	handleApiError,
	useGroupControllerMoveLesson,
} from '@esm-front/shared';
import { parseAsString, useQueryState } from 'nuqs';
import {
	Button,
	CredenzaClose,
	CredenzaFooter,
	DateTimePicker24h,
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	Textarea,
} from '@esm-front/shared-ui';
import type { MoveGroupLessonType } from '@esm-front/shared/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { queryClient } from '@user-dashboard/main';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import { isValid as dfIsValid, parse as dfParse } from 'date-fns';
import { useEffect, type FC } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { ATTENDANCE_DATE_FORMAT } from '../../attendance-instance';
import useAttendanceActionsStore from '../../store/useAttendanceDateActions';
import {
	moveGroupClassSchema,
	type moveGroupClassSchemaType,
} from './date-actions.schema';

export const MoveGroupClass: FC = () => {
	const [moveGroupClassDate] = useQueryState(
		'moveGroupClassDate',
		parseAsString,
	);
	const { t } = useTranslation();
	const params = useParams<{ id: string }>();
	const actions = useAttendanceActionsStore((state) => state.actions);
	const closeAction = useAttendanceActionsStore((state) => state.closeAction);

	const createMutation = useGroupControllerMoveLesson({
		mutation: {
			onSuccess: () => {
				toast.success(t('Successfully moved the group class'));
				closeAction();
				queryClient.invalidateQueries({ queryKey: ['attendance-info'] });
				form.reset();
			},
			onError: (error) => handleApiError(error),
		},
	});

	const { userData } = useUserStore();

	const date = moveGroupClassDate;

	const form = useForm<moveGroupClassSchemaType>({
		resolver: zodResolver(moveGroupClassSchema(t)),
		defaultValues: {
			date: (() => {
				if (!date) return undefined;
				const parsed = dfParse(date, ATTENDANCE_DATE_FORMAT, new Date());
				return dfIsValid(parsed) ? parsed : undefined;
			})(),
		},
		mode: 'onChange',
	});

	const {
		control,
		handleSubmit,
		reset,
		formState: { isDirty, isValid },
	} = form;

	useEffect(() => {
		if (!actions?.isOpen && actions?.type === 'MOVE_GROUP_CLASS') {
			reset();
		}
	}, [actions?.isOpen]);

	function onSubmit(data: moveGroupClassSchemaType) {
		const payload: MoveGroupLessonType = {
			created_by: userData?.worker_id!,
			description: data?.description!,
			group_id: params?.id!,
			from_date_formatted: date!,
			to_date_formatted: data?.date?.toISOString(),
		};
		createMutation.mutate({ data: payload });
	}

	return (
		<Form {...form}>
			<form
				className="w-full h-full justify-around overflow-y-auto"
				onSubmit={handleSubmit(onSubmit)}
			>
				<div className="flex h-full flex-col gap-2 px-4 pb-2">
					<FormField
						control={control}
						name="date"
						render={({ field }) => (
							<FormItem>
								<FormLabel htmlFor="due-date">
									{t("Darsni ko'chirish sanasi")}
								</FormLabel>
								<FormControl>
									<DateTimePicker24h date={field.value!} setDate={field.onChange} />
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
					<FormField
						control={control}
						name="description"
						render={({ field }) => (
							<FormItem className="space-y-1">
								<FormLabel htmlFor="description">{t('Izoh')}</FormLabel>
								<FormControl>
									<Textarea id="description" {...field} placeholder={t('Izoh')} />
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
				</div>
				<CredenzaFooter className="sticky bottom-0 left-0 w-full bg-background border-t">
					<div className="flex w-full justify-center gap-4 p-4 align-middle">
						<CredenzaClose asChild>
							<Button
								variant="outline"
								disabled={createMutation.isPending}
								full={true}
								type="reset"
							>
								{t('Bekor qilish')}
							</Button>
						</CredenzaClose>

						<Button
							className="w-full"
							disabled={!isDirty || !isValid}
							loading={createMutation.isPending}
							type="submit"
						>
							{t('Saqlash')}
						</Button>
					</div>
				</CredenzaFooter>
			</form>
		</Form>
	);
};
