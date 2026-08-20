import { filterGeneralTests } from './appendable-tests';

describe('filterGeneralTests', () => {
	it('returns [] for undefined input', () => {
		expect(filterGeneralTests(undefined)).toEqual([]);
	});

	it('keeps only GENERAL tests', () => {
		const tests = [
			{ id: '1', test_type: 'GENERAL' },
			{ id: '2', test_type: 'IELTS_ACADEMIC' },
			{ id: '3', test_type: 'GENERAL' },
		];
		expect(filterGeneralTests(tests).map((t) => t.id)).toEqual(['1', '3']);
	});

	it('drops entries with missing test_type', () => {
		const tests = [{ id: '1' }, { id: '2', test_type: 'GENERAL' }];
		expect(filterGeneralTests(tests).map((t) => t.id)).toEqual(['2']);
	});
});
