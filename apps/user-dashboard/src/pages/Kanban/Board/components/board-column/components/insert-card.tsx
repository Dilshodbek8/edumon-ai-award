import {
	handleApiError,
	useKanbanControllerCreateBoardListCard,
} from '@esm-front/shared';
import {
	Button,
	Editable,
	EditableArea,
	EditableCancel,
	EditableInput,
	EditablePreview,
	EditableSubmit,
	EditableToolbar,
	EditableTrigger,
	Form,
	FormControl,
	FormField,
	FormItem,
	cn,
} from '@esm-front/shared-ui';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { PlusIcon, XIcon } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { z } from 'zod';
import useUserStore from '../../../../../../store/useUserDataStore';

interface Props {
	listId: string;
}

const InsertCard = ({ listId }: Props) => {
	const { t } = useTranslation();

	const [editing, setEditing] = useState<boolean>(false);
	const { userData } = useUserStore();
	const queryClient = useQueryClient();

	const colSchema = z.object({
		title: z.string().min(2, {
			message: t('Kamida 2 ta belgi'),
		}),
	});

	const { mutateAsync: createCard, isPending: isCardPending } =
		useKanbanControllerCreateBoardListCard({
			mutation: {
				onSuccess: () => {
					queryClient.invalidateQueries({
						queryKey: ['kanban/board'],
					});
					setEditing(true);
					toast.success(t("Vazifa muvaffaqiyatli qo'shildi"));
				},
				onError: (err) => handleApiError(err),
			},
		});

	type ColSchemaType = z.infer<typeof colSchema>;

	const form = useForm<ColSchemaType>({
		resolver: zodResolver(colSchema),
		defaultValues: {
			title: '',
		},
		mode: 'onBlur',
	});

	function onSubmit(values: ColSchemaType) {
		if (!values?.title?.trim()) {
			return;
		}

		form.reset();

		createCard({
			data: {
				list_id: listId,
				title: values.title,
				created_by: userData?.worker_id || (userData?.id as string),
				labels: [],
				members: [],
			},
		});
	}

	return (
		<Form {...form}>
			<form onSubmit={form.handleSubmit(onSubmit)}>
				<FormField
					control={form.control}
					name="title"
					render={({ field }) => {
						return (
							<FormItem>
								<FormControl>
									<Editable
										required
										defaultValue={field.value}
										value={field.value}
										onValueChange={field.onChange}
										editing={editing}
										onEditingChange={setEditing}
										invalid={!!form.formState.errors.title}
										onSubmit={(value) => onSubmit({ title: value })}
										onEscapeKeyDown={(e) => e.stopPropagation()}
									>
										<EditableArea>
											<EditablePreview className="hidden" />
											<EditableInput
												className={cn(
													'w-full px-2 py-1.5 rounded-lg border border-input bg-background text-sm shadow-sm transition-colors',
													'resize-none overflow-y-auto whitespace-pre-wrap',
													'placeholder:text-muted-foreground',
													'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[--primary] focus-visible:ring-offset-2',
												)}
												placeholder={t('Vazifa nomini kiriting...')}
											/>
										</EditableArea>
										<EditableTrigger asChild>
											<button
												type="button"
												disabled={isCardPending}
												className="flex w-full items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm text-slate-400 hover:bg-slate-700/50 hover:text-slate-200 transition-colors"
											>
												<PlusIcon className="w-4 h-4" />
												{t("Vazifa qo'shish")}
											</button>
										</EditableTrigger>
										<EditableToolbar className="mt-2 flex items-center gap-1">
											<EditableSubmit asChild>
												<Button
													disabled={isCardPending || !form.formState.isValid}
													size="sm"
												>
													{t("Vazifa qo'shish")}
												</Button>
											</EditableSubmit>
											<EditableCancel asChild>
												<button
													type="button"
													className="rounded p-1 text-slate-400 hover:text-slate-100 hover:bg-slate-700 transition-colors"
												>
													<XIcon className="w-5 h-5" />
												</button>
											</EditableCancel>
										</EditableToolbar>
									</Editable>
								</FormControl>
							</FormItem>
						);
					}}
				/>
			</form>
		</Form>
	);
};

export default InsertCard;
