module.exports = {
	esm: {
		input: 'http://localhost:5000/docs-json',
		output: {
			client: 'react-query',
			target: './libs/shared/src/generated/query-hooks-esm.ts',
			override: {
				mutator: {
					path: './libs/shared/src/utils/custom-fetcher-esm.ts',
					name: 'customFetcherEsm',
				},
			},
			query: {
				useSuspenseQuery: true,
				useMutation: true,
				useQuery: true,
				options: {
					staleTime: 10 * 60 * 1000, // 10 minutes
				},
			},
		},
	},
};
