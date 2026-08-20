import {
	type CreateDocContentDto,
	handleApiError,
	useDocumentationControllerCreateContent,
	useDocumentationControllerFindOneContent,
	useDocumentationControllerUpdateContent,
} from '@esm-front/shared';
import {
	Button,
	DynamicBreadcrumbs,
	Form,
	FullScreenLoader,
} from '@esm-front/shared-ui';
import type { DocsContent } from '@esm-front/shared/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { parseAsString, useQueryState } from 'nuqs';
import { toast } from 'react-toastify';
import DocumentationContentMenuSection from './content-doc-menu';
import DocumentationLocalizationContent from './documentation-localization-content';
import { type DocsContentSchema, createDocsContentSchema } from './schema';

export default function DocsContentForm() {
	const { t } = useTranslation();

	const [documentId] = useQueryState('documentId', parseAsString);
	const navigate = useNavigate();

	const resetCounter = useRef(0);

	const { mutate: createContent, isPending: isCreatingContent } =
		useDocumentationControllerCreateContent({
			mutation: {
				onSuccess: () => {
					navigate('/documentation?current=docs-content');
					toast.success(t('Documentation content created successfully'));
				},
				onError: (err) => {
					handleApiError(err);
				},
			},
		});

	const { mutate: updateContent, isPending: isUpdatingContent } =
		useDocumentationControllerUpdateContent({
			mutation: {
				onSuccess: () => {
					navigate('/documentation?current=docs-content');
					toast.success(t('Documentation content updated successfully'));
				},
				onError: (err) => {
					handleApiError(err);
				},
			},
		});

	const { data: defaultValues, isLoading } =
		useDocumentationControllerFindOneContent<DocsContent>(documentId!, {
			query: {
				queryKey: ['documentation-content', { documentId: documentId }],
				staleTime: 5 * 60 * 1000,
				enabled: !!documentId,
			},
		});

	const form = useForm<DocsContentSchema>({
		resolver: zodResolver(createDocsContentSchema(t)),
		defaultValues: {
			menu_id: defaultValues?.menu_id || '',
			title_uz: defaultValues?.title_uz || '',
			title_ru: defaultValues?.title_ru || '',
			title_en: defaultValues?.title_en || '',
			content_uz: defaultValues?.content_uz || '',
			content_ru: defaultValues?.content_ru || '',
			content_en: defaultValues?.content_en || '',
			topics: defaultValues?.topics,
		},
	});

	const handleSubmit = (data: DocsContentSchema) => {
		const submitData: CreateDocContentDto = {
			...data,
			topics: data?.topics?.map((topic, index) => {
				return {
					anchor_id: topic.anchor_id as string,
					heading_en: topic.heading_en as string,
					heading_ru: topic.heading_ru as string,
					heading_uz: topic.heading_uz as string,
					order: index,
				};
			}),
		};

		if (documentId) {
			updateContent({
				id: documentId,
				data: submitData,
			});
		} else {
			createContent({ data: submitData });
		}
	};

	useEffect(() => {
		if (defaultValues) {
			form.reset({
				menu_id: defaultValues.menu_id,
				title_uz: defaultValues.title_uz,
				title_ru: defaultValues.title_ru,
				title_en: defaultValues.title_en,
				content_uz: defaultValues.content_uz,
				content_ru: defaultValues.content_ru,
				content_en: defaultValues.content_en,
				topics: defaultValues.topics,
			});

			resetCounter.current += 1;
		}
	}, [defaultValues]);

	const isPending = isCreatingContent || isUpdatingContent;

	if (isLoading) {
		return <FullScreenLoader />;
	}

	return (
		<div className="min-h-screen bg-background">
			<div className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
				<div className="space-y-4 p-4">
					<DynamicBreadcrumbs
						items={[
							{ title: t('Documentation'), link: '/documentation' },
							{
								title: documentId ? t('Edit Content') : t('New Content'),
								link: window.location.href,
							},
						]}
					/>
					<div className="space-y-2">
						<h1 className="text-balance text-lg font-bold tracking-tight md:text-xl">
							{documentId
								? t('Edit Documentation Content')
								: t('Create Documentation Content')}
						</h1>
						<p className="text-pretty text-sm text-muted-foreground md:text-base">
							{t(
								'Create and manage multilingual documentation content with topics and anchors.',
							)}
						</p>
					</div>
				</div>
			</div>

			<div className="space-y-6 lg:p-4 px-0 pt-2">
				<Form {...form}>
					<form
						onSubmit={form.handleSubmit(handleSubmit)}
						className="space-y-6 lg:space-y-8"
					>
						<DocumentationContentMenuSection />

						<DocumentationLocalizationContent
							defaultValues={defaultValues as DocsContent}
							resetCounter={resetCounter}
						/>

						<div className="sticky bottom-0 z-10 border-t bg-background/95 p-4 backdrop-blur supports-[backdrop-filter]:bg-background/60 md:relative md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none">
							<div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
								<Button
									type="button"
									variant="outline"
									onClick={() => navigate('/documentation')}
									className="w-full bg-transparent sm:w-auto"
								>
									{t('Cancel')}
								</Button>
								<Button type="submit" loading={isPending} className="w-full sm:w-auto">
									{t('Save Documentation')}
								</Button>
							</div>
						</div>
					</form>
				</Form>
			</div>
		</div>
	);
}
