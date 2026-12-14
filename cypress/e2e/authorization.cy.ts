import fixtures from '../fixtures/auth-accounts.json';

function signIn(email: string, path = '/auth/signin'): void {
	cy.visit(path);
	cy.get('[data-cy="email"]').type(email);
	cy.get('[data-cy="password"]').type(fixtures.password, { log: false });
	cy.get('[data-cy="signin"]').click();
}

describe('Page and action access', () => {
	it('preserves the original destination after sign-in', () => {
		signIn(fixtures.viewer.email, '/settings/user');
		cy.location('pathname').should('eq', '/settings/user');
		cy.contains('Users Management').should('be.visible');
		cy.request('/api/auth/session')
			.its('body.user.email')
			.should('eq', fixtures.viewer.email);
	});

	it('shows the same resources in navigation and page access for a direct grant', () => {
		signIn(fixtures.viewer.email);
		cy.location('pathname').should('eq', '/');
		cy.get('[data-cy="homePage-sidebar-option-settings"]').click();
		cy.get('[data-cy="homePage-sidebar-option-users"]').should('be.visible');
		cy.get('[data-cy="homePage-sidebar-option-roles"]').should('not.exist');
		cy.get('[data-cy="homePage-sidebar-option-permissions"]').should(
			'not.exist'
		);
		cy.get('[data-cy="homePage-sidebar-option-users"]').click();
		cy.get('[data-cy="users-table"]').should(
			'contain.text',
			fixtures.user.name
		);
		cy.contains('button', 'Create a User').should('not.exist');
		cy.get('button[aria-label="Row actions"]').should('not.exist');
	});

	it('shows row actions for authorized accounts and updates them as the session changes', () => {
		cy.clock(Date.now(), ['setInterval', 'clearInterval']);
		signIn(fixtures.admin.email, '/settings/user');
		cy.location('pathname').should('eq', '/settings/user');
		cy.get('button[aria-label="Row actions"]').click();
		cy.contains('button', /^Edit$/).should('be.visible');
		cy.contains('button', /^Delete$/).should('be.visible');

		cy.intercept('GET', '/api/auth/session', {
			user: {
				...fixtures.admin,
				roles: [],
				permissions: ['user:management:view'],
			},
			expires: new Date(Date.now() + 60_000).toISOString(),
		}).as('changedSession');
		cy.tick(31_000);
		cy.wait('@changedSession');
		cy.get('button[aria-label="Row actions"]').should('not.exist');
		cy.contains('button', 'Create a User').should('not.exist');
		cy.location('pathname').should('eq', '/settings/user');
	});

	it('keeps a moderator in read-only mode', () => {
		signIn(fixtures.moderator.email, '/settings/user');
		cy.location('pathname').should('eq', '/settings/user');
		cy.get('[data-cy="users-table"]').should(
			'contain.text',
			fixtures.user.name
		);
		cy.get('button[aria-label="Row actions"]').should('not.exist');
	});

	it('lists email templates for a view grant and withholds editing', () => {
		signIn(fixtures.moderator.email, '/email/templatesList');
		cy.contains('td', 'Welcome email').should('be.visible');
		cy.get('button[aria-label="Row actions"]').should('not.exist');
		cy.visit('/email/editTemplate?id=1');
		cy.location('pathname').should('eq', '/not_authorized');
	});

	it('requires a view grant even when the account has an edit grant', () => {
		signIn(fixtures.emailEditOnly.email, '/email/editTemplate?id=1');
		cy.location('pathname').should('eq', '/not_authorized');
	});

	it('opens the existing template editor with view and edit grants', () => {
		signIn(fixtures.emailEditor.email, '/email/templatesList');
		cy.contains('td', 'Welcome email').should('be.visible');
		cy.get('button[aria-label="Row actions"]').click();
		cy.contains('button', /^Edit$/).click();
		cy.location('pathname').should('eq', '/email/editTemplate');
		cy.contains('Welcome email').should('be.visible');
		cy.get('[contenteditable="true"]').should(
			'contain.text',
			'Thanks for joining.'
		);
		cy.contains('button', 'Save changes').should('be.enabled').click();
		cy.contains('[role="dialog"]', 'Template name').should('be.visible');
	});

	it('opens the new template editor with a create grant alone', () => {
		signIn(fixtures.emailCreator.email, '/email/contentEditor');
		cy.location('pathname').should('eq', '/email/contentEditor');
		cy.get('[contenteditable="true"]').type('A new email template.');
		cy.contains('button', 'Save changes').should('be.enabled').click();
		cy.contains('[role="dialog"]', 'Template name').should('be.visible');
		cy.visit('/email/templatesList');
		cy.location('pathname').should('eq', '/not_authorized');
	});

	it('uses the denied page for a signed-in account without the route grant', () => {
		signIn(fixtures.user.email, '/settings/permissions');
		cy.location('pathname').should('eq', '/not_authorized');
		cy.contains('h1', 'Access denied').should('be.visible');
		cy.request({ url: '/api/backend/permissions', failOnStatusCode: false })
			.its('status')
			.should('eq', 403);
	});

	it('sends a revoked session back to sign-in after a protected request returns 401', () => {
		signIn('revoked@example.test', '/settings/user');
		cy.location('pathname').should('eq', '/auth/signin');
		cy.location('search').should('contain', 'expired=1');
		cy.request('/api/auth/session')
			.its('body')
			.should('not.have.property', 'user');
	});

	it('keeps the session when a protected action returns 403', () => {
		cy.intercept('GET', '/api/backend/users', {
			statusCode: 403,
			body: { status: 403 },
		});
		signIn(fixtures.admin.email, '/settings/user');
		cy.location('pathname').should('eq', '/not_authorized');
		cy.request('/api/auth/session')
			.its('body.user.email')
			.should('eq', fixtures.admin.email);
	});
});
