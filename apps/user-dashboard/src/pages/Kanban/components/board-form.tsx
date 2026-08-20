import {
	handleApiError,
	useKanbanControllerCreateBoard,
	useKanbanControllerUpdateBoard,
} from '@esm-front/shared';
import { Button, FormInput, cn } from '@esm-front/shared-ui';
import type { BoardType } from '@esm-front/shared/types';
import type { Dispatch, SetStateAction } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { queryClient } from '../../../main';
import useUserStore from '../../../store/useUserDataStore';
import useBoardStore from '../Board/store/useBoardData';
import { boardBackgrounds } from '../constants';
import { parseAsString, useQueryState } from 'nuqs';
import type { CreateKanbanSchema } from '../schema';

interface Props {
	selectedBackground: string | null;
	setSelectedBackground: Dispatch<SetStateAction<string | null>>;
	setOpen: Dispatch<SetStateAction<boolean>>;
}

const INITIAL_BACKGROUNDS = 6;

export default function BoardForm({
	selectedBackground,
	setOpen,
	setSelectedBackground,
}: Props) {
	const { t } = useTranslation();
	const form = useFormContext<CreateKanbanSchema>();
	const { userData } = useUserStore();

	const navigate = useNavigate();
	const [id] = useQueryState('id', parseAsString);

	const { mutateAsync: createBoard, isPending: createBoardPending } =
		useKanbanControllerCreateBoard({
			mutation: {
				onSuccess: (res) => {
					const typedRes = res as unknown as BoardType;
					toast.success(t('Muvaffaqiyatli yaratildi'));
					navigate(`/kanban/${typedRes?.id}`);
					setOpen(false);
					queryClient.invalidateQueries({ queryKey: ['boards'] });
				},
				onError: (err) => handleApiError(err),
			},
		});

	const { mutateAsync: updateBoard, isPending: updateBoardPending } =
		useKanbanControllerUpdateBoard({
			mutation: {
				onSuccess: () => {
					toast.success(t('Muvaffaqiyatli yangilandi'));
					navigate(`/kanban/${id}`);
					setOpen(false);
					queryClient.invalidateQueries({ queryKey: ['boards'] });
				},
				onError: (err) => handleApiError(err),
			},
		});

	const isSubmitting = createBoardPending || updateBoardPending;

	const {
		control,
		handleSubmit,
		formState: { errors },
		setValue,
	} = form;

	const { boardData } = useBoardStore();

	const initialBackgrounds = boardBackgrounds.slice(0, INITIAL_BACKGROUNDS);

	const handleBackgroundSelect = (backgroundId: string) => {
		setValue('image', backgroundId, { shouldValidate: true });
		setSelectedBackground(backgroundId);
	};

	const onSubmit = (values: CreateKanbanSchema) => {
		if (id) {
			updateBoard({
				id: id,
				data: {
					title: values.title,
					image_id: values.image ? values.image : undefined,
					is_main: boardData?.is_main ?? false,
				},
			});
		} else {
			createBoard({
				data: {
					title: values.title,
					branch_id: userData?.active_branch_id as string,
					image_id: values.image as string,
				},
			});
		}
	};

	return (
		<>
			<h3 className="mb-2">
				{t('Boardni orqa rasmini tanlang')}&nbsp;
				<span className="text-red-500">*</span>
			</h3>
			<div
				className={cn(
					errors.image && 'group border-2 border-destructive p-2 rounded-md',
					'grid grid-cols-3 grid-rows-2 gap-2 mb-4',
				)}
			>
				{initialBackgrounds.map((background) => (
					<div className="relative" key={background.id}>
						<picture>
							<source type="image/webp" srcSet={background.src} />
							<source type="image/jpeg" srcSet={background.src} />
							<img
								alt={background.id}
								src={background.src}
								loading="lazy"
								onClick={() => handleBackgroundSelect(background.id)}
								className={cn(
									'w-full h-20 cursor-pointer transition-all rounded-md object-cover',
									selectedBackground === background.id
										? 'scale-95 shadow-sm shadow-purple-700 border-2 border-purple-700'
										: 'scale-100 hover:scale-95',
								)}
							/>
						</picture>
					</div>
				))}
			</div>

			{errors?.image && (
				<p className="text-red-500 text-sm font-medium">{errors?.image?.message}</p>
			)}
			<form onSubmit={handleSubmit(onSubmit)}>
				<FormInput
					name="title"
					label={t('Doska nomi')}
					isRequired={true}
					control={control}
					placeholder={t('Doska nomini kiriting')}
				/>
				<Button size="md" full className="mt-4" loading={isSubmitting}>
					{t('Saqlash')}
				</Button>
			</form>
		</>
	);
}
