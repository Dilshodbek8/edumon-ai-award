import { computeGeneralAiCanSearch } from './can-search';

const base = {
	topic: 'Past Simple',
	selectedTypesCount: 1,
	hasTargetTest: false,
	testName: 'My test',
	testFolderId: 'folder-1',
	isPending: false,
};

describe('computeGeneralAiCanSearch', () => {
	it('allows generation in new-test mode when name + folder are set', () => {
		expect(computeGeneralAiCanSearch(base)).toBe(true);
	});

	it('blocks new-test mode when folder is missing', () => {
		expect(computeGeneralAiCanSearch({ ...base, testFolderId: undefined })).toBe(
			false,
		);
	});

	it('blocks new-test mode when name is missing', () => {
		expect(computeGeneralAiCanSearch({ ...base, testName: '   ' })).toBe(false);
	});

	it('allows append mode with only topic + types (no name/folder needed)', () => {
		expect(
			computeGeneralAiCanSearch({
				...base,
				hasTargetTest: true,
				testName: undefined,
				testFolderId: undefined,
			}),
		).toBe(true);
	});

	it('always blocks when topic is empty', () => {
		expect(
			computeGeneralAiCanSearch({ ...base, hasTargetTest: true, topic: '  ' }),
		).toBe(false);
	});

	it('always blocks when no question type selected', () => {
		expect(computeGeneralAiCanSearch({ ...base, selectedTypesCount: 0 })).toBe(
			false,
		);
	});

	it('always blocks while pending', () => {
		expect(computeGeneralAiCanSearch({ ...base, isPending: true })).toBe(false);
	});
});
