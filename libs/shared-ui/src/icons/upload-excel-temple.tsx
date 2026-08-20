export const getFileIcon = () => {
	switch ('xls'.toLowerCase()) {
		case 'xls':
		case 'xlsx':
			return <span className="rounded bg-green-500 p-1 text-white">XLS</span>;
		default:
			return <span className="rounded bg-gray-500 p-1 text-white">FILE</span>;
	}
};
