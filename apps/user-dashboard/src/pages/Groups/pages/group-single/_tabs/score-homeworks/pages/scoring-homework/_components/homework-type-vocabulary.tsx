import {
	useStudentHomeworkControllerGetVocabularyHomeworkResults,
	type VocabularyCardDetailDto,
} from '@esm-front/shared';
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
	Badge,
	FullScreenLoader,
	DataTable,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';
import type { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, Circle, Loader2 } from 'lucide-react';

interface Props {
	studentHomeworkId: string;
}

export const VocabularyHomeworkResults: FC<Props> = ({ studentHomeworkId }) => {
	const { t } = useTranslation();

	const { data, isLoading } =
		useStudentHomeworkControllerGetVocabularyHomeworkResults(studentHomeworkId, {
			query: {
				enabled: !!studentHomeworkId,
			},
		});

	const getReviewStateVariant = (state: string) => {
		switch (state) {
			case 'MASTERED':
				return 'default';
			case 'LEARNING':
				return 'secondary';
			case 'NEW':
				return 'outline';
			default:
				return 'outline';
		}
	};

	const getReviewStateLabel = (state: string) => {
		switch (state) {
			case 'MASTERED':
				return t("O'rganilgan");
			case 'LEARNING':
				return t("O'rganilmoqda");
			case 'NEW':
				return t('Yangi');
			default:
				return state;
		}
	};

	const columns: ExtendedColumnDef<VocabularyCardDetailDto, string>[] = [
		{
			accessorKey: 'word',
			cellId: '0',
			width: 150,
			header: t("So'z"),
			cell: ({ row }) => <span className="font-medium">{row.original.word}</span>,
		},
		{
			accessorKey: 'translation',
			cellId: '1',
			width: 150,
			header: t('Tarjima'),
		},
		{
			accessorKey: 'review_state',
			cellId: '2',
			width: 130,
			header: t('Holat'),
			cell: ({ row }) => (
				<Badge variant={getReviewStateVariant(row.original.review_state)}>
					{getReviewStateLabel(row.original.review_state)}
				</Badge>
			),
		},
		{
			accessorKey: 'reviews_count',
			cellId: '3',
			width: 100,
			header: t('Takrorlashlar'),
			cell: ({ row }) => (
				<div className="text-center">{row.original.reviews_count}</div>
			),
		},
		{
			accessorKey: 'success_count',
			cellId: '4',
			width: 100,
			header: t('Muvaffaqiyatli'),
			cell: ({ row }) => (
				<div className="text-center">{row.original.success_count}</div>
			),
		},
		{
			accessorKey: 'time_spent_formatted',
			cellId: '5',
			width: 120,
			header: t('Sarflangan vaqt'),
			cell: ({ row }) => (
				<div className="text-right">{row.original.time_spent_formatted}</div>
			),
		},
		{
			accessorKey: 'is_learned',
			cellId: '6',
			width: 100,
			header: t("O'rganildi"),
			cell: ({ row }) => (
				<div className="flex justify-center">
					{row.original.is_learned ? (
						<CheckCircle2 className="h-5 w-5 text-green-600" />
					) : (
						<Circle className="h-5 w-5 text-gray-400" />
					)}
				</div>
			),
		},
	];

	if (isLoading) {
		return <FullScreenLoader />;
	}

	if (!data) return null;

	const { summary, card_details, difficult_words } = data;

	return (
		<div className="flex flex-col gap-4 w-full">
			{/* Summary Statistics */}
			<Card>
				<CardHeader>
					<CardTitle className="font-medium text-2xl">
						{t('Umumiy natijalar')}
					</CardTitle>
					<CardDescription>
						{t("Talabaning lug'at bo'yicha o'rganish natijalari")}
					</CardDescription>
				</CardHeader>
				<CardContent>
					<div className="grid grid-cols-2 md:grid-cols-4 gap-4">
						<div className="space-y-1">
							<p className="text-sm text-muted-foreground">{t("Jami so'zlar")}</p>
							<p className="text-2xl font-semibold">{summary.total_cards}</p>
						</div>
						<div className="space-y-1">
							<p className="text-sm text-muted-foreground">{t('Tanishtirilgan')}</p>
							<p className="text-2xl font-semibold">{summary.introduced_cards}</p>
						</div>
						<div className="space-y-1">
							<p className="text-sm text-muted-foreground">{t("O'zlashtirilgan")}</p>
							<p className="text-2xl font-semibold">{summary.mastered_cards}</p>
						</div>
						<div className="space-y-1">
							<p className="text-sm text-muted-foreground">{t('Bajarilish foizi')}</p>
							<p className="text-2xl font-semibold">
								{summary.completion_percentage}%
							</p>
						</div>
						<div className="space-y-1">
							<p className="text-sm text-muted-foreground">{t('Jami vaqt')}</p>
							<p className="text-2xl font-semibold">
								{summary.total_learning_time_formatted}
							</p>
						</div>
						<div className="space-y-1">
							<p className="text-sm text-muted-foreground">
								{t("O'rtacha vaqt/so'z")}
							</p>
							<p className="text-2xl font-semibold">
								{summary.average_time_per_card_formatted}
							</p>
						</div>
						<div className="space-y-1">
							<p className="text-sm text-muted-foreground">
								{t('Jami takrorlashlar')}
							</p>
							<p className="text-2xl font-semibold">{summary.total_reviews}</p>
						</div>
						<div className="space-y-1">
							<p className="text-sm text-muted-foreground">{t('Holati')}</p>
							<div className="flex items-center gap-2">
								{summary.is_completed ? (
									<Badge variant="default" className="flex items-center gap-1">
										<CheckCircle2 className="h-4 w-4" />
										{t('Tugallangan')}
									</Badge>
								) : (
									<Badge variant="secondary" className="flex items-center gap-1">
										<Loader2 className="h-4 w-4" />
										{t('Jarayonda')}
									</Badge>
								)}
							</div>
						</div>
					</div>
				</CardContent>
			</Card>

			{/* Difficult Words */}
			{difficult_words.length > 0 && (
				<Card>
					<CardHeader>
						<CardTitle className="font-medium text-xl">
							{t("Qiyin so'zlar")}
						</CardTitle>
						<CardDescription>
							{t("3 martadan ortiq takrorlangan so'zlar")}
						</CardDescription>
					</CardHeader>
					<CardContent>
						<div className="flex flex-wrap gap-2">
							{difficult_words.map((word, index) => (
								<Badge key={index} variant="destructive">
									{word}
								</Badge>
							))}
						</div>
					</CardContent>
				</Card>
			)}

			{/* Detailed Card Progress Table */}
			<Card>
				<CardHeader>
					<CardTitle className="font-medium text-xl">
						{t("Batafsil ma'lumot")}
					</CardTitle>
					<CardDescription>
						{t("Har bir so'z bo'yicha o'rganish natijalari")}
					</CardDescription>
				</CardHeader>
				<CardContent>
					<DataTable columns={columns} data={card_details} />
				</CardContent>
			</Card>
		</div>
	);
};
