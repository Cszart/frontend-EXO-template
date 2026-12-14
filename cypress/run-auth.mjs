import { randomBytes } from 'node:crypto';
import { once } from 'node:events';
import { createServer } from 'node:http';
import { setTimeout } from 'node:timers/promises';
import cypress from 'cypress';
import next from 'next';
import { startAuthStub } from './auth-stub.mjs';

async function run() {
	const backend = await startAuthStub();
	const port = 3100;
	const baseUrl = `http://127.0.0.1:${port}`;
	process.env.NEXTAUTH_URL = baseUrl;
	process.env.NEXTAUTH_SECRET = randomBytes(32).toString('hex');
	process.env.API_BASE_URL = backend.url;
	process.env.NEXT_TELEMETRY_DISABLED = '1';

	const app = next({ dev: true, hostname: '127.0.0.1', port });
	const server = createServer(app.getRequestHandler());

	try {
		await app.prepare();
		server.listen(port, '127.0.0.1');
		await once(server, 'listening');

		const result = await cypress.run({
			config: { baseUrl, video: false },
			spec: [
				'cypress/e2e/authentication.cy.ts',
				'cypress/e2e/authorization.cy.ts',
			],
		});
		if (result.failures) console.error(result.message);
		if (result.failures || result.totalFailed) process.exitCode = 1;
	} finally {
		server.closeAllConnections();
		server.close();
		backend.server.closeAllConnections();
		backend.server.close();
		await Promise.race([app.close(), setTimeout(3_000)]);
	}
}

run()
	.then(() => process.exit(process.exitCode ?? 0))
	.catch((error) => {
		console.error(error.message);
		process.exit(1);
	});
