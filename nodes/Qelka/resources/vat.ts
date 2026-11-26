import type { INodeProperties } from 'n8n-workflow';
import { bypassCacheOption } from '../fields';
import { apiRoute } from '../transport';

const showForCheck = { resource: ['vat'], operation: ['check'] };

export const vatDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['vat'] } },
		options: [
			{
				name: 'Check',
				value: 'check',
				action: 'Check an EU VAT number',
				description:
					'Check the national format of an EU VAT number and ask VIES whether it is active, with the registered name and address when the member state shares them',
				routing: apiRoute('POST', '/vat'),
			},
		],
		default: 'check',
	},
	{
		displayName: 'VAT Number',
		name: 'vat',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'IE6388047V',
		description:
			'The EU VAT number, with its country prefix, or without it when the country is set in the options. Spaces, dots and hyphens are ignored.',
		displayOptions: { show: showForCheck },
		routing: { send: { type: 'body', property: 'vat' } },
	},
	{
		displayName: 'Options',
		name: 'options',
		type: 'collection',
		placeholder: 'Add option',
		default: {},
		displayOptions: { show: showForCheck },
		options: [
			bypassCacheOption,
			{
				displayName: 'Country',
				name: 'country',
				type: 'string',
				default: '',
				placeholder: 'IE',
				description:
					'Member state of a VAT number written without its prefix: a two-letter code, EL for Greece or XI for Northern Ireland',
				routing: { send: { type: 'body', property: 'country' } },
			},
			{
				displayName: 'Requester VAT Number',
				name: 'requester',
				type: 'string',
				default: '',
				placeholder: 'FR40303265045',
				description:
					'Your own EU VAT number, with its prefix. VIES then returns a consultation number that proves the check.',
				routing: { send: { type: 'body', property: 'requester' } },
			},
		],
	},
];
