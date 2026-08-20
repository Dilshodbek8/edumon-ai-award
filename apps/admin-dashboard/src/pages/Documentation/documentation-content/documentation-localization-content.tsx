import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
	cn,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	Input,
	MinimalTiptapEditor,
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
} from '@esm-front/shared-ui';
import type { DocsContent } from '@esm-front/shared/types';
import { AlertCircle } from 'lucide-react';
import { type MutableRefObject, useState } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import useUserStore from '../../../store/useUserDataStore';
import type { DocsContentSchema } from './schema';

interface Props {
	defaultValues: DocsContent;
	resetCounter: MutableRefObject<number>;
}

export default function DocumentationLocalizationContent({
	defaultValues,
	resetCounter,
}: Props) {
	const { t } = useTranslation();
	const form = useFormContext<DocsContentSchema>();

	const [activeLanguage, setActiveLanguage] = useState<'uz' | 'ru' | 'en'>('uz');

	const { userData } = useUserStore();

	const hasLanguageErrors = (lang: 'uz' | 'ru' | 'en') => {
		const errors = form.formState.errors;
		return !!(errors[`title_${lang}`] || errors[`content_${lang}`]);
	};
	return (
		<Card>
			<CardHeader>
				<CardTitle className="flex items-center gap-2">{t('Content')}</CardTitle>
				<CardDescription>
					{t(
						'Provide titles and rich text content in all supported languages. Complete translations ensure accessibility for all users.',
					)}
				</CardDescription>
			</CardHeader>
			<CardContent>
				<Tabs
					value={activeLanguage}
					onValueChange={(value) => setActiveLanguage(value as 'uz' | 'ru' | 'en')}
					className="w-full"
				>
					<TabsList className="grid w-full grid-cols-3 gap-1 bg-muted/50 p-1">
						<TabsTrigger
							value="uz"
							className={cn(
								'relative gap-2 data-[state=active]:bg-background data-[state=active]:shadow-sm',
								hasLanguageErrors('uz') &&
									'text-destructive data-[state=active]:text-destructive',
							)}
						>
							<span>Uzbek</span>
							{hasLanguageErrors('uz') && (
								<AlertCircle className="h-3.5 w-3.5 shrink-0" />
							)}
						</TabsTrigger>
						<TabsTrigger
							value="ru"
							className={cn(
								'relative gap-2 data-[state=active]:bg-background data-[state=active]:shadow-sm',
								hasLanguageErrors('ru') &&
									'text-destructive data-[state=active]:text-destructive',
							)}
						>
							<span>Russian</span>
							{hasLanguageErrors('ru') && (
								<AlertCircle className="h-3.5 w-3.5 shrink-0" />
							)}
						</TabsTrigger>
						<TabsTrigger
							value="en"
							className={cn(
								'relative gap-2 data-[state=active]:bg-background data-[state=active]:shadow-sm',
								hasLanguageErrors('en') &&
									'text-destructive data-[state=active]:text-destructive',
							)}
						>
							<span>English</span>
							{hasLanguageErrors('en') && (
								<AlertCircle className="h-3.5 w-3.5 shrink-0" />
							)}
						</TabsTrigger>
					</TabsList>

					<TabsContent value="uz" className="space-y-4 pt-4">
						<FormField
							control={form.control}
							name="title_uz"
							render={({ field }) => (
								<FormItem>
									<FormLabel isRequired>{t('Title (Uzbek)')}</FormLabel>
									<FormControl>
										<Input autoFocus {...field} placeholder={t('Enter title in Uzbek')} />
									</FormControl>
									<p className="text-xs text-muted-foreground">
										{t('This title will appear in navigation and page headers')}
									</p>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={form.control}
							name="content_uz"
							render={({ field }) => (
								<FormItem>
									<FormLabel isRequired>{t('Content (Uzbek)')}</FormLabel>
									<FormControl>
										<MinimalTiptapEditor
											key={`editor-uz-${resetCounter.current}-${defaultValues?.content_uz}`}
											value={field.value}
											onChange={field.onChange}
											placeholder={t('Enter content in Uzbek')}
											className={cn('h-full min-h-56 w-full rounded-xl', {
												'border-destructive focus-within:border-destructive':
													form.formState.errors.content_uz,
											})}
											organizationId={(userData?.active_org_id as string) || '1'}
											editorContentClassName="overflow-auto h-full flex grow"
										/>
									</FormControl>
									<p className="text-xs text-muted-foreground">
										{t('Use the rich text editor to format your documentation content')}
									</p>
									<FormMessage />
								</FormItem>
							)}
						/>
					</TabsContent>

					<TabsContent value="ru" className="space-y-4 pt-4">
						<FormField
							control={form.control}
							name="title_ru"
							render={({ field }) => (
								<FormItem>
									<FormLabel isRequired>{t('Title (Russian)')}</FormLabel>
									<FormControl>
										<Input {...field} placeholder={t('Enter title in Russian')} />
									</FormControl>
									<p className="text-xs text-muted-foreground">
										{t('This title will appear in navigation and page headers')}
									</p>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={form.control}
							name="content_ru"
							render={({ field }) => (
								<FormItem>
									<FormLabel isRequired>{t('Content (Russian)')}</FormLabel>
									<FormControl>
										<MinimalTiptapEditor
											value={field.value}
											onChange={field.onChange}
											placeholder={t('Enter content in Russian')}
											className={cn('h-full min-h-56 w-full rounded-xl', {
												'border-destructive focus-within:border-destructive':
													form.formState.errors.content_ru,
											})}
											organizationId={(userData?.active_org_id as string) || '1'}
											editorContentClassName="overflow-auto h-full flex grow"
										/>
									</FormControl>
									<p className="text-xs text-muted-foreground">
										{t('Use the rich text editor to format your documentation content')}
									</p>
									<FormMessage />
								</FormItem>
							)}
						/>
					</TabsContent>

					<TabsContent value="en" className="space-y-4 pt-4">
						<FormField
							control={form.control}
							name="title_en"
							render={({ field }) => (
								<FormItem>
									<FormLabel isRequired>{t('Title (English)')}</FormLabel>
									<FormControl>
										<Input {...field} placeholder={t('Enter title in English')} />
									</FormControl>
									<p className="text-xs text-muted-foreground">
										{t('This title will appear in navigation and page headers')}
									</p>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={form.control}
							name="content_en"
							render={({ field }) => (
								<FormItem>
									<FormLabel isRequired>{t('Content (English)')}</FormLabel>
									<FormControl>
										<MinimalTiptapEditor
											value={field.value}
											onChange={field.onChange}
											placeholder={t('Enter content in English')}
											className={cn('h-full min-h-56 w-full rounded-xl', {
												'border-destructive focus-within:border-destructive':
													form.formState.errors.content_en,
											})}
											organizationId={(userData?.active_org_id as string) || '1'}
											editorContentClassName="overflow-auto h-full flex grow"
										/>
									</FormControl>
									<p className="text-xs text-muted-foreground">
										{t('Use the rich text editor to format your documentation content')}
									</p>
									<FormMessage />
								</FormItem>
							)}
						/>
					</TabsContent>
				</Tabs>
			</CardContent>
		</Card>
	);
}
