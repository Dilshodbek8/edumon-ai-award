import {
	type Dispatch,
	type FormEvent,
	type SetStateAction,
	memo,
	useEffect,
	useRef,
} from 'react';

import { useOutsideAlerter } from '@esm-front/shared/hooks';
import { Button, Input } from '@esm-front/shared-ui';
import { ACTIONS_ICON_SIZE } from '@esm-front/shared/variables';
import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface Props {
	onClick: (title: string) => void;
	isCreating: boolean;
	addForm: {
		addForm: boolean;
		setAddForm: Dispatch<SetStateAction<boolean>>;
	};
}

function InsertColumn({
	isCreating,
	onClick,
	addForm: { addForm, setAddForm },
}: Props) {
	const inputRef = useRef<HTMLInputElement>(null);
	const boxRef = useRef<HTMLInputElement>(null);
	const { t } = useTranslation();

	useEffect(() => {
		if (addForm) inputRef.current?.focus();
	}, [addForm]);

	const handleSubmit = (e: FormEvent) => {
		e.preventDefault();
		if (inputRef.current?.value.trim()) {
			onClick(inputRef.current?.value);
			inputRef.current!.value = '';
			inputRef.current?.focus();
		}
	};

	useOutsideAlerter({
		ref: boxRef,
		handler: () => {
			setAddForm(false);
		},
	});

	if (addForm) {
		return (
			<div
				className={'cursor-pointer rounded-xl bg-background text-md'}
				ref={boxRef}
			>
				<form onSubmit={handleSubmit} className="mb-2 w-full rounded p-2">
					<Input
						ref={inputRef}
						type="text"
						name="title"
						placeholder={t("Bo'lim nomini kiriting")}
						disabled={isCreating}
					/>
					<div className="mt-2 flex gap-1">
						<Button
							type="submit"
							className="w-full cursor-pointer justify-center gap-2 rounded-lg shadow-none"
							loading={isCreating}
							size="md"
						>
							{t("Yangi bo'lim qo'shish")}
						</Button>
						<Button
							type="button"
							variant="outline"
							size="icon"
							className="border w-8 h-8 text-red-400 border-red-400 hover:border-red-500 hover:text-red-500"
							onClick={() => setAddForm(false)}
							title="Close form"
						>
							<X size={ACTIONS_ICON_SIZE} />
						</Button>
					</div>
				</form>
			</div>
		);
	}
	return null;
}

export default memo(InsertColumn);
