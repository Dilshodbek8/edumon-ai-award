import { Pause, Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { cn } from '../../lib';

interface CompactAudioPlayerProps {
	url: string;
	className?: string;
}

export function CompactAudioPlayer({ url, className }: CompactAudioPlayerProps) {
	const [isPlaying, setIsPlaying] = useState(false);
	const [progress, setProgress] = useState(0);
	const [duration, setDuration] = useState(0);
	const [currentTime, setCurrentTime] = useState(0);
	const audioRef = useRef<HTMLAudioElement | null>(null);

	const togglePlay = () => {
		if (audioRef.current) {
			if (isPlaying) {
				audioRef.current.pause();
			} else {
				audioRef.current.play();
			}
			setIsPlaying(!isPlaying);
		}
	};

	const onTimeUpdate = () => {
		if (audioRef.current) {
			const current = audioRef.current.currentTime;
			const dur = audioRef.current.duration;
			setCurrentTime(current);
			setProgress((current / dur) * 100);
		}
	};

	const onLoadedMetadata = () => {
		if (audioRef.current) {
			setDuration(audioRef.current.duration);
		}
	};

	const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
		const seekTo = (parseFloat(e.target.value) / 100) * duration;
		if (audioRef.current) {
			audioRef.current.currentTime = seekTo;
			setProgress(parseFloat(e.target.value));
		}
	};

	const formatTime = (time: number) => {
		if (isNaN(time) || !isFinite(time)) return '0:00';
		const minutes = Math.floor(time / 60);
		const seconds = Math.floor(time % 60);
		return `${minutes}:${seconds.toString().padStart(2, '0')}`;
	};

	// Cleanup on unmount
	useEffect(() => {
		return () => {
			if (audioRef.current) {
				audioRef.current.pause();
			}
		};
	}, []);

	return (
		<div
			className={cn(
				'flex items-center gap-3 rounded-xl bg-slate-50 p-3 border border-slate-200',
				className,
			)}
		>
			<audio
				ref={audioRef}
				src={url}
				onTimeUpdate={onTimeUpdate}
				onLoadedMetadata={onLoadedMetadata}
				onEnded={() => setIsPlaying(false)}
				preload="metadata"
			>
				<track kind="captions" />
			</audio>

			{/* Play/Pause Button */}
			<button
				type="button"
				onClick={togglePlay}
				className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm transition-all hover:bg-primary/90 hover:scale-105 active:scale-95"
			>
				{isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
			</button>

			{/* Progress Section */}
			<div className="flex flex-1 flex-col gap-1">
				{/* Time Display */}
				<div className="flex justify-between text-[10px] font-medium text-muted-foreground">
					<span>{formatTime(currentTime)}</span>
					<span>{formatTime(duration)}</span>
				</div>

				{/* Progress Bar */}
				<input
					type="range"
					min="0"
					max="100"
					value={progress || 0}
					onChange={handleSeek}
					className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-slate-200 accent-primary [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary"
				/>
			</div>
		</div>
	);
}
