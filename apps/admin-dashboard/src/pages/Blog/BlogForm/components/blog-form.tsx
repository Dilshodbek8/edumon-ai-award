import {
	handleApiError,
	useBlogControllerCreate,
	useBlogControllerFindOne,
	useBlogControllerUpdate,
	useFileControllerUploadFile,
} from '@esm-front/shared';
import {
	Button,
	cn,
	FileUploader,
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	FullScreenLoader,
	Input,
	MinimalTiptapEditor,
	type OptionType,
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
} from '@esm-front/shared-ui';
import type { TBlog, UploadedFileInfoProps } from '@esm-front/shared/types';
import { ACTIONS_ICON_SIZE } from '@esm-front/shared/variables';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { parseAsString, useQueryState } from 'nuqs';
import { toast } from 'react-toastify';
import useUserStore from '../../../../store/useUserDataStore';
import { blogSchema, type TBlogSchema } from '../schema';

export default function BlogForm() {
	const { t } = useTranslation();
	const [id] = useQueryState('id', parseAsString);
	const navigate = useNavigate();

	const resetCounter = useRef(0);

	const { mutateAsync: createBlogMutation, isPending: isCreatePending } =
		useBlogControllerCreate();

	const { data: blog, isLoading: blogLoading } = useBlogControllerFindOne<TBlog>(
		id!,
		{
			query: {
				enabled: !!id,
				queryKey: ['blog', { id: id }],
			},
		},
	);

	const { userData } = useUserStore();
	const { mutateAsync: updateBlogMutation, isPending: isUpdatePending } =
		useBlogControllerUpdate();

	const form = useForm<TBlogSchema>({
		resolver: zodResolver(blogSchema(t)),
		mode: 'onChange',
		defaultValues: {
			lang: ['uz', 'ru', 'en'],
			title_uz: blog?.title_uz || '',
			title_en: blog?.title_en || '',
			title_ru: blog?.title_ru || '',
			content_en: blog?.content_en || '',
			content_ru: blog?.content_ru || '',
			content_uz: blog?.content_uz || '',
			img: blog?.img?.id || undefined,
		},
	});

	const {
		control,
		formState: { errors },
		reset,
	} = form;

	function getFormErrors(languageTab: 'uz' | 'ru' | 'en') {
		const hasErr =
			!!errors?.[`title_${languageTab}`] || !!errors?.[`content_${languageTab}`];
		return hasErr;
	}

	const { mutate: uploadFileMutation, isPending: isUploadPending } =
		useFileControllerUploadFile();

	function handleOnSubmit(values: TBlogSchema) {
		if (values.img instanceof File) {
			uploadFileMutation(
				{
					data: {
						file: values?.img,
						org_id: userData?.active_org_id || '1',
					},
				},
				{
					onSuccess: (res) => {
						const typedRes = res as unknown as UploadedFileInfoProps;
						const fileId = typedRes?.id;
						toast.success(t('Fayl muvaffaqiyatli yuklandi'));
						blogActions(values, fileId);
					},
					onError: (err) => handleApiError(err),
				},
			);
		} else {
			blogActions(values, values?.img ? values?.img : null);
		}
	}

	const languages = useWatch({
		control,
		name: 'lang',
		defaultValue: ['uz', 'ru', 'en'],
	});

	useEffect(() => {
		if (blog) {
			reset({
				content_en: blog?.content_en,
				content_uz: blog?.content_uz,
				content_ru: blog?.content_ru,
				title_en: blog?.title_en,
				title_uz: blog?.title_uz,
				title_ru: blog?.title_ru,
				lang: ['uz', 'ru', 'en'],
				img: blog?.img?.id,
			});

			resetCounter.current += 1;
		}
	}, [blog, id]);

	function blogActions(values: TBlogSchema, imageId: string | null) {
		const payload = {
			img: imageId as string,
			content_en: values?.content_en,
			content_uz: values?.content_uz,
			content_ru: values?.content_ru,
			title_en: values?.title_en,
			title_uz: values?.title_uz,
			title_ru: values?.title_ru,
		};
		if (id) {
			updateBlogMutation(
				{
					data: payload,
					id: id!,
				},
				{
					onSuccess: () => {
						toast.success(t('Muvaffaqiyatli yagilandi'));
						form.reset();
						navigate('/blog');
					},
					onError: (err) => handleApiError(err),
				},
			);
		} else {
			createBlogMutation(
				{ data: payload },
				{
					onSuccess: () => {
						toast.success(t('Successfully created'));
						form.reset();
						navigate('/blog');
					},
					onError: (err) => handleApiError(err),
				},
			);
		}
	}

	const blogLanguages: OptionType[] = [
		{ label: `${t('O’zbekcha')}`, value: 'uz' },
		{ label: `${t('English')}`, value: 'en' },
		{ label: `${t('Русский')}`, value: 'ru' },
	];

	return (
		<Form {...form}>
			{blogLoading ? (
				<FullScreenLoader />
			) : (
				<form
					onSubmit={form.handleSubmit(handleOnSubmit)}
					className="relative flex h-full flex-col justify-between"
				>
					<Tabs defaultValue="uz" className="px-4">
						<div className="container mx-auto w-full max-w-full md:max-w-4xl">
							<TabsList className="flex responsive-mobile:h-14 w-full items-start justify-start overflow-y-hidden responsive-mobile:overflow-x-auto md:w-max">
								{languages?.map((languageTab) => {
									const tabsListErrs = getFormErrors(languageTab);
									return (
										<TabsTrigger
											className={cn(
												tabsListErrs && 'text-red-500 data-[state=active]:text-destructive',
											)}
											key={languageTab}
											value={languageTab}
										>
											{
												blogLanguages.find((language) => language.value === languageTab)
													?.label
											}
											{tabsListErrs && (
												<AlertCircle
													className="text-red-500 ml-2"
													size={ACTIONS_ICON_SIZE}
												/>
											)}
										</TabsTrigger>
									);
								})}
							</TabsList>

							{languages?.map((lang) => {
								return (
									<TabsContent
										value={lang}
										key={`${lang}-${id || 'initial'}`}
										className="flex h-full w-full flex-col gap-2"
									>
										<FormField
											control={control}
											name={`title_${lang}`}
											render={({ field }) => (
												<FormItem>
													<FormLabel isRequired>{t('Nomi')}</FormLabel>
													<FormControl>
														<Input
															autoFocus={true}
															{...field}
															placeholder={t('Blog nomini kiriting')}
														/>
													</FormControl>
													<FormMessage />
												</FormItem>
											)}
										/>
										<FormField
											control={control}
											name={`content_${lang}`}
											render={({ field }) => {
												return (
													<FormItem>
														<FormLabel isRequired>{t('Mazmuni')}</FormLabel>
														<FormControl>
															<MinimalTiptapEditor
																value={field.value}
																onChange={field.onChange}
																className={cn('h-full min-h-56 w-full rounded-xl', {
																	'border-destructive focus-within:border-destructive':
																		form.formState.errors[`content_${lang}`],
																})}
																key={`content_uz-${resetCounter.current}-${blog?.content_uz}`}
																organizationId={userData?.active_org_id || '1'}
																autoFocus={true}
																editorContentClassName="overflow-auto h-full flex grow"
																placeholder={t('Blog mazmuni kiriting')}
																editorClassName="focus:outline-none px-5 py-4 h-full grow"
															/>
														</FormControl>
														<FormMessage />
													</FormItem>
												);
											}}
										/>
									</TabsContent>
								);
							})}
							<FormField
								control={control}
								name="img"
								render={({ field }) => {
									return (
										<FormItem className="my-2 w-full">
											<FormLabel>{t('Rasm')}</FormLabel>
											<FormControl>
												<FileUploader
													accept={{
														'image/*': ['.png', '.jpg', '.jpeg', '.svg', '.webp'],
													}}
													onValueChange={field.onChange}
													isDeletePermissionGranted={false}
													uploadedFileInfo={blog?.img}
													acceptFilesPlaceholder="PNG, JPG"
													file_identifier={field.value as string}
												/>
											</FormControl>
											<FormMessage />
										</FormItem>
									);
								}}
							/>
						</div>
					</Tabs>

					<div className="w-full bg-background">
						<div className="flex w-full justify-center gap-4 p-4 align-middle  ">
							<Button
								type="button"
								onClick={() => navigate('/blog')}
								variant="outline"
								className="w-full shadow-none hover:bg-background"
							>
								{t('Bekor qilish')}
							</Button>
							<Button
								loading={isCreatePending || isUpdatePending || isUploadPending}
								className="w-full"
								type="submit"
							>
								{t('Saqlash')}
							</Button>
						</div>
					</div>
				</form>
			)}
		</Form>
	);
}
