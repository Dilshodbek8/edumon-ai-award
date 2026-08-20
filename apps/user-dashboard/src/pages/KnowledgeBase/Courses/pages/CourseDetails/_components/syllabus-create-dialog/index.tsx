import { useSyllabusControllerGetSingleSyllabus } from '@esm-front/shared';
import { parseAsString, useQueryState } from 'nuqs';
import {
	Button,
	Checkbox,
	Credenza,
	CredenzaClose,
	CredenzaContent,
	CredenzaFooter,
	CredenzaHeader,
	CredenzaTitle,
	FormControl,
	FormField,
	FormInput,
	FormItem,
	FormLabel,
	FullScreenLoader,
	HintCoverInfo,
	useFormConfirmationHandler,
} from '@esm-front/shared-ui';
import type { ISyllabusType } from '@esm-front/shared/types';
import { NotebookTabs } from 'lucide-react';
import type * as React from 'react';
import { type FC, useEffect } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { CourseSchemaType } from '../../_schema/course-schema';
import { useOnSubmit } from '../../hooks/use-on-submit';

interface Props {
	readonly open: boolean;
	readonly setOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

export const SyllabusCreateDialog: FC<Props> = ({ open, setOpen }) => {
	const [id, setId] = useQueryState('id', parseAsString);

	const { data, isLoading } =
		useSyllabusControllerGetSingleSyllabus<ISyllabusType>(id!, {
			query: {
				enabled: !!id,
				queryKey: ['syllabus-theme', { id }],
			},
		});

	const { t } = useTranslation();

	const form = useFormContext<CourseSchemaType>();

	/** Form State */
	const {
		handleSubmit,
		formState: { isDirty, isValid },
	} = form;

	/** On Submit Handler */
	const { onSubmit, isPending } = useOnSubmit({ setOpen });

	/** Get Default Data */
	useEffect(() => {
		if (id && data && open) {
			form.reset({
				can_be_shared: data?.can_be_shared,
				name: data?.name,
			});
		}
	}, [id, data, open]);

	const { handleStateChange } = useFormConfirmationHandler({
		isDirty,
		onConfirm: ({ modalState }) => {
			if (!modalState) setId(null);
			setOpen(modalState);
			form.reset();
		},
	});

	return (
		<Credenza open={open} onOpenChange={handleStateChange}>
			<CredenzaContent className="px-0 pb-0">
				<CredenzaHeader className="px-4">
					<Button
						variant="outline"
						size="icon"
						className="my-2 [&_svg:not([class*='size-'])]:size-5 h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background"
					>
						<NotebookTabs className="h-5 w-5" />
					</Button>
					<CredenzaTitle>{t("O'quv rejasini qo'shish")}</CredenzaTitle>
				</CredenzaHeader>
				{isLoading ? (
					<FullScreenLoader />
				) : (
					<form
						autoComplete="off"
						onSubmit={handleSubmit(onSubmit)}
						className="flex h-full flex-col justify-around"
					>
						<div className="h-full px-4 flex flex-col gap-2 pb-3">
							<FormInput
								name="name"
								control={form.control}
								label={t("O'quv rejasining nomi")}
								className="my-2"
								isRequired={true}
								placeholder={t("O'quv rejasini nomini kiriting")}
							/>
							<FormField
								name="can_be_shared"
								control={form.control}
								render={({ field }) => (
									<FormItem className="flex items-center gap-1 space-y-0">
										<FormControl>
											<Checkbox
												id="can_be_shared"
												checked={field.value}
												onCheckedChange={field.onChange}
											/>
										</FormControl>
										<FormLabel htmlFor="can_be_shared" isRequired>
											<span>{t("Umumiy o'quv rejasi")}</span>
										</FormLabel>
										<HintCoverInfo
											suggestText={t(
												"Agar ushbu belgini tanlasangiz, ushbu o'quv rejasi umumiy bo'ladi va barcha foydalanuvchilar uchun ko'rinadi. Guruh yaratishda yoki o'quv rejasini guruhga biriktirishda ham mavjud bo'ladi. Umumiy bo'lmagan har qanday o'quv rejasi faqat sizga ko'rinadi",
											)}
										/>
									</FormItem>
								)}
							/>
						</div>
						<CredenzaFooter className="sticky bottom-0 left-0 w-full bg-background border-t">
							<div className="sha flex w-full justify-center gap-4 p-4 py-6 align-middle   ">
								<CredenzaClose asChild>
									<Button
										type="reset"
										variant="outline"
										className="w-full shadow-none hover:bg-background"
									>
										{t('Bekor qilish')}
									</Button>
								</CredenzaClose>
								<Button
									className="w-full"
									disabled={!isDirty || !isValid}
									loading={isPending}
									type="submit"
								>
									{t('Saqlash')}
								</Button>
							</div>
						</CredenzaFooter>
					</form>
				)}
			</CredenzaContent>
		</Credenza>
	);
};
