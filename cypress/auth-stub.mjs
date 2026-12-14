import { once } from 'node:events';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';

const fixtures = JSON.parse(
	readFileSync(
		new URL('./fixtures/auth-accounts.json', import.meta.url),
		'utf8'
	)
);

const emailTemplate = {
	id: 1,
	uuid: '3289ad99-d231-474a-9329-699a99ba4677',
	name: 'Welcome email',
	content: '<p>Thanks for joining.</p>',
	createdAt: '2026-01-01T00:00:00.000Z',
	modifiedAt: '2026-01-01T00:00:00.000Z',
};

function send(response, status, data = null) {
	response.writeHead(status, { 'Content-Type': 'application/json' });
	response.end(JSON.stringify({ status, data }));
}

async function readBody(request) {
	let body = '';
	for await (const chunk of request) body += chunk;
	return JSON.parse(body);
}

export async function startAuthStub() {
	const { password, ...identities } = fixtures;
	const fixtureAccounts = Object.values(identities);
	const accounts = new Map(
		fixtureAccounts.map((identity) => [identity.email, { identity, password }])
	);
	const sessions = new Map();
	let nextId = Math.max(...fixtureAccounts.map(({ id }) => id)) + 1;
	let tokenSequence = 0;
	const grants = {
		'/users': 'user:management:view',
		'/roles': 'role:management:view',
		'/permissions': 'permission:management:view',
		'/email-templates': 'email:templates:view',
		[`/email-templates/${emailTemplate.id}`]: 'email:templates:view',
	};

	const server = createServer(async (request, response) => {
		try {
			const path = request.url;
			if (request.method === 'POST' && path === '/auth/signup') {
				const data = await readBody(request);
				if (typeof data.password !== 'string' || data.password.length < 8)
					return send(response, 400);
				if (accounts.has(data.email)) return send(response, 409);

				const identity = {
					id: nextId++,
					email: data.email,
					name: data.name,
					image: data.image ?? '',
					roles: [],
					permissions: [],
				};
				accounts.set(identity.email, { identity, password: data.password });
				return send(response, 201, identity);
			}

			if (request.method === 'POST' && path === '/auth/login') {
				const { email, password } = await readBody(request);
				if (email === 'offline@example.test') return request.socket.destroy();
				if (email === 'incomplete@example.test')
					return send(response, 200, { email });
				const revokedOnAccess = email === 'revoked@example.test';
				const accountEmail =
					email === 'expiring@example.test'
						? fixtures.user.email
						: revokedOnAccess
							? fixtures.admin.email
							: email;
				const account = accounts.get(accountEmail);
				if (!account || account.password !== password)
					return send(response, 401);

				const accessToken = 'fixture-token-' + tokenSequence++;
				const expiresAt =
					Date.now() +
					(email === 'expiring@example.test' ? 4_000 : 60 * 60 * 1_000);
				sessions.set(accessToken, {
					identity: account.identity,
					expiresAt,
					revokedOnAccess,
				});
				return send(response, 200, {
					...account.identity,
					accessToken,
					accessTokenExpiresAt: expiresAt,
				});
			}

			const accessToken = request.headers.authorization?.replace(
				/^Bearer /,
				''
			);
			const session = sessions.get(accessToken);
			if (!session || session.expiresAt <= Date.now())
				return send(response, 401);
			if (request.method !== 'GET') return send(response, 404);
			if (path === '/auth/me') return send(response, 200, session.identity);
			if (!Object.hasOwn(grants, path)) return send(response, 404);
			if (session.revokedOnAccess) {
				sessions.delete(accessToken);
				return send(response, 401);
			}
			if (!session.identity.permissions.includes(grants[path]))
				return send(response, 403);

			if (path === '/email-templates')
				return send(response, 200, [emailTemplate]);
			if (path === `/email-templates/${emailTemplate.id}`)
				return send(response, 200, emailTemplate);

			return send(
				response,
				200,
				path === '/users'
					? [
							{
								id: 3,
								email: fixtures.user.email,
								name: fixtures.user.name,
								username: 'fixture-member',
								image: '',
								roles: [],
								permissions: [],
								effectivePermissions: [],
							},
						]
					: []
			);
		} catch {
			send(response, 400);
		}
	});

	server.listen(0, '127.0.0.1');
	await once(server, 'listening');
	return { server, url: `http://127.0.0.1:${server.address().port}` };
}
