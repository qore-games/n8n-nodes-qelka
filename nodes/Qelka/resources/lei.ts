import type { INodeProperties } from 'n8n-workflow';
import { bypassCacheOption } from '../fields';
import { apiRoute } from '../transport';

const showForLookUp = { resource: ['lei'], operation: ['lookUp'] };

export const leiDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['lei'] } },
		options: [
			{
				name: 'Look Up',
				value: 'lookUp',
				action: 'Look up a legal entity identifier',
				description:
					'Get the GLEIF record of a legal entity by its LEI or legal name: legal name, status, jurisdiction, legal form, addresses and parents',
				routing: apiRoute('POST', '/lei'),
			},
		],
		default: 'lookUp',
	},
	{
		displayName: 'Search By',
		name: 'searchBy',
		type: 'options',
		noDataExpression: true,
		options: [
			{
				name: 'LEI',
				value: 'lei',
				description: 'Read the record of a known 20-character LEI',
			},
			{
				name: 'Legal Name',
				value: 'name',
				description: 'Search the legal name and return the best match with other close matches',
			},
		],
		default: 'lei',
		displayOptions: { show: showForLookUp },
	},
	{
		displayName: 'LEI',
		name: 'lei',
		type: 'string',
		required: true,
		default: '',
		placeholder: '5493001KJTIIGC8Y1R12',
		description: 'The 20-character Legal Entity Identifier. Spaces are ignored.',
		displayOptions: { show: { ...showForLookUp, searchBy: ['lei'] } },
		routing: { send: { type: 'body', property: 'lei' } },
	},
	{
		displayName: 'Legal Name',
		name: 'legalName',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'Bloomberg Finance',
		description: 'The legal name of the entity to search for',
		displayOptions: { show: { ...showForLookUp, searchBy: ['name'] } },
		routing: { send: { type: 'body', property: 'name' } },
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
