import { fileControllerFindOne } from '@esm-front/shared';
import { useEffect, useRef, useState } from 'react';
import { Button } from '../button';
import { Slider } from '../slider';
import {
	Loader2,
	Pause,
	Play,
	SkipBack,
	SkipForward,
	Volume2,
	VolumeX,
} from 'lucide-react';

export interface AudioPlayerProps {
	/** File ID to load audio from backend */
	audioFileId?: string;
	/** Direct audio URL (takes precedence over audioFileId) */
	audioUrl?: string;
	/** Additional CSS classes */
	className?: string;
	/** Whether to show skip forward/backward buttons */
	showSkipButtons?: boolean;
	/** Whether to show volume controls */
	showVolumeControls?: boolean;
	/** Skip duration in seconds (default: 10) */
	skipDuration?: number;
}

export function AudioPlayer({
	audioFileId,
	audioUrl: directAudioUrl,
	className,
	showSkipButtons = true,
	showVolumeControls = true,
	skipDuration = 10,
}: AudioPlayerProps) {
	const [isPlaying, setIsPlaying] = useState(false);
	const [isLoading, setIsLoading] = useState(false);
	const [audioUrl, setAudioUrl] = useState<string | null>(
		directAudioUrl || null,
	);
	const [error, setError] = useState(false);
	const [currentTime, setCurrentTime] = useState(0);
	const [duration, setDuration] = useState(0);
	const [volume, setVolume] = useState(1);
	const [isMuted, setIsMuted] = useState(false);
	const audioRef = useRef<HTMLAudioElement>(null);

	// Load audio from file ID if provided
	useEffect(() => {
		if (directAudioUrl) {
			setAudioUrl(directAudioUrl);
			setIsLoading(false);
			setError(false);
			return;
		}

		if (!audioFileId) return;

		setIsLoading(true);
		setError(false);

		fileControllerFindOne(audioFileId, { redirect: 'false' })
			.then((url) => {
				if (typeof url === 'string' && url) {
					setAudioUrl(url);
					setIsLoading(false);
				}
			})
			.catch((err) => {
				console.error('Failed to load audio:', err);
				setError(true);
				setIsLoading(false);
			});
	}, [audioFileId, directAudioUrl]);

	// Set up audio event listeners
	useEffect(() => {
		const audio = audioRef.current;
		if (!audio) return;

		const updateTime = () => setCurrentTime(audio.currentTime);
		const updateDuration = () => setDuration(audio.duration);

		audio.addEventListener('timeupdate', updateTime);
		audio.addEventListener('loadedmetadata', updateDuration);
		audio.addEventListener('durationchange', updateDuration);

		return () => {
			audio.removeEventListener('timeupdate', updateTime);
			audio.removeEventListener('loadedmetadata', updateDuration);
			audio.removeEventListener('durationchange', updateDuration);
		};
	}, [audioUrl]);

	const togglePlayPause = () => {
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

	const skipBackward = () => {
		if (!audioRef.current) return;
		audioRef.current.currentTime = Math.max(
			0,
			audioRef.current.currentTime - skipDuration,
		);
	};

	const skipForward = () => {
		if (!audioRef.current) return;
		audioRef.current.currentTime = Math.min(
			duration,
			audioRef.current.currentTime + skipDuration,
		);
	};

	const handleProgressChange = (value: number[]) => {
		if (!audioRef.current) return;
		const newTime = value[0];
		audioRef.current.currentTime = newTime;
		setCurrentTime(newTime);
	};

	const handleVolumeChange = (value: number[]) => {
		if (!audioRef.current) return;
		const newVolume = value[0];
		audioRef.current.volume = newVolume;
		setVolume(newVolume);
		if (newVolume > 0 && isMuted) {
			setIsMuted(false);
		}
	};

	const toggleMute = () => {
		if (!audioRef.current) return;
		if (isMuted) {
			audioRef.current.volume = volume;
			setIsMuted(false);
		} else {
			audioRef.current.volume = 0;
			setIsMuted(true);
		}
	};

	const formatTime = (seconds: number) => {
		if (!isFinite(seconds)) return '0:00';
		const mins = Math.floor(seconds / 60);
		const secs = Math.floor(seconds % 60);
		return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
	};

	if (!audioFileId && !directAudioUrl) return null;
	if (error) return null;
	if (isLoading) {
		return (
			<div className={className}>
				<div className="flex items-center justify-center py-4">
					<Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
				</div>
			</div>
		);
	}

	return (
		<div className={className}>
			{audioUrl && (
				<audio
					ref={audioRef}
					src={audioUrl}
					onPlay={handlePlay}
					onPause={handlePause}
					onEnded={handleEnded}
					preload="auto"
				>
					<track kind="captions" />
				</audio>
			)}
			<div className="bg-white border border-gray-300 rounded-lg shadow-sm px-3 py-2.5 overflow-hidden">
				<div className="flex items-center gap-1.5" style={{ flexWrap: 'nowrap' }}>
					<Button
						variant="ghost"
						size="sm"
						onClick={togglePlayPause}
						disabled={!audioUrl}
						className="h-8 w-8 p-0 rounded-full hover:bg-gray-100"
						style={{ flexShrink: 0 }}
					>
						{isPlaying ? (
							<Pause className="h-3.5 w-3.5" />
						) : (
							<Play className="h-3.5 w-3.5" />
						)}
					</Button>

					{showSkipButtons && (
						<>
							<Button
								variant="ghost"
								size="sm"
								onClick={skipBackward}
								disabled={!audioUrl}
								className="h-7 w-7 p-0 rounded-full hover:bg-gray-100"
								style={{ flexShrink: 0 }}
							>
								<SkipBack className="h-3 w-3" />
							</Button>

							<Button
								variant="ghost"
								size="sm"
								onClick={skipForward}
								disabled={!audioUrl}
								className="h-7 w-7 p-0 rounded-full hover:bg-gray-100"
								style={{ flexShrink: 0 }}
							>
								<SkipForward className="h-3 w-3" />
							</Button>
						</>
					)}

					<div
						className="flex items-center gap-1.5"
						style={{ flex: 1, minWidth: 0 }}
					>
						<span
							className="text-xs text-gray-600 tabular-nums"
							style={{ flexShrink: 0, width: '32px' }}
						>
							{formatTime(currentTime)}
						</span>
						<div style={{ flex: 1, minWidth: 80 }}>
							<Slider
								value={[currentTime]}
								max={duration || 100}
								step={0.1}
								onValueChange={handleProgressChange}
								disabled={!audioUrl}
							/>
						</div>
						<span
							className="text-xs text-gray-600 tabular-nums"
							style={{ flexShrink: 0, width: '32px' }}
						>
							{formatTime(duration)}
						</span>
					</div>

					{showVolumeControls && (
						<div className="flex items-center gap-1" style={{ flexShrink: 0 }}>
							<Button
								variant="ghost"
								size="sm"
								onClick={toggleMute}
								disabled={!audioUrl}
								className="h-7 w-7 p-0 rounded-full hover:bg-gray-100"
								style={{ flexShrink: 0 }}
							>
								{isMuted || volume === 0 ? (
									<VolumeX className="h-3 w-3" />
								) : (
									<Volume2 className="h-3 w-3" />
								)}
							</Button>
							<div style={{ width: 70, flexShrink: 0 }}>
								<Slider
									value={[isMuted ? 0 : volume]}
									max={1}
									step={0.01}
									onValueChange={handleVolumeChange}
									disabled={!audioUrl}
								/>
							</div>
						</div>
					)}
				</div>
			</div>
		</div>
	);
}
