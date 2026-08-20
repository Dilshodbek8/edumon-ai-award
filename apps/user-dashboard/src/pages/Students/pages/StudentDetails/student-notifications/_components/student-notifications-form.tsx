import { parseAsString, useQueryState } from 'nuqs';
import { useStudentNotificationsControllerGetOneStudentNotifications } from '@esm-front/shared';
import {
	Button,
	CredenzaClose,
	CredenzaFooter,
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	FullScreenLoader,
	Textarea,
} from '@esm-front/shared-ui';
import type { PageActionsProps } from '@esm-front/shared/interface';
import type { StudentNotifications } from '@esm-front/shared/types';
import { type Dispatch, type SetStateAction, useEffect } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useCreateStudentNotificationHandler } from '../_hooks/useCreateStudentNotification';
import type { StudentNotificationsFormSchemaType } from '../_schema';

export function StudentNotificationForm({
	close,
}: {
	close: Dispatch<SetStateAction<PageActionsProps>>;
}) {
	const { t } = useTranslation();

	const [notificationId] = useQueryState('id', parseAsString);

	const form = useFormContext<StudentNotificationsFormSchemaType>();

	const { data, isLoading: getSingleLoading } =
		useStudentNotificationsControllerGetOneStudentNotifications<StudentNotifications>(
			notificationId!,
			{
				query: {
					enabled: !!notificationId,
				},
			},
		);

	const {
		handleSubmit,
		control,
		formState: { isDirty, isValid },
		reset,
	} = form;

	useEffect(() => {
		if (data) {
			reset({ ...data });
		}
	}, [notificationId, data]);

	const { handleOnSubmit, isLoading } = useCreateStudentNotificationHandler({
		close,
	});

	return (
		<Form {...form}>
			<form
				className="flex h-full flex-col justify-around gap-2"
				onSubmit={handleSubmit(handleOnSubmit)}
			>
				{getSingleLoading ? (
					<FullScreenLoader />
				) : (
					<>
						<div className="h-full px-4">
							<FormField
								name="description"
								control={control}
								render={({ field }) => (
									<FormItem className="space-y-1">
										<FormLabel isRequired>{t('Eslatma')}</FormLabel>
										<FormControl>
											<Textarea
												placeholder={t('Eslatmani kiriting')}
												className="w-full"
												{...field}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
						</div>
						<CredenzaFooter className="sticky bottom-0 left-0 w-full bg-background border-t">
							<div className="flex w-full justify-center gap-4 p-4 align-middle  ">
								<CredenzaClose asChild>
									<Button
										variant="outline"
										className="w-full shadow-none hover:bg-background"
									>
										{t('Bekor qilish')}
									</Button>
								</CredenzaClose>
								<Button
									disabled={!isValid || !isDirty}
									loading={isLoading}
									className="w-full"
									type="submit"
								>
									{t('Saqlash')}
								</Button>
							</div>
						</CredenzaFooter>
					</>
				)}
			</form>
		</Form>
	);
}
