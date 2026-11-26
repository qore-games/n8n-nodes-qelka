import type { INodeProperties } from 'n8n-workflow';
import { bypassCacheOption } from '../fields';
import { apiRoute } from '../transport';

const showForLookUp = { resource: ['website'], operation: ['lookUp'] };

export const websiteDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['website'] } },
		options: [
			{
				name: 'Look Up',
				value: 'lookUp',
				action: 'Look up a website',
				description:
					'Read the homepage and the contact and about pages of a website for emails, phone numbers, social profiles, company name, logo and the software it names. Respects robots.txt.',
				routing: apiRoute('POST', '/website'),
			},
		],
		default: 'lookUp',
	},
	{
		displayName: 'URL',
		name: 'url',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'example.com',
		description: 'A domain or a URL. The homepage of its host is read, over HTTPS first.',
		displayOptions: { show: showForLookUp },
		routing: { send: { type: 'body', property: 'url' } },
	},
	{
		displayName: 'Options',
		name: 'options',
		type: 'collection',
		placeholder: 'Add option',
		default: {},
		displayOptions: { show: showForLookUp },
		options: [bypassCacheOption],
	},
];
