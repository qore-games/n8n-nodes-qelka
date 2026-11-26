import type { INodeProperties } from 'n8n-workflow';

export const bypassCacheOption: INodeProperties = {
	displayName: 'Bypass Cache',
	name: 'fresh',
	type: 'boolean',
	default: false,
	description:
		'Whether to skip the cached result of an earlier identical check and run the check again',
	routing: { send: { type: 'body', property: 'fresh' } },
};
