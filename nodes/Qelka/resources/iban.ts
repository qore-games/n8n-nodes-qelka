import type { INodeProperties } from 'n8n-workflow';
import { bypassCacheOption } from '../fields';
import { apiRoute } from '../transport';

const showForValidate = { resource: ['iban'], operation: ['validate'] };

export const ibanDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['iban'] } },
		options: [
			{
				name: 'Validate',
				value: 'validate',
				action: 'Validate an IBAN',
				description:
					'Check the check digits, length and national structure of an IBAN, and get the bank and branch codes and whether the country is in SEPA',
				routing: apiRoute('POST', '/iban'),
			},
		],
		default: 'validate',
	},
	{
		displayName: 'IBAN',
		name: 'iban',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'DE89 3704 0044 0532 0130 00',
		description:
			'The IBAN in electronic or print format. Spaces, hyphens and a leading "IBAN" are ignored.',
		displayOptions: { show: showForValidate },
		routing: { send: { type: 'body', property: 'iban' } },
	},
	{
		displayName: 'Options',
		name: 'options',
		type: 'collection',
		placeholder: 'Add option',
		default: {},
		displayOptions: { show: showForValidate },
		options: [bypassCacheOption],
	},
];
