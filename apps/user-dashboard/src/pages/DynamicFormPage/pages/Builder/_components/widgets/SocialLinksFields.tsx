import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, type ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import type {
	ElementsType,
	FormElement,
	FormElementInstance,
} from '../FormElements';

import {
	FacebookIcon,
	Heart,
	InstagramIcon,
	Linkedin,
	TwitterIcon,
	Youtube,
} from 'lucide-react';

import {
	Button,
	FloatingDock,
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	Input,
} from '@esm-front/shared-ui';
import { t } from 'i18next';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import useDesigner from '../../_hooks/useDesigner';

const type: ElementsType = 'SocialLinksField';

const extraAttributes = {
	linkedin_link: 'https://linkedin.com',
	facebook_link: 'https://facebook.com',
	instagram_link: 'https://instagram.com',
	twitter_link: 'https://x.com',
};

const propertiesSchema = z.object({
	linkedin_link: z
		.string({
			required_error: t('Google havolasini kiriting'),
		})
		.default('https://linkedin.com')
		.optional(),
	facebook_link: z
		.string({
			required_error: t('Facebook havolasini kiriting'),
		})
		.default('https://facebook.com')
		.optional(),
	instagram_link: z
		.string({
			required_error: t('Instagram havolasini kiriting'),
		})
		.default('https://instagram.com')
		.optional(),
	twitter_link: z
		.string({
			required_error: t('Twitter havolasini kiriting'),
		})
		.default('https://x.com')
		.optional(),
});

export const SocialLinksFormElement: FormElement = {
	type,
	construct: (id: string) => ({
		id,
		type,
		extraAttributes,
	}),
	designerBtnElement: {
		icon: Heart,
		label: t('Ijtimoiy tarmoqlar havolasi'),
	},
	designerComponent: DesignerComponent,
	formComponent: FormComponent,
	propertiesComponent: PropertiesComponent,

	validate: () => true,
};

type CustomInstance = FormElementInstance & {
	extraAttributes: typeof extraAttributes;
};

function DesignerComponent() {
	const { t } = useTranslation();
	return (
		<div className="flex w-full justify-between gap-2">
			<h2 className="text-base">{t('Ijtimoiy tarmoqlar havolasi')}</h2>
			<div className="flex gap-4">
				<TwitterIcon className="h-5 w-5" color="#1DA1F2" />
				<Youtube className="h-5 w-5" color="#FF0000" />
				<FacebookIcon className="h-5 w-5" color="#1877F2" />
				<Linkedin className="h-5 w-5" color="#0077B5" />
			</div>
		</div>
	);
}

function FormComponent({
	elementInstance,
}: {
	elementInstance: FormElementInstance;
}) {
	const element = elementInstance as CustomInstance;

	const { facebook_link, instagram_link, linkedin_link, twitter_link } =
		element.extraAttributes;

	const links: {
		title: string;
		icon: ReactNode;
		href: string;
	}[] = [
		{
			icon: <FacebookIcon />,
			title: 'Facebook',
			href: facebook_link,
		},
		{
			icon: <InstagramIcon />,
			title: 'Instagram',
			href: instagram_link,
		},
		{
			icon: <TwitterIcon />,
			title: 'Twitter',
			href: twitter_link,
		},
		{
			icon: <Linkedin />,
			title: 'Linkedin',
			href: linkedin_link,
		},
	];

	return <FloatingDock items={links} />;
}

type propertiesFormSchemaType = z.infer<typeof propertiesSchema>;

// Properties Component
function PropertiesComponent({
	elementInstance,
}: {
	elementInstance: FormElementInstance;
}) {
	const element = elementInstance as CustomInstance;
	const { t } = useTranslation();
	const { updateElement, setSelectedElement } = useDesigner();

	const form = useForm<propertiesFormSchemaType>({
		resolver: zodResolver(propertiesSchema),
		mode: 'onSubmit',
	});

	useEffect(() => {
		form.reset(element.extraAttributes);
	}, [element, form]);

	function applyChanges(values: propertiesFormSchemaType) {
		toast.success(t('Muvaffaqiyatli saqlandi'));
		setSelectedElement(null);
		const { facebook_link, instagram_link, linkedin_link, twitter_link } = values;
		updateElement(element.id, {
			...element,
			extraAttributes: {
				facebook_link,
				instagram_link,
				linkedin_link,
				twitter_link,
			},
		});
	}

	return (
		<Form {...form}>
			<form
				onSubmit={(e) => {
					e.preventDefault();
					form.handleSubmit(applyChanges)();
				}}
				className="space-y-3"
			>
				<FormField
					control={form.control}
					name="facebook_link"
					render={({ field }) => (
						<FormItem>
							<FormLabel>Facebook</FormLabel>
							<FormControl className="pt-2">
								<Input {...field} placeholder={t('Facebook havolasini kiriting')} />
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>
				<FormField
					control={form.control}
					name="instagram_link"
					render={({ field }) => (
						<FormItem>
							<FormLabel>Instagram</FormLabel>
							<FormControl className="pt-2">
								<Input {...field} placeholder={t('Instagram havolasini kiriting')} />
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>
				<FormField
					control={form.control}
					name="twitter_link"
					render={({ field }) => (
						<FormItem>
							<FormLabel>Twitter</FormLabel>
							<FormControl className="pt-2">
								<Input {...field} placeholder={t('Twitter havolasini kiriting')} />
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>
				<FormField
					control={form.control}
					name="linkedin_link"
					render={({ field }) => (
						<FormItem>
							<FormLabel>Linkedin</FormLabel>
							<FormControl className="pt-2">
								<Input {...field} placeholder={t('Linkedin havolasini kiriting')} />
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>

				<Button size="md" type="submit">
					{t('Saqlash')}
				</Button>
				<Button size="md" type="reset" variant="outline" className="mx-2">
					{t('Bekor qilish')}
				</Button>
			</form>
		</Form>
	);
}
