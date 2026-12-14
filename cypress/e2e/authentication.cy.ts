import fixtures from '../fixtures/auth-accounts.json';

function fillCredentials(email: string, password = fixtures.password): void {
	cy.get('[data-cy="email"]').type(email);
	cy.get('[data-cy="password"]').type(password, { log: false });
	cy.get('[data-cy="signin"]').click();
}

describe('Credentials and sessions', () => {
	it('signs in with the intended account and expires the session cookie on sign-out', () => {
		cy.visit('/auth/signin');
		fillCredentials(fixtures.admin.email);
		cy.location('pathname').should('eq', '/');
		cy.request('/api/auth/session')
			.its('body')
			.should((session) => {
				expect(session.user.email).to.equal(fixtures.admin.email);
				expect(session).not.to.have.property('accessToken');
			});
		cy.intercept('POST', '/api/auth/signout').as('signout');
		cy.get('button[aria-label="Account menu"]').click();
		cy.contains('button', 'Sign Out').click();
		// Check the server's deletion directive. Cypress's cookie bridge can retain the cookie.
		cy.wait('@signout').then(({ response }) => {
			expect(response?.statusCode).to.equal(200);
			expect(response?.headers['set-cookie']?.toString()).to.match(
				/next-auth\.session-token=;[^,]*Max-Age=0/i
			);
		});
	});

	it('registers and signs in using the chosen password', () => {
		const email = 'new-account-' + Date.now() + '@example.test';
		cy.visit('/auth/signup');
		cy.contains('label', /^Email$/).click();
		cy.focused().should('have.attr', 'autocomplete', 'username').type(email);
		cy.get('input[name="name"]').type('New Fixture Account');
		cy.get('input[name="username"]').type('new_fixture');
		cy.get('input[name="password"]')
			.should('have.attr', 'autocomplete', 'new-password')
			.type(fixtures.password, { log: false });
		cy.get('button[aria-label="Show password"]').click();
		cy.get('input[name="password"]').should('have.attr', 'type', 'text');
		cy.get('button[aria-label="Hide password"]').click();
		cy.contains('button', 'Sign up').click();

		cy.location('pathname').should('eq', '/');
		cy.request('/api/auth/session').its('body.user.email').should('eq', email);
	});

	it('associates the email error with its field', () => {
		cy.visit('/auth/signin');
		cy.get('[data-cy="signin"]').click();
		cy.get('[data-cy="email"]')
			.should('have.attr', 'aria-invalid', 'true')
			.then(($input) => {
				const id = $input.attr('aria-describedby');
				expect(id).to.be.a('string');
				cy.document().then((document) => {
					expect(document.getElementById(id ?? '')?.textContent).to.eq(
						'Enter your email address.'
					);
				});
			});
	});

	it('expires the frontend session at the backend deadline', () => {
		cy.request('/api/auth/csrf').then(({ body }) => {
			cy.request({
				method: 'POST',
				url: '/api/auth/callback/credentials',
				form: true,
				log: false,
				body: {
					csrfToken: body.csrfToken,
					email: 'expiring@example.test',
					password: fixtures.password,
					callbackUrl: '/',
					json: 'true',
				},
			});
		});
		cy.request('/api/auth/session').then({ timeout: 7_000 }, ({ body }) => {
			expect(body.user.email).to.equal(fixtures.user.email);
			const remaining = Date.parse(body.expires) - Date.now();
			expect(remaining).to.be.within(0, 4_000);
			return Cypress.Promise.delay(remaining + 50);
		});
		cy.request({ url: '/api/backend/users', failOnStatusCode: false })
			.its('status')
			.should('eq', 401);
		cy.request('/api/auth/session')
			.its('body')
			.should('not.have.property', 'user');
	});

	for (const { email, password, message } of [
		{
			email: fixtures.admin.email,
			password: 'wrong password',
			message: 'The email or password is incorrect.',
		},
		{
			email: 'incomplete@example.test',
			password: fixtures.password,
			message: 'Sign-in is unavailable.',
		},
		{
			email: 'offline@example.test',
			password: fixtures.password,
			message: 'Sign-in is unavailable.',
		},
	]) {
		it(`keeps ${email} signed out after a failed sign-in`, () => {
			cy.visit('/auth/signin');
			fillCredentials(email, password);
			cy.get('[role="alert"]').should('contain.text', message);
			cy.location('pathname').should('eq', '/auth/signin');
			cy.request('/api/auth/session')
				.its('body')
				.should('not.have.property', 'user');
		});
	}
});
