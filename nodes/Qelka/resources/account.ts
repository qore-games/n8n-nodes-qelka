import type { INodeProperties } from 'n8n-workflow';
import { apiRoute } from '../transport';

export const accountDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['account'] } },
		options: [
			{
				name: 'Get',
				value: 'get',
				action: 'Get the account',
				description:
					'Get the plan, credit balance, expiring credits and rate limits of the account, and the key in use. Free.',
				routing: apiRoute('GET', '/account'),
			},
		],
		default: 'get',
	},
];
