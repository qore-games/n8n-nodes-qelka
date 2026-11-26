import type { INodeProperties } from 'n8n-workflow';
import { bypassCacheOption } from '../fields';
import { apiRoute } from '../transport';

const showForLookUp = { resource: ['domain'], operation: ['lookUp'] };

export const domainDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['domain'] } },
		options: [
			{
				name: 'Look Up',
				value: 'lookUp',
				action: 'Look up a domain',
				description:
					'Get the registration of a domain from its registry (dates, age, registrar, nameservers), its DNS records and its email setup: MX, SPF, DMARC and the disposable flag',
				routing: apiRoute('POST', '/domain'),
			},
		],
		default: 'lookUp',
	},
	{
		displayName: 'Domain',
		name: 'domain',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'example.com',
		description:
			'The domain name. A URL or an email address also works: its host is reduced to the registrable domain.',
		displayOptions: { show: showForLookUp },
		routing: { send: { type: 'body', property: 'domain' } },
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
