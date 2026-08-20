import { parseAsString, useQueryState } from 'nuqs';
import { useStudentNotesControllerGetOneStudentNotes } from '@esm-front/shared';
import {
	Button,
	CredenzaClose,
	CredenzaFooter,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	FullScreenLoader,
	Textarea,
} from '@esm-front/shared-ui';
import type { SetPageActions } from '@esm-front/shared/interface';
import type { StudentNotesType } from '@esm-front/shared/types';
import { useEffect } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useStudentNotesHandler } from '../_hooks/useCreateStudentNotes';
import type { StudentNotesFormSchemaType } from '../_schema';

interface Props {
	close: SetPageActions;
}

export function StudentNotesForm({ close }: Props) {
	const { t } = useTranslation();

	const [identifier] = useQueryState('id', parseAsString);

	const { data: result, isLoading } =
		useStudentNotesControllerGetOneStudentNotes<StudentNotesType>(identifier!, {
			query: {
				enabled: !!identifier,
			},
		});

	const form = useFormContext<StudentNotesFormSchemaType>();

	const {
		handleSubmit,
		control,
		formState: { isDirty, isValid },
		reset,
	} = form;

	useEffect(() => {
		if (result) {
			reset({
				description: result.description,
			});
		}
	}, [identifier, result]);

	const { handleOnSubmit, isPending } = useStudentNotesHandler({
		close,
	});

	return (
		<form
			className="flex h-full flex-col justify-around gap-2"
			onSubmit={handleSubmit(handleOnSubmit)}
		>
			{isLoading ? (
				<FullScreenLoader />
			) : (
				<>
					<div className="h-full px-4">
						<FormField
							name="description"
							control={control}
							render={({ field }) => (
								<FormItem className="space-y-1">
									<FormLabel>{t('Izoh')}</FormLabel>
									<FormControl>
										<Textarea placeholder={t('Izohni kiriting')} {...field} />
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
									type="reset"
									variant="outline"
									disabled={isPending}
									className="w-full shadow-none hover:bg-background"
								>
									{t('Bekor qilish')}
								</Button>
							</CredenzaClose>
							<Button
								disabled={!isValid || !isDirty}
								loading={isPending}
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
	);
}
