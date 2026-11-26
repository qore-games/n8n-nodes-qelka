import type { INodeProperties } from 'n8n-workflow';
import { apiRoute } from '../transport';

const showForScreen = { resource: ['sanctions'], operation: ['screen'] };

export const sanctionsDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['sanctions'] } },
		options: [
			{
				name: 'Screen',
				value: 'screen',
				action: 'Screen a name against sanctions lists',
				description:
					'Compare a person or entity name with the OFAC SDN and Consolidated lists, the EU financial sanctions list, the UN Security Council Consolidated List and the UK Sanctions List, and get the possible matches with a score',
				routing: apiRoute('POST', '/sanctions'),
			},
		],
		default: 'screen',
	},
	{
		displayName:
			'This is a screening aid, not a legal determination: review every possible match against the official list.',
		name: 'screeningNotice',
		type: 'notice',
		default: '',
		displayOptions: { show: showForScreen },
	},
	{
		displayName: 'Name',
		name: 'name',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'Jane Doe',
		description:
			'The name of a person or an entity, in any word order. Cyrillic and Greek names are converted to Latin letters.',
		displayOptions: { show: showForScreen },
		routing: { send: { type: 'body', property: 'name' } },
	},
	{
		displayName: 'Options',
		name: 'options',
		type: 'collection',
		placeholder: 'Add option',
		default: {},
		displayOptions: { show: showForScreen },
		options: [
			{
				displayName: 'Country',
				name: 'country',
				type: 'string',
				default: '',
				placeholder: 'FR',
				description:
					'Two-letter ISO 3166-1 country tied to the name: nationality, citizenship, residence or registration. It adjusts the score of each candidate.',
				routing: { send: { type: 'body', property: 'country' } },
			},
			{
				displayName: 'Date of Birth',
				name: 'birthDate',
				type: 'string',
				default: '',
				placeholder: '1970-01-31',
				description:
					'Date of birth of a person, as YYYY-MM-DD or only the year. It adjusts the score of each candidate.',
				routing: { send: { type: 'body', property: 'birth_date' } },
			},
			{
				displayName: 'Entity Type',
				name: 'entityType',
				type: 'options',
				options: [
					{
						name: 'Any',
						value: 'any',
						description: 'Return people and entities',
					},
					{
						name: 'Entity',
						value: 'entity',
						description: 'Return only organizations, vessels and aircraft',
					},
					{
						name: 'Person',
						value: 'person',
						description: 'Return only individuals',
					},
				],
				default: 'any',
				description: 'Which kind of list entries to return',
				routing: { send: { type: 'body', property: 'entity_type' } },
			},
			{
				displayName: 'Minimum Score',
				name: 'minScore',
				type: 'number',
				typeOptions: { minValue: 0.7, maxValue: 1, numberPrecision: 2 },
				default: 0.85,
				description: 'Lowest score, from 0.7 to 1, a candidate needs to be returned',
				routing: { send: { type: 'body', property: 'min_score' } },
			},
		],
	},
];
