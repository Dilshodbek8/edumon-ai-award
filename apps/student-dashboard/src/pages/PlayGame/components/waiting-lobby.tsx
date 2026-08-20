import { Button, Card, CardContent, cn } from '@esm-front/shared-ui';
import { CheckCircle2, Coins, Flame, LogOut, Users, Zap } from 'lucide-react';
import { type FC, memo, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

interface Props {
	readonly gameId: string;
	readonly countdown: number;
	readonly onLeave: () => void;
}

const WaitingLobbyComponent: FC<Props> = ({ countdown, onLeave }) => {
	const { t } = useTranslation();
	const [timeLeft, setTimeLeft] = useState<number>(countdown);

	useEffect(() => {
		if (countdown > 0) {
			setTimeLeft(countdown);
		}
	}, [countdown]);

	useEffect(() => {
		if (timeLeft <= 0) return;

		const timer = setInterval(() => {
			setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
		}, 1000);

		return () => clearInterval(timer);
	}, [timeLeft]);

	const startingSoon = countdown > 0 && timeLeft > 0;

	return (
		<div className="flex min-h-[100dvh] items-center justify-center p-4">
			<Card className="w-full max-w-lg rounded-3xl">
				<CardContent className="space-y-8 p-8">
					{/* Ambient beacon: you are in, the game will pull you in */}
					<div className="flex flex-col items-center text-center">
						<div className="relative mb-5 flex h-24 w-24 items-center justify-center">
							<span className="absolute inset-0 rounded-full bg-primary/10 motion-safe:animate-ping motion-safe:[animation-duration:2.5s]" />
							<span className="absolute inset-2 rounded-full bg-primary/10" />
							<Users className="relative h-10 w-10 text-primary" />
						</div>
						<h1 className="font-bold text-2xl">{t('Kutish xonasi')}</h1>
						<p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 font-medium text-emerald-600 text-sm dark:text-emerald-400">
							<CheckCircle2 className="h-4 w-4" />
							{t("Siz o'yindasiz")}
						</p>
					</div>

					{/* Countdown or waiting-for-teacher */}
					{startingSoon ? (
						<div className="text-center">
							<p className="text-muted-foreground text-sm">
								{t("O'yin boshlanishiga")}
							</p>
							<p
								key={timeLeft}
								className={cn(
									'font-extrabold text-7xl text-primary tabular-nums',
									'motion-safe:animate-in motion-safe:zoom-in-90 motion-safe:duration-200',
								)}
							>
								{timeLeft}
							</p>
							<p className="text-muted-foreground text-sm">{t('soniya qoldi')}</p>
						</div>
					) : (
						<div className="text-center">
							<div className="mx-auto mb-3 flex w-fit items-center gap-1">
								{[0, 1, 2].map((i) => (
									<span
										key={i}
										className="h-2.5 w-2.5 rounded-full bg-primary/60 motion-safe:animate-bounce"
										style={{ animationDelay: `${i * 150}ms` }}
									/>
								))}
							</div>
							<p className="font-medium text-lg">
								{t("O'qituvchi o'yinni boshlashini kutilmoqda...")}
							</p>
							<p className="mt-1 text-muted-foreground text-sm">
								{t("Sabr qiling, o'yin tez orada boshlanadi")}
							</p>
						</div>
					)}

					{/* How to win */}
					<div className="space-y-2.5 rounded-2xl bg-muted/50 p-4">
						{[
							{
								icon: Zap,
								tint: 'text-primary bg-primary/10',
								text: t("Tezroq javob berganingiz uchun ko'proq ball olasiz"),
							},
							{
								icon: Flame,
								tint: 'text-orange-500 bg-orange-500/10',
								text: t("Ketma-ket to'g'ri javoblar uchun bonus ball beriladi"),
							},
							{
								icon: Coins,
								tint: 'text-amber-500 bg-amber-500/10',
								text: t("Oxirida coinlar va sovg'alar bor!"),
							},
						].map(({ icon: Icon, tint, text }) => (
							<div key={text} className="flex items-center gap-3">
								<span
									className={cn(
										'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg',
										tint,
									)}
								>
									<Icon className="h-4 w-4" />
								</span>
								<p className="text-sm">{text}</p>
							</div>
						))}
					</div>

					<Button onClick={onLeave} variant="outline" className="w-full">
						<LogOut className="mr-2 h-4 w-4" />
						{t("O'yindan chiqish")}
					</Button>
				</CardContent>
			</Card>
		</div>
	);
};

export const WaitingLobby = memo(WaitingLobbyComponent);
