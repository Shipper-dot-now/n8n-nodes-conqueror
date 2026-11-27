import type {
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	Icon,
	INodeProperties,
} from 'n8n-workflow';

export class ConquerorApi implements ICredentialType {
	name = 'conquerorApi';

	displayName = 'Conqueror API';

	icon: Icon = { light: 'file:conqueror.svg', dark: 'file:conqueror.dark.svg' };

	documentationUrl = 'https://github.com/Shipper-dot-now/n8n-nodes-conqueror#credentials';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			placeholder: 'e.g. cq_...',
			description:
				'Create a key in Conqueror under Developers, API keys. It acts as you in that workspace.',
		},
		{
			displayName: 'Server URL',
			name: 'baseUrl',
			type: 'string',
			default: 'https://winwith.conquerorapp.com',
			description: 'Change this only if you run your own Conqueror server',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				Authorization: '=Bearer {{$credentials.apiKey}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: '={{$credentials.baseUrl.replace(/\\/+$/, "")}}/api/v1',
			url: '/me',
			method: 'GET',
		},
	};
}
