import { useContext } from 'react';
import { DesignerContext } from '../context/DesignerContext';

export default function useDesigner() {
	const context = useContext(DesignerContext);

	if (!context) {
		throw new Error('context is not defined');
	}

	return context;
}
