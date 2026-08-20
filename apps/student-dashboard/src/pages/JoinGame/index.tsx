import {
	handleApiError,
	useVocabularyLiveGameControllerJoinGame,
} from '@esm-front/shared';
import {
	Button,
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
	DynamicBreadcrumbs,
	Input,
	Wrapper,
} from '@esm-front/shared-ui';
import { ArrowLeft, Gamepad2, Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { routePaths } from '../../routes/route-paths';
import { useStudentStore } from '../../store/student-store';

export default function JoinGame() {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const { studentData } = useStudentStore();
	const [pin, setPin] = useState('');
	const [nickname, setNickname] = useState(
		studentData ? `${studentData.first_name} ${studentData.last_name}` : '',
	);

	const joinMutation = useVocabularyLiveGameControllerJoinGame();

	// Update nickname when studentData loads
	useEffect(() => {
		if (studentData && !nickname) {
			setNickname(`${studentData.first_name} ${studentData.last_name}`);
		}
	}, [studentData]);

	const handleJoin = async () => {
		if (!pin || pin.length !== 6) {
			toast.error(t("PIN kod 6 raqamdan iborat bo'lishi kerak"));
			return;
		}

		if (!studentData?.student_id) {
			toast.error(t("Student ma'lumotlari topilmadi"));
			return;
		}

		joinMutation.mutate(
			{
				pin,
				data: {
					pin,
					student_id: studentData.student_id,
					nickname: nickname || undefined,
					avatar_url: studentData.photo?.url || undefined,
				},
			},
			{
				onSuccess: (data) => {
					toast.success(t("O'yinga muvaffaqiyatli qo'shildingiz!"));
					navigate(`/play-game/${data.game_id}`);
				},
				onError: (err) => {
					handleApiError(err);
				},
			},
		);
	};

	const handlePinInput = (value: string) => {
		const numericValue = value.replace(/\D/g, '').slice(0, 6);
		setPin(numericValue);
	};

	return (
		<>
			<div className="m-4">
				<DynamicBreadcrumbs
					items={[
						{ title: t('Boshqaruv paneli'), link: routePaths.index },
						{ title: t("O'yinga qo'shilish"), link: routePaths.joinGame },
					]}
				/>
			</div>
			<Wrapper className="shadow-xl h-full">
				<div className="flex justify-center items-center min-h-[calc(100vh-200px)]">
					<Card className=" w-full max-w-md">
						<CardHeader className="text-center">
							<div className="mx-auto h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
								<Gamepad2 className="h-8 w-8 text-primary" />
							</div>
							<CardTitle className="text-2xl">{t("O'yinga qo'shilish")}</CardTitle>
							<CardDescription>
								{t("O'qituvchidan olingan PIN kodni kiriting")}
							</CardDescription>
						</CardHeader>
						<CardContent className="space-y-6">
							<div className="space-y-2">
								<label className="text-sm font-medium">{t('PIN Kod')}</label>
								<Input
									type="text"
									inputMode="numeric"
									placeholder="000000"
									value={pin}
									onChange={(e) => handlePinInput(e.target.value)}
									className="text-center text-3xl font-bold tracking-widest h-16"
									maxLength={6}
									autoFocus
								/>
								<p className="text-xs text-muted-foreground text-center">
									{pin.length}/6 {t('raqam kiritildi')}
								</p>
							</div>

							<div className="space-y-2">
								<label className="text-sm font-medium">
									{t('Taxallus')}{' '}
									<span className="text-muted-foreground">({t('ixtiyoriy')})</span>
								</label>
								<Input
									type="text"
									placeholder={t('Ismingiz')}
									value={nickname}
									onChange={(e) => setNickname(e.target.value)}
									maxLength={20}
								/>
								<p className="text-xs text-muted-foreground">
									{t("Boshqa taxallus ishlating yoki o'zgartirib qo'ying")}
								</p>
							</div>

							<div className="space-y-2">
								<Button
									onClick={handleJoin}
									disabled={pin.length !== 6 || joinMutation.isPending}
									className="w-full h-12 text-lg"
								>
									{joinMutation.isPending ? (
										<>
											<Loader2 className="mr-2 h-5 w-5 animate-spin" />
											{t("Qo'shilmoqda...")}
										</>
									) : (
										<>
											<Gamepad2 className="mr-2 h-5 w-5" />
											{t("O'yinga qo'shilish")}
										</>
									)}
								</Button>

								<Button
									onClick={() => navigate(routePaths.index)}
									variant="outline"
									className="w-full"
								>
									<ArrowLeft className="mr-2 h-4 w-4" />
									{t('Orqaga')}
								</Button>
							</div>
						</CardContent>
					</Card>
				</div>
			</Wrapper>
		</>
	);
}
