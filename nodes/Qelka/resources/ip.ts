import type { INodeProperties } from 'n8n-workflow';
import { bypassCacheOption } from '../fields';
import { apiRoute } from '../transport';

const showForAnalyze = { resource: ['ip'], operation: ['analyze'] };

export const ipDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['ip'] } },
		options: [
			{
				name: 'Analyze',
				value: 'analyze',
				action: 'Analyze an IP address',
				description:
					'Get the country, region, city and network of an IP address, with VPN, proxy, Tor and hosting flags and a risk score',
				routing: apiRoute('POST', '/ip'),
			},
		],
		default: 'analyze',
	},
	{
		displayName: 'IP Address',
		name: 'ip',
		type: 'string',
		required: true,
		default: '',
		placeholder: '8.8.8.8',
		description:
			'A public IPv4 or IPv6 address. Private, loopback and reserved addresses cannot be analyzed.',
		displayOptions: { show: showForAnalyze },
		routing: { send: { type: 'body', property: 'ip' } },
	},
	{
		displayName: 'Options',
		name: 'options',
		type: 'collection',
		placeholder: 'Add option',
		default: {},
		displayOptions: { show: showForAnalyze },
		options: [bypassCacheOption],
	},
];
