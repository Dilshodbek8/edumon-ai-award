import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@esm-front/shared-ui';
import { useTranslation } from 'react-i18next';
import { Mic, CheckCircle, Square, AlertCircle, Loader2 } from 'lucide-react';
import { MiniAudioPlayer as AudioPlayer } from '@esm-front/shared-ui';
import { CardImage } from '../card-image';
import {
	learningPhaseControllerValidateSpeech,
	type FileDto,
} from '@esm-front/shared';

interface Props {
	word: string;
	translation: string;
	/** Alternative target-language translations (synonyms) — also accepted. */
	synonyms?: string[];
	pronunciation?: string;
	wordType?: string;
	imageFileId?: string;
	imageFile?: FileDto;
	audioFileId?: string;
	audioFile?: FileDto;
	cardProgressId: string;
	studentId: string;
	onSubmit: (
		transcribedText: string,
		isCorrect: boolean,
		responseTimeMs: number,
		speechConfidence: number,
	) => void;
	className?: string;
}

const CARD_WIDTH = 340;
const CARD_HEIGHT = 530;

export function SpeakWordGame({
	word,
	translation,
	synonyms = [],
	pronunciation,
	wordType,
	imageFileId,
	imageFile,
	audioFileId,
	audioFile,
	cardProgressId,
	studentId,
	onSubmit,
	className,
}: Props) {
	const { t } = useTranslation();
	const [isRecording, setIsRecording] = useState(false);
	const [isValidating, setIsValidating] = useState(false);
	const [feedback, setFeedback] = useState<{
		message: string;
		isCorrect: boolean;
		// true = the scoring SERVICE failed (not a mispronunciation); render a
		// neutral "try again" state instead of the red "wrong answer" state.
		isError?: boolean;
	} | null>(null);
	const [startTime] = useState(Date.now());

	const mediaRecorderRef = useRef<MediaRecorder | null>(null);
	const audioChunksRef = useRef<Blob[]>([]);
	const streamRef = useRef<MediaStream | null>(null);

	const hasImage = !!(imageFileId || imageFile);

	// Check for MediaRecorder support
	const [browserSupported] = useState(() => {
		if (typeof window === 'undefined') return false;
		return !!navigator.mediaDevices?.getUserMedia && !!window.MediaRecorder;
	});

	// Cleanup on unmount
	useEffect(() => {
		return () => {
			if (streamRef.current) {
				streamRef.current.getTracks().forEach((track) => {
					track.stop();
				});
			}
		};
	}, []);

	// Reset state when word changes
	useEffect(() => {
		setFeedback(null);
		audioChunksRef.current = [];
	}, [word]);

	const validateSpeech = useCallback(
		async (audioBlob: Blob, mimeType: string) => {
			setIsValidating(true);

			try {
				// Convert blob to base64
				const base64Audio = await blobToBase64(audioBlob);

				// Send to backend for validation using orval generated API
				const result = await learningPhaseControllerValidateSpeech({
					student_id: studentId,
					card_progress_id: cardProgressId,
					expected_word: word,
					audio_base64: base64Audio,
					audio_mime_type: mimeType,
				});

				const timeTaken = Date.now() - startTime;

				setFeedback({
					message:
						result.feedback ||
						(result.is_correct
							? t('Ajoyib talaffuz!')
							: t("Qaytadan urinib ko'ring")),
					isCorrect: result.is_correct,
				});

				if (result.is_correct) {
					// Auto-advance after success
					setTimeout(() => {
						onSubmit(
							result.transcribed_text || word,
							true,
							timeTaken,
							result.confidence,
						);
					}, 1500);
				}
			} catch (error) {
				console.error('Speech validation error:', error);
				// Surface the backend's translated message (e.g. "Pronunciation
				// check is temporarily unavailable") and flag it as a SERVICE error
				// so the UI shows a neutral retry, not a red "you got it wrong".
				const backendMessage = (
					error as { response?: { data?: { message?: string } } }
				)?.response?.data?.message;
				setFeedback({
					message: backendMessage || t("Xatolik yuz berdi. Qaytadan urinib ko'ring"),
					isCorrect: false,
					isError: true,
				});
			} finally {
				setIsValidating(false);
			}
		},
		[studentId, cardProgressId, word, startTime, t, onSubmit],
	);

	const startRecording = useCallback(async () => {
		if (isRecording || isValidating) return;

		try {
			const stream = await navigator.mediaDevices.getUserMedia({
				audio: {
					echoCancellation: true,
					noiseSuppression: true,
					sampleRate: 44100,
				},
			});
			streamRef.current = stream;

			// Determine supported MIME type
			const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
				? 'audio/webm;codecs=opus'
				: MediaRecorder.isTypeSupported('audio/webm')
					? 'audio/webm'
					: 'audio/mp4';

			const mediaRecorder = new MediaRecorder(stream, { mimeType });
			mediaRecorderRef.current = mediaRecorder;
			audioChunksRef.current = [];

			mediaRecorder.ondataavailable = (event) => {
				if (event.data.size > 0) {
					audioChunksRef.current.push(event.data);
				}
			};

			mediaRecorder.onstop = async () => {
				// Stop the stream
				stream.getTracks().forEach((track) => {
					track.stop();
				});

				// Create audio blob and validate
				const audioBlob = new Blob(audioChunksRef.current, { type: mimeType });
				await validateSpeech(audioBlob, mimeType);
			};

			mediaRecorder.start();
			setIsRecording(true);
		} catch (error) {
			console.error('Failed to start recording:', error);
			setFeedback({
				message: t('Mikrofonga ruxsat berilmadi'),
				isCorrect: false,
			});
		}
	}, [isRecording, isValidating, t, validateSpeech]);

	const stopRecording = useCallback(() => {
		if (!mediaRecorderRef.current || !isRecording) return;

		mediaRecorderRef.current.stop();
		setIsRecording(false);
	}, [isRecording]);

	const blobToBase64 = (blob: Blob): Promise<string> => {
		return new Promise((resolve, reject) => {
			const reader = new FileReader();
			reader.onloadend = () => {
				const base64 = reader.result as string;
				// Remove data URL prefix (e.g., "data:audio/webm;base64,")
				const base64Data = base64.split(',')[1];
				resolve(base64Data);
			};
			reader.onerror = reject;
			reader.readAsDataURL(blob);
		});
	};

	const handleRetry = () => {
		setFeedback(null);
		audioChunksRef.current = [];
	};

	const handleContinue = () => {
		const timeTaken = Date.now() - startTime;
		onSubmit('', true, timeTaken, 1);
	};

	// Recording button color state
	const micBg = isRecording
		? 'bg-red-500 text-white scale-110'
		: isValidating
			? 'bg-indigo-500 text-white cursor-wait'
			: feedback?.isCorrect
				? 'bg-emerald-500 text-white'
				: feedback && !feedback.isCorrect
					? 'bg-white dark:bg-slate-800 text-red-500 border-2 border-red-200 dark:border-red-800'
					: 'bg-white dark:bg-slate-800 text-slate-400 dark:text-slate-500 border-2 border-slate-200 dark:border-slate-700 hover:text-indigo-600 dark:hover:text-indigo-400 hover:border-indigo-300';

	return (
		<div className={cn('flex flex-col items-center pt-6 px-4', className)}>
			{/* Card */}
			<div
				className="relative bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/60 dark:border-slate-700/60 shadow-[0_4px_24px_rgba(0,0,0,0.06)] overflow-hidden flex flex-col"
				style={{ width: CARD_WIDTH, height: CARD_HEIGHT }}
			>
				{/* Top section - Word display */}
				<div className="flex-1 flex flex-col items-center justify-center px-6 gap-3">
					{/* Image */}
					{hasImage && (
						<div className="w-24 h-24 rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 shadow-sm ring-1 ring-slate-200/60 dark:ring-slate-700/60">
							<CardImage
								imageFileId={imageFileId}
								file={imageFile}
								alt={word}
								className="w-full h-full object-cover"
							/>
						</div>
					)}

					{/* Word */}
					<h2 className="text-3xl sm:text-4xl font-bold text-slate-800 dark:text-slate-100 text-center leading-tight">
						{word}
					</h2>

					{/* Pronunciation */}
					{pronunciation && (
						<p className="text-slate-400 dark:text-slate-500 text-sm italic">
							{pronunciation}
						</p>
					)}

					{/* Word type badge */}
					{wordType && (
						<span className="px-3 py-0.5 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-500 dark:text-indigo-400 rounded-full text-[11px] font-semibold uppercase tracking-wider">
							{wordType}
						</span>
					)}

					{/* Translation */}
					<p className="text-slate-500 dark:text-slate-400 text-base mt-1">
						{translation}
					</p>

					{/* Synonyms — also accepted */}
					{synonyms.length > 0 && (
						<div className="mt-1.5 flex flex-wrap justify-center gap-1">
							{synonyms.map((syn) => (
								<span
									key={syn}
									className="inline-block rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-500 dark:bg-slate-800 dark:text-slate-400"
								>
									{syn}
								</span>
							))}
						</div>
					)}

					{/* Reference audio */}
					{(audioFileId || audioFile) && (
						<div
							className="p-2.5 bg-indigo-50 dark:bg-indigo-900/30 rounded-full hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-colors"
							onClick={(e) => e.stopPropagation()}
						>
							<AudioPlayer
								audioFileId={audioFileId}
								file={audioFile}
								autoPlay={false}
							/>
						</div>
					)}
				</div>

				{/* Bottom section - Mic & feedback */}
				<div className="shrink-0 flex flex-col items-center pb-6 pt-2 gap-3">
					{/* Recording visualizer + mic button */}
					<div className="relative w-20 h-20 flex items-center justify-center">
						<AnimatePresence>
							{isRecording && (
								<motion.div
									initial={{ scale: 0.8, opacity: 0 }}
									animate={{ scale: [1, 1.4, 1], opacity: [0.15, 0.3, 0.15] }}
									transition={{ repeat: Infinity, duration: 1.5 }}
									className="absolute inset-0 bg-red-400 rounded-full"
								/>
							)}
							{isValidating && (
								<motion.div
									initial={{ scale: 0.8, opacity: 0 }}
									animate={{ scale: 1, opacity: 0.12 }}
									className="absolute inset-0 bg-indigo-400 rounded-full"
								/>
							)}
							{feedback?.isCorrect && (
								<motion.div
									initial={{ scale: 0, opacity: 0 }}
									animate={{ scale: 1, opacity: 0.12 }}
									className="absolute inset-0 bg-emerald-400 rounded-full"
								/>
							)}
						</AnimatePresence>

						{browserSupported ? (
							<button
								type="button"
								onMouseDown={startRecording}
								onMouseUp={stopRecording}
								onMouseLeave={stopRecording}
								onTouchStart={startRecording}
								onTouchEnd={stopRecording}
								disabled={isValidating || feedback?.isCorrect}
								className={cn(
									'relative z-10 w-16 h-16 rounded-full flex items-center justify-center transition-all shadow-lg active:scale-90',
									micBg,
								)}
							>
								{isRecording ? (
									<Square size={24} />
								) : isValidating ? (
									<Loader2 size={28} className="animate-spin" />
								) : feedback?.isCorrect ? (
									<CheckCircle size={28} />
								) : feedback && !feedback.isCorrect ? (
									<AlertCircle size={28} />
								) : (
									<Mic size={28} />
								)}
							</button>
						) : (
							<button
								type="button"
								onClick={handleContinue}
								className="relative z-10 w-16 h-16 rounded-full flex items-center justify-center bg-indigo-500 text-white shadow-lg hover:bg-indigo-600 transition-colors"
							>
								{t("O'tish")}
							</button>
						)}
					</div>

					{/* Status text */}
					<div className="h-12 flex flex-col items-center justify-center text-center px-4">
						<AnimatePresence mode="wait">
							{!isRecording && !isValidating && !feedback && browserSupported && (
								<motion.p
									key="idle"
									initial={{ opacity: 0 }}
									animate={{ opacity: 1 }}
									exit={{ opacity: 0 }}
									className="text-[11px] font-medium text-slate-400 dark:text-slate-500 uppercase tracking-widest"
								>
									{t('Bosib turing va gapiring')}
								</motion.p>
							)}
							{!browserSupported && !feedback && (
								<motion.p
									key="unsupported"
									initial={{ opacity: 0 }}
									animate={{ opacity: 1 }}
									exit={{ opacity: 0 }}
									className="text-[11px] font-medium text-amber-500 uppercase tracking-widest"
								>
									{t("Brauzeringiz ovoz yozishni qo'llab-quvvatlamaydi")}
								</motion.p>
							)}
							{isRecording && (
								<motion.p
									key="recording"
									initial={{ opacity: 0 }}
									animate={{ opacity: 1 }}
									exit={{ opacity: 0 }}
									className="text-[11px] font-medium text-red-500 uppercase tracking-widest animate-pulse"
								>
									{t('Yozib olinmoqda...')}
								</motion.p>
							)}
							{isValidating && (
								<motion.p
									key="validating"
									initial={{ opacity: 0 }}
									animate={{ opacity: 1 }}
									exit={{ opacity: 0 }}
									className="text-[11px] font-medium text-indigo-500 uppercase tracking-widest"
								>
									{t('Tekshirilmoqda...')}
								</motion.p>
							)}
							{feedback && (
								<motion.div
									key="feedback"
									initial={{ opacity: 0, y: 5 }}
									animate={{ opacity: 1, y: 0 }}
									exit={{ opacity: 0 }}
									className="flex flex-col items-center gap-1"
								>
									<p
										className={cn(
											'font-bold text-sm',
											feedback.isCorrect
												? 'text-emerald-600 dark:text-emerald-400'
												: feedback.isError
													? 'text-amber-600 dark:text-amber-400'
													: 'text-red-600 dark:text-red-400',
										)}
									>
										{feedback.message}
									</p>
									{feedback.isCorrect ? (
										<p className="text-slate-400 text-[10px] uppercase tracking-widest">
											{t("Keyingi so'zga o'tilmoqda...")}
										</p>
									) : (
										<button
											type="button"
											onClick={handleRetry}
											className="flex items-center gap-1.5 text-indigo-600 dark:text-indigo-400 font-bold text-[10px] uppercase tracking-widest hover:underline"
										>
											<Mic size={10} />
											{t('Qayta urinish')}
										</button>
									)}
								</motion.div>
							)}
						</AnimatePresence>
					</div>
				</div>
			</div>
		</div>
	);
}
