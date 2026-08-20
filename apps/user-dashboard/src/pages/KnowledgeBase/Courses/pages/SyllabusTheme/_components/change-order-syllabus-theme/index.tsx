import { useSyllabusControllerGetSingleSyllabus } from '@esm-front/shared';
import {
	Button,
	Credenza,
	CredenzaContent,
	CredenzaDescription,
	CredenzaFooter,
	CredenzaHeader,
	CredenzaTitle,
	CredenzaTrigger,
	FullScreenLoader,
	ScrollArea,
	cn,
	useConfirm,
	useFormConfirmationHandler,
} from '@esm-front/shared-ui';
import type {
	ISyllabusType,
	ResultUseQuerySyllabusThemeType,
	SyllabusThemeType,
} from '@esm-front/shared/types';

import { DragDropContext, Droppable } from '@hello-pangea/dnd';
import { GripVertical, RefreshCw } from 'lucide-react';

import {
	type Dispatch,
	type FC,
	type SetStateAction,
	useCallback,
	useEffect,
	useState,
} from 'react';

import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { useChangeDragEngDrop } from '../../hooks/useChangeDragEngDrop';
import { useChangeSyllabusOrder } from '../../hooks/useChangeSyllabusOrder';
import { checkSyllabusThemeIsDirty } from '../../utils/check-syllabus-isDirty';
import { DraggableItem } from './draggable-item';

// Main Component Themes Props
interface ChangeOrderSyllabusThemeProps {
	themes: ResultUseQuerySyllabusThemeType | undefined;
}

export const ChangeOrderSyllabusTheme: FC<ChangeOrderSyllabusThemeProps> = ({
	themes,
}) => {
	// Translation
	const { t } = useTranslation();
	// Local States
	const [open, setOpen] = useState(false);
	const [changedThemes, setChangedThemes] = useState<
		Omit<ResultUseQuerySyllabusThemeType, 'meta'>
	>({ data: [] });

	useEffect(() => {
		setChangedThemes(themes ? { data: themes.data } : { data: [] });
	}, [themes]);

	// Check if there is any unsaved changes
	const isDirty = checkSyllabusThemeIsDirty(
		changedThemes.data,
		themes?.data || [],
	);

	const { handleStateChange } = useFormConfirmationHandler({
		isDirty,
		onConfirm: ({ modalState }) => {
			setOpen(modalState);
			setChangedThemes({ data: themes?.data || [] });
		},
	});

	return (
		<Credenza
			open={open}
			onOpenChange={(open) => {
				if (isDirty) handleStateChange(open);
				else setOpen(open);
			}}
		>
			<CredenzaTrigger asChild>
				<Button onClick={() => setOpen(true)} type="button" variant="outline">
					{t("Mavzu joyini o'zgartirish")}
				</Button>
			</CredenzaTrigger>
			<CredenzaContent className={cn('lg:max-w-2xl w-full max-w-full px-0 pb-0')}>
				<CredenzaHeader className="px-4">
					<Button
						variant="outline"
						size="icon"
						className="my-2 [&_svg:not([class*='size-'])]:size-5 h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background"
					>
						<GripVertical className="h-5 w-5" />
					</Button>
					<CredenzaTitle>{t("Mavzu joyini o'zgartirish")}</CredenzaTitle>
					<CredenzaDescription className="relative">
						{t(
							"Shu yerdan siz mavzular ketma ketligini tortish orqali joylashuvini o'zgartirishingiz mumkin.",
						)}
					</CredenzaDescription>
				</CredenzaHeader>
				<ChangeSyllabusThemeContent
					themes={changedThemes}
					setThemes={setChangedThemes}
					mainThemes={themes}
					setOpen={setOpen}
				/>
			</CredenzaContent>
		</Credenza>
	);
};

type ChangeSyllabusThemeContentProps = {
	setOpen: Dispatch<SetStateAction<boolean>>;
	mainThemes: ResultUseQuerySyllabusThemeType | undefined;
	setThemes: Dispatch<
		SetStateAction<Omit<ResultUseQuerySyllabusThemeType, 'meta'>>
	>;
	themes: Omit<ResultUseQuerySyllabusThemeType, 'meta'>;
};

const Placeholder: FC = () => {
	const { t } = useTranslation();
	return (
		<div className="flex h-[60vh] flex-col items-center justify-center text-center">
			<p>{t("Mavzular ro'yxati mavjud emas")}</p>
			<p>{t('Siz hali hech qanday mavzu qushmagansiz')}</p>
		</div>
	);
};

const ChangeSyllabusThemeContent: FC<ChangeSyllabusThemeContentProps> = ({
	setOpen,
	mainThemes,
	setThemes,
	themes,
}) => {
	const { t } = useTranslation();
	const params = useParams<{ id: string }>() as { id: string };
	const { data: syllabusData, isLoading } =
		useSyllabusControllerGetSingleSyllabus<ISyllabusType>(params?.id!, {
			query: {
				enabled: !!params?.id,
			},
		});

	const confirm = useConfirm();
	const isDirty = checkSyllabusThemeIsDirty(themes.data, mainThemes?.data || []);

	const { onSubmit, isPending } = useChangeSyllabusOrder({
		setOpen,
		curriculumData: syllabusData,
		themes,
	});

	const handleCancel = useCallback(() => {
		if (isDirty) {
			confirm({
				title: t("Bu amal o'zgarishlarni bekor qiladi"),
				body: t("Saqlanmagan o'zgarishlarni o'chirmoqchimisiz?"),
				actionButton: t('Yopish'),
				cancelButton: t('Bekor qilish'),
			}).then(() => setOpen(false));
		} else {
			setOpen(false);
		}
	}, [isDirty, confirm, setOpen]);

	const { handleReset, onDragEnd } = useChangeDragEngDrop({
		mainThemes,
		setThemes,
		themes,
	});

	return (
		<div className="flex flex-col gap-4 h-full">
			{isLoading ? (
				<FullScreenLoader />
			) : (
				<div className="flex flex-col gap-4 h-full">
					<Button
						onClick={handleReset}
						variant="outline"
						disabled={!isDirty}
						className="mx-4 w-max"
						icon={<RefreshCw className="size-4" />}
					>
						{t('Mavzularni tartibga qaytarish')}
					</Button>

					<ScrollArea className="h-[90vh]">
						<DragDropContext onDragEnd={onDragEnd}>
							<Droppable droppableId="tasks">
								{(droppableProvider) => (
									<ul
										ref={droppableProvider.innerRef}
										{...droppableProvider.droppableProps}
										className="mx-4 mt-8 h-[55vh] overflow-y-auto"
									>
										{themes?.data.length ? (
											themes?.data?.map((theme: SyllabusThemeType, index: number) => (
												<DraggableItem key={theme.id} theme={theme} index={index} />
											))
										) : (
											<Placeholder />
										)}
										{droppableProvider.placeholder}
									</ul>
								)}
							</Droppable>
						</DragDropContext>
					</ScrollArea>

					<CredenzaFooter className="sticky right-0 -bottom-1 w-full bg-background">
						<div className="flex w-full justify-center gap-4 p-4">
							<Button
								onClick={handleCancel}
								variant="outline"
								className="w-full shadow-none hover:bg-background"
							>
								{t('Bekor qilish')}
							</Button>
							<Button
								onClick={onSubmit}
								disabled={!isDirty}
								className="w-full"
								loading={isPending}
							>
								{t('Saqlash')}
							</Button>
						</div>
					</CredenzaFooter>
				</div>
			)}
		</div>
	);
};
