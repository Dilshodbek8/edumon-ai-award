import { Loader2, Pause, Volume2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { FileDto } from '@esm-front/shared';
import { useFileUrl } from '@esm-front/shared/hooks';

interface AudioPlayerProps {
	audioFileId?: string;
	file?: FileDto;
	autoPlay?: boolean;
	className?: string;
}

export function AudioPlayer({
	audioFileId,
	file,
	autoPlay = false,
	className,
}: AudioPlayerProps) {
	const [isPlaying, setIsPlaying] = useState(false);
	const audioRef = useRef<HTMLAudioElement>(null);

	const { url, isLoading, error } = useFileUrl({
		fileId: audioFileId,
		file,
	});

	const fileId = audioFileId || file?.id;

	useEffect(() => {
		if (autoPlay && url && audioRef.current) {
			audioRef.current.play().catch(() => {
				// Autoplay blocked by browser policy — user must interact first
			});
		}
	}, [autoPlay, url]);

	const togglePlayPause = (e: React.MouseEvent) => {
		e.stopPropagation();
		if (!audioRef.current) return;

		if (isPlaying) {
			audioRef.current.pause();
		} else {
			audioRef.current.play();
		}
	};

	const handlePlay = () => setIsPlaying(true);
	const handlePause = () => setIsPlaying(false);
	const handleEnded = () => setIsPlaying(false);

	if (!fileId) return null;
	if (error) return null;

	return (
		<div className={className}>
			{url && (
				<audio
					ref={audioRef}
					src={url}
					onPlay={handlePlay}
					onPause={handlePause}
					onEnded={handleEnded}
					preload="none"
				>
					<track kind="captions" />
				</audio>
			)}
			<button
				type="button"
				onClick={togglePlayPause}
				disabled={isLoading || !url}
				aria-label={isPlaying ? 'Pause' : 'Play'}
				className="inline-flex items-center justify-center p-1 rounded-full text-current disabled:opacity-50"
			>
				{isLoading ? (
					<Loader2 className="h-4 w-4 animate-spin" />
				) : isPlaying ? (
					<Pause className="h-4 w-4" />
				) : (
					<Volume2 className="h-4 w-4" />
				)}
			</button>
		</div>
	);
}
