import { cn } from '../../lib/utils';
import type { FC } from 'react';
import { useEffect, useMemo, useState } from 'react';

interface DiagramItem {
	id: string | null;
	questionNumber: number;
	x: number;
	y: number;
	width?: number;
	height?: number;
}

interface Question {
	id: string;
	question_number: number;
	question_config?: {
		correctAnswers?: string[];
	};
}

interface Props {
	group: any;
	questions: Question[];
	answers: Map<string, any>;
	onAnswerChange: (questionId: string, answer: string) => void;
	disabled?: boolean;
	showCorrectAnswer?: boolean;
	fileControllerFindOne?: (fileId: string) => Promise<string>;
}

export const DiagramLabellingQuestion: FC<Props> = ({
	group,
	questions,
	answers,
	onAnswerChange,
	disabled = false,
	showCorrectAnswer = false,
	fileControllerFindOne,
}) => {
	const [freshImageUrl, setFreshImageUrl] = useState<string | null>(null);
	const [isLoadingImage, setIsLoadingImage] = useState(false);

	// Parse diagram data from group.question_text HTML
	const { storedImageUrl, fileId, diagramItems } = useMemo(() => {
		const questionText = group.question_text || '';

		const parser = new DOMParser();
		const doc = parser.parseFromString(questionText, 'text/html');
		const img = doc.querySelector('img[data-diagram-items]');

		if (!img) {
			return { storedImageUrl: null, fileId: null, diagramItems: [] };
		}

		const src = img.getAttribute('src') || '';
		const fileIdAttr = img.getAttribute('data-file-id') || null;
		const itemsJson = img.getAttribute('data-diagram-items') || '[]';

		try {
			const items = JSON.parse(itemsJson) as DiagramItem[];
			return { storedImageUrl: src, fileId: fileIdAttr, diagramItems: items };
		} catch (e) {
			return { storedImageUrl: src, fileId: fileIdAttr, diagramItems: [] };
		}
	}, [group.question_text]);

	// Fetch fresh URL from file ID to handle expired S3 signed URLs
	useEffect(() => {
		if (fileId && storedImageUrl && fileControllerFindOne) {
			setIsLoadingImage(true);
			fileControllerFindOne(fileId)
				.then((url) => {
					if (typeof url === 'string' && url) {
						setFreshImageUrl(url);
					} else {
						setFreshImageUrl(storedImageUrl);
					}
				})
				.catch(() => {
					setFreshImageUrl(storedImageUrl);
				})
				.finally(() => {
					setIsLoadingImage(false);
				});
		} else if (storedImageUrl) {
			setFreshImageUrl(storedImageUrl);
		}
	}, [fileId, storedImageUrl, fileControllerFindOne]);

	const imageUrl = freshImageUrl || storedImageUrl;

	if (isLoadingImage) {
		return (
			<div className="text-gray-500 text-sm flex items-center gap-2">
				<div className="w-4 h-4 border-2 border-gray-300 border-t-blue-500 rounded-full animate-spin" />
				Loading diagram...
			</div>
		);
	}

	if (!imageUrl) {
		return (
			<div className="text-gray-500 text-sm">No diagram image available</div>
		);
	}

	return (
		<div className="inline-block max-w-full px-4">
			<div className="relative w-full">
				{/* Diagram Image */}
				<img
					src={imageUrl}
					alt="Diagram"
					className="block w-full h-auto select-none"
				/>

				{/* Positioned Input Fields overlaid on rectangles */}
				{diagramItems.map((item) => {
					const question = questions.find(
						(q) => q.question_number === item.questionNumber,
					);

					if (!question) return null;

					const answer = answers.get(question.id);
					const answerValue = answer?.answer_data?.answer || answer?.answer || '';

					const correctAnswers = question.question_config?.correctAnswers || [];
					const isCorrect =
						showCorrectAnswer &&
						answerValue &&
						correctAnswers.some(
							(ca) => ca.toLowerCase().trim() === answerValue.toLowerCase().trim(),
						);
					const isWrong =
						showCorrectAnswer &&
						answerValue &&
						!correctAnswers.some(
							(ca) => ca.toLowerCase().trim() === answerValue.toLowerCase().trim(),
						);

					const width = (item.width || 0.15) * 100;
					const height = (item.height || 0.08) * 100;
					const left = item.x * 100 - width / 2;
					const top = item.y * 100 - height / 2;

					return (
						<div
							key={question.id}
							className="absolute"
							style={{
								left: `${left}%`,
								top: `${top}%`,
								width: `${width}%`,
								height: `${height}%`,
							}}
						>
							<input
								id={`question-${item.questionNumber}`}
								placeholder={item.questionNumber.toString()}
								data-qn={item.questionNumber}
								type="text"
								autoComplete="off"
								aria-label={`Answer for question ${item.questionNumber}`}
								className={cn(
									'w-full h-full text-center text-sm font-medium placeholder:text-blue-900 placeholder:font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 border rounded',
									isCorrect
										? 'bg-green-50 text-green-900 border-green-500'
										: isWrong
											? 'bg-red-50 text-red-900 border-red-500'
											: 'bg-white text-black border-gray-300',
									disabled && 'bg-gray-100',
								)}
								value={answerValue}
								onChange={(e) => onAnswerChange(question.id, e.target.value)}
								disabled={disabled}
							/>
							{isCorrect && (
								<span className="absolute left-full ml-1 top-1/2 -translate-y-1/2 text-green-600 font-bold text-lg leading-none">
									✓
								</span>
							)}
							{isWrong && (
								<span className="absolute left-full ml-1 top-1/2 -translate-y-1/2 text-red-600 font-bold text-lg leading-none">
									✗
								</span>
							)}
							{isWrong && correctAnswers.length > 0 && (
								<div className="absolute left-full ml-7 top-1/2 -translate-y-1/2 bg-green-600 text-white text-xs font-semibold px-2 py-1 rounded shadow-md whitespace-nowrap">
									✓ {correctAnswers.join(' / ')}
								</div>
							)}
						</div>
					);
				})}
			</div>
		</div>
	);
};
