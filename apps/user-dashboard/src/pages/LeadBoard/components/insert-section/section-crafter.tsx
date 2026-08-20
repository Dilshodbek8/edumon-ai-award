import {
	type FormEvent,
	type ReactNode,
	memo,
	useEffect,
	useRef,
	useState,
} from 'react';

import { useOutsideAlerter } from '@esm-front/shared/hooks';
import { Button } from '@esm-front/shared-ui';
import { ACTIONS_ICON_SIZE } from '@esm-front/shared/variables';
import { ListTodo, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface Props {
	buttonText?: ReactNode;
	styleForButton?: string;
	styleForForm?: string;
	onClick: (title: string) => void;
	isLoadingCreateColumn: boolean;
}

function InsertSectionForm(props: Props) {
	const {
		buttonText,
		onClick,
		styleForButton,
		styleForForm,
		isLoadingCreateColumn,
	} = props;

	const [isActive, setIsActive] = useState(false);
	const inputRef = useRef<HTMLInputElement>(null);
	const boxRef = useRef<HTMLInputElement>(null);
	const { t } = useTranslation();

	useEffect(() => {
		if (isActive) inputRef.current?.focus();
	}, [isActive]);

	const handleSubmit = (e: FormEvent) => {
		e.preventDefault();
		if (inputRef.current?.value.trim()) {
			onClick(inputRef.current?.value);
			inputRef.current!.value = '';
			inputRef.current?.focus();
		}
	};

	const onBlur = () => setIsActive(false);

	useOutsideAlerter({ ref: boxRef, handler: onBlur });

	if (isActive) {
		return (
			<div
				className={`w-80 cursor-pointer rounded-md bg-secondary p-2 text-md ${styleForForm}`}
				ref={boxRef}
			>
				<form onSubmit={handleSubmit} className="w-full rounded p-[0.10rem] px-1">
					<input
						ref={inputRef}
						type="text"
						name="title"
						className="lorem flex h-auto w-full rounded-lg border-2 border-primary bg-background px-3 py-2 text-sm ring-offset-background file:border-1 file:bg-transparent file:font-medium file:text-sm placeholder:text-muted-foreground focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
						placeholder={t("Bo'lim nomini kiriting")}
						disabled={isLoadingCreateColumn}
					/>
					<div className="mt-2 flex gap-1">
						<Button
							type="submit"
							className="w-full cursor-pointer justify-start shadow-none"
							loading={isLoadingCreateColumn}
						>
							{buttonText}
						</Button>
						<Button
							type="button"
							variant="outline"
							className="!border-red-400 cursor-pointer rounded-lg border p-2 shadow-none hover:border-red-400 hover:bg-inherit hover:text-red-400"
							onClick={() => setIsActive(false)}
						>
							<X width={ACTIONS_ICON_SIZE} height={ACTIONS_ICON_SIZE} color="red" />
						</Button>
					</div>
				</form>
			</div>
		);
	}

	return (
		<div
			onClick={() => setIsActive(true)}
			className={`!z-10 flex h-32 w-80 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed bg-veil p-3 text-md dark:bg-accent dark:text-white ${styleForButton}`}
		>
			<ListTodo width={30} height={30} />
			{buttonText}
		</div>
	);
}

export default memo(InsertSectionForm);
