import type { INodeProperties } from 'n8n-workflow';
import { bypassCacheOption } from '../fields';
import { apiRoute } from '../transport';

const showForDecode = { resource: ['vin'], operation: ['decode'] };

export const vinDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['vin'] } },
		options: [
			{
				name: 'Decode',
				value: 'decode',
				action: 'Decode a VIN',
				description:
					'Check the check digit of a Vehicle Identification Number and get its region, model year, make, model, trim, body, engine and plant',
				routing: apiRoute('POST', '/vin'),
			},
		],
		default: 'decode',
	},
	{
		displayName: 'VIN',
		name: 'vin',
		type: 'string',
		required: true,
		default: '',
		placeholder: '1HGCM82633A004352',
		description: 'The 17-character Vehicle Identification Number. Spaces and hyphens are ignored.',
		displayOptions: { show: showForDecode },
		routing: { send: { type: 'body', property: 'vin' } },
	},
	{
		displayName: 'Options',
		name: 'options',
		type: 'collection',
		placeholder: 'Add option',
		default: {},
		displayOptions: { show: showForDecode },
		options: [bypassCacheOption],
	},
];
