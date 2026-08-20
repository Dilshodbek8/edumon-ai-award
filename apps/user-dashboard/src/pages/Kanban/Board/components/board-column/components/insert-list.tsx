import { useOutsideAlerter } from '@esm-front/shared/hooks';
import {
	handleApiError,
	useKanbanControllerCreateBoardList,
} from '@esm-front/shared';
import {
	Button,
	Form,
	FormControl,
	FormField,
	FormItem,
	FormMessage,
	Textarea,
	cn,
} from '@esm-front/shared-ui';
import type { BoardType } from '@esm-front/shared/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { PlusIcon, X } from 'lucide-react';
import { type KeyboardEvent, useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../../../main';
import {
	type CreateKanbanListSchema,
	createKanbanListSchema,
} from '../../../../schema';

export default function InsertList({ boardData }: { boardData?: BoardType }) {
	const { t } = useTranslation();
	const [open, setOpen] = useState(false);
	const divFormRef = useRef<HTMLDivElement>(null);
	const inputRef = useRef<HTMLTextAreaElement | null>(null);
	const postBoardListMutation = useKanbanControllerCreateBoardList();

	const form = useForm<CreateKanbanListSchema>({
		resolver: zodResolver(createKanbanListSchema(t)),
		mode: 'onChange',
		defaultValues: {
			title: '',
		},
	});

	useEffect(() => {
		if (open && inputRef.current) {
			requestAnimationFrame(() => {
				inputRef.current?.focus();
			});
		}
	}, [open]);

	useOutsideAlerter({
		ref: divFormRef,
		handler: () => {
			setOpen(false);
		},
	});

	function onSubmit(data: CreateKanbanListSchema) {
		if (!boardData) return;

		postBoardListMutation.mutateAsync(
			{ data: { board_id: boardData.id, title: data.title } },
			{
				onSuccess: () => {
					toast.success('Muvaffaqiyatli yaratildi');
					queryClient.invalidateQueries({
						queryKey: ['kanban/board'],
					});
					requestAnimationFrame(() => {
						inputRef.current?.focus();
					});
					form.reset();
				},
				onError: (res) => handleApiError(res),
			},
		);
	}

	function onKeydownChange(e: KeyboardEvent<HTMLTextAreaElement>) {
		if (e.key === 'Enter' && !e.shiftKey) {
			e.preventDefault();
			form.handleSubmit(onSubmit)();
		}
	}

	if (!open) {
		return (
			<button
				type="button"
				onClick={() => setOpen(true)}
				disabled={postBoardListMutation.isPending}
				className="flex w-72 flex-shrink-0 items-center gap-2 rounded-lg bg-white/20 hover:bg-white/30 backdrop-blur-sm px-4 py-3 text-sm font-medium text-white transition-colors self-start"
			>
				<PlusIcon className="w-4 h-4" />
				{t("Yangi ustun qo'shish")}
			</button>
		);
	}

	return (
		<Form {...form}>
			<form onSubmit={form.handleSubmit(onSubmit)}>
				<div
					className="flex w-72 flex-shrink-0 items-start gap-2 flex-col bg-slate-800 rounded-lg p-2 self-start"
					ref={divFormRef}
				>
					<FormField
						name="title"
						control={form.control}
						render={({ field }) => {
							return (
								<FormItem className="w-full">
									<FormControl>
										<Textarea
											className={cn(
												'w-full bg-slate-700 text-slate-200 border-slate-600 focus:outline-none focus:ring-2 focus:ring-primary text-sm placeholder:text-slate-400 font-medium rounded-lg',
												{
													'border border-destructive': form?.formState?.errors.title,
													'opacity-50 cursor-not-allowed': postBoardListMutation.isPending,
												},
											)}
											placeholder={t('Ustun nomini kiriting...')}
											onChange={field.onChange}
											ref={inputRef}
											value={field.value}
											onKeyDown={onKeydownChange}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							);
						}}
					/>
					<div className="flex items-center gap-2">
						<Button
							size="sm"
							disabled={!form?.formState?.isDirty || !form?.formState?.isValid}
							type="submit"
							loading={postBoardListMutation.isPending}
						>
							{t("Ustun qo'shish")}
						</Button>
						<button
							type="button"
							onClick={() => setOpen(false)}
							className="p-1 rounded hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition-colors"
						>
							<X className="w-5 h-5" />
						</button>
					</div>
				</div>
			</form>
		</Form>
	);
}
