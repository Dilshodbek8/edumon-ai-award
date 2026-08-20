import { parseAsString, useQueryState } from 'nuqs';
import {
	handleApiError,
	useSubjectControllerCreate,
	useSubjectControllerFindOne,
	useSubjectControllerUpdate,
	type SubjectResponseDto,
} from '@esm-front/shared';
import {
	Button,
	CredenzaFooter,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	FullScreenLoader,
	Input,
} from '@esm-front/shared-ui';
import { useEffect, type Dispatch, type SetStateAction } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../../main';
import type { SubjectSchema } from '../schema';

interface ISubjectsFormProps {
	readonly setIsOpen: Dispatch<SetStateAction<boolean>>;
}

const SubjectsForm = ({ setIsOpen }: ISubjectsFormProps) => {
	const form = useFormContext<SubjectSchema>();
	const { t } = useTranslation();

	const {
		handleSubmit,
		reset,
		formState: { isDirty, isValid },
	} = form;
	const [id, setId] = useQueryState('id', parseAsString);
	const createMutation = useSubjectControllerCreate();
	const updateMutation = useSubjectControllerUpdate();

	const { data: subject, isLoading: subjectLoading } =
		useSubjectControllerFindOne<SubjectResponseDto>(id!, {
			query: {
				enabled: !!id,
				queryKey: ['subject', id],
			},
		});

	function onSubmit(values: SubjectSchema) {
		const payload = {
			name_uz: values.name_uz!,
			name_ru: values.name_ru!,
			name_en: values.name_en!,
		};

		if (id) {
			updateMutation.mutate(
				{
					id,
					data: payload,
				},
				{
					onSuccess: () => {
						toast.success(t('Mavzu muvaffaqiyatli yangilandi'));
						reset();
						queryClient.invalidateQueries({
							queryKey: ['subjects'],
						});
						setIsOpen(false);
					},
					onError: (error) => handleApiError(error),
				},
			);
		} else {
			createMutation.mutate(
				{ data: payload },
				{
					onSuccess: () => {
						toast.success(t("Mavzu muvaffaqiyatli qo'shildi"));
						reset();
						setIsOpen(false);
						queryClient.invalidateQueries({
							queryKey: ['subjects'],
						});
						setId(null);
					},
					onError: (error) => handleApiError(error),
				},
			);
		}
	}

	const isPending = createMutation.isPending || updateMutation.isPending;

	useEffect(() => {
		if (id) {
			reset({
				name_uz: subject?.name_uz,
				name_ru: subject?.name_ru,
				name_en: subject?.name_en,
			});
		}
	}, [id, subject]);

	if (subjectLoading) return <FullScreenLoader />;

	return (
		<form
			onSubmit={handleSubmit(onSubmit)}
			className="flex flex-col justify-around overflow-y-auto h-full"
		>
			<div className="flex flex-col gap-4 px-4 pb-4 h-full">
				<FormField
					control={form.control}
					name="name_uz"
					render={({ field }) => (
						<FormItem>
							<FormLabel isRequired>{t('Nomi (uz)')}</FormLabel>
							<FormControl>
								<Input placeholder={t('Nomi uz ni kiriting')} {...field} />
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>

				<FormField
					control={form.control}
					name="name_ru"
					render={({ field }) => (
						<FormItem>
							<FormLabel isRequired>{t('Nomi (ru)')}</FormLabel>
							<FormControl>
								<Input placeholder={t('Nomi ru ni kiriting')} {...field} />
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>

				<FormField
					control={form.control}
					name="name_en"
					render={({ field }) => (
						<FormItem>
							<FormLabel isRequired>{t('Nomi (en)')}</FormLabel>
							<FormControl>
								<Input placeholder={t('Nomi en ni kiriting')} {...field} />
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>
			</div>

			<CredenzaFooter className="sticky bottom-0 left-0 w-full bg-background border-t">
				<div className="flex w-full justify-center gap-4 p-4 align-middle  ">
					<Button
						onClick={() => setIsOpen(false)}
						type="reset"
						variant="outline"
						className="w-full shadow-none hover:bg-background"
					>
						{t('Bekor qilish')}
					</Button>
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
		</form>
	);
};

export default SubjectsForm;
