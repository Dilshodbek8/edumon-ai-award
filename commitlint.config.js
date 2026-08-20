/**
 * Commit lint configuration
 */
module.exports = {
	extends: ['@commitlint/config-conventional'],
	rules: {
		'body-max-line-length': [2, 'always', Number.POSITIVE_INFINITY],
	},
};
