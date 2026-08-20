import { CreateTestDtoTestType } from '@esm-front/shared';
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from '@esm-front/shared-ui';
import { BookOpen, FileText } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface TestTypeSelectorProps {
	onSelect: (testType: CreateTestDtoTestType) => void;
}

export function TestTypeSelector({ onSelect }: TestTypeSelectorProps) {
	const { t } = useTranslation();

	const testTypes = [
		{
			type: CreateTestDtoTestType.GENERAL,
			title: t('Umumiy Test'),
			description: t('Har qanday fan uchun moslashtirilgan savollar'),
			icon: FileText,
			bgColor: 'bg-blue-50 hover:bg-blue-100',
			borderColor: 'border-blue-200 hover:border-blue-300',
			iconColor: 'text-blue-600',
		},
		{
			type: CreateTestDtoTestType.IELTS_ACADEMIC,
			title: t('IELTS Academic'),
			description: t('IELTS Academic Reading, Writing, Listening, Speaking testlari'),
			icon: BookOpen,
			bgColor: 'bg-purple-50 hover:bg-purple-100',
			borderColor: 'border-purple-200 hover:border-purple-300',
			iconColor: 'text-purple-600',
		},
	];

	return (
		<div className="container mx-auto w-full max-w-4xl py-8">
			<div className="mb-8 text-center">
				<h1 className="mb-2 font-bold text-3xl">{t('Test turini tanlang')}</h1>
				<p className="text-muted-foreground">
					{t("Yaratmoqchi bo'lgan test turini tanlang")}
				</p>
			</div>

			<div className="grid gap-6 md:grid-cols-2">
				{testTypes.map(
					({
						type,
						title,
						description,
						icon: Icon,
						bgColor,
						borderColor,
						iconColor,
					}) => (
						<Card
							key={type}
							className={`cursor-pointer transition-all duration-200 ${borderColor} ${bgColor} hover:shadow-md`}
							onClick={() => onSelect(type)}
						>
							<CardHeader className="pb-4">
								<div className="mb-3 flex items-center justify-center">
									<div className={`rounded-full p-4 ${bgColor}`}>
										<Icon className={`h-8 w-8 ${iconColor}`} />
									</div>
								</div>
								<CardTitle className="text-center text-xl">{title}</CardTitle>
							</CardHeader>
							<CardContent>
								<CardDescription className="text-center">{description}</CardDescription>
							</CardContent>
						</Card>
					),
				)}
			</div>
		</div>
	);
}
