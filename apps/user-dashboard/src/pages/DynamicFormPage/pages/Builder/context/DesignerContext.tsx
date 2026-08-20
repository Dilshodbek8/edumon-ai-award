import { DYNAMIC_FORM_SAVE_LOCAL_STORAGE_KEY } from '@esm-front/shared/variables';
import {
	type Dispatch,
	type ReactNode,
	type SetStateAction,
	createContext,
	useCallback,
	useEffect,
	useMemo,
	useState,
} from 'react';
import type { FormElementInstance } from '../_components/FormElements';

type DesignerContextType = {
	elements: FormElementInstance[];
	setElements: Dispatch<SetStateAction<FormElementInstance[]>>;
	addElement: (index: number, element: FormElementInstance) => void;
	removeElement: (id: string) => void;

	selectedElement: FormElementInstance | null;
	setSelectedElement: Dispatch<SetStateAction<FormElementInstance | null>>;

	updateElement: (id: string, element: FormElementInstance) => void;
};

export const DesignerContext = createContext<DesignerContextType | null>(null);

export default function DesignerContextProvider({
	children,
}: {
	children: ReactNode;
}) {
	const [elements, setElements] = useState<FormElementInstance[]>([]);
	const [selectedElement, setSelectedElement] =
		useState<FormElementInstance | null>(null);

	const addElement = useCallback(
		(index: number, element: FormElementInstance) => {
			setElements((prev) => {
				const newElements = [...prev];
				newElements.splice(index, 0, element);
				return newElements;
			});
		},
		[],
	);

	useEffect(() => {
		const storedElements = localStorage.getItem(
			DYNAMIC_FORM_SAVE_LOCAL_STORAGE_KEY,
		);
		if (storedElements) {
			setElements(JSON.parse(storedElements));
		}
	}, []);

	useEffect(() => {
		if (elements.length > 0) {
			localStorage.setItem(
				DYNAMIC_FORM_SAVE_LOCAL_STORAGE_KEY,
				JSON.stringify(elements),
			);
		}
	}, [elements]);

	const removeElement = useCallback((id: string) => {
		setElements((prev) => prev.filter((element) => element.id !== id));
	}, []);

	const updateElement = useCallback(
		(id: string, element: FormElementInstance) => {
			setElements((prev) => prev.map((el) => (el.id === id ? element : el)));
		},
		[],
	);

	const contextValue = useMemo(() => {
		return {
			elements,
			setElements,
			addElement,
			removeElement,
			selectedElement,
			setSelectedElement,
			updateElement,
		};
	}, [
		elements,
		setElements,
		addElement,
		removeElement,
		selectedElement,
		setSelectedElement,
		updateElement,
	]);

	return (
		<DesignerContext.Provider value={contextValue}>
			{children}
		</DesignerContext.Provider>
	);
}
