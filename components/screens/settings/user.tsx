import { useEffect, useState } from 'react';
import type { FormEvent, JSX } from 'react';
import { useForm } from 'react-hook-form';
import { useSession } from 'next-auth/react';
import { toast } from 'sonner';
import { ApiError, rolesService, userService } from 'api_services';
import { access, canAccess } from 'auth/accessPolicy';
import { brand } from 'const';
import Roles from 'const/role';
import { Layout } from 'components/layout';
import SimpleTable from 'components/common/tables/simpleTable';
import { Input, InputEmail } from 'components/form';
import { Button } from 'components/common';
import { DeleteModalContent } from 'components/modals';
import useModal from 'hooks/useModal';
import type { RoleI, UserI, UserProfile, RowOptions } from 'interfaces';

export default function UsersScreen(): JSX.Element {
	const { data: session, update: updateSession } = useSession();
	const actor = session?.user;
	const canAssignRoles = canAccess(actor, access.users.assignRoles);
	const [users, setUsers] = useState<UserI[]>();
	const [loadError, setLoadError] = useState(false);
	const [selectedId, setSelectedId] = useState<number>();
	const [roleCatalog, setRoleCatalog] = useState<RoleI[]>([]);
	const [roleId, setRoleId] = useState('');
	const [rolesLoading, setRolesLoading] = useState(false);
	const [busy, setBusy] = useState(false);
	const profileDialog = useModal();
	const deleteDialog = useModal();
	const roleDialog = useModal();
	const {
		register,
		reset,
		handleSubmit,
		formState: { errors },
	} = useForm<UserProfile>();
	const selected = users?.find((user) => user.id === selectedId);

	useEffect(() => {
		let active = true;
		userService
			.getAll()
			.then(({ data }) => {
				if (active) setUsers(data);
			})
			.catch(() => {
				if (active) setLoadError(true);
			});
		return () => {
			active = false;
		};
	}, []);

	function allowedProfileAction(
		user: UserI,
		action: 'edit' | 'delete'
	): boolean {
		const targetIsAdmin = user.roles.some(
			({ role }) => role.trim().toLowerCase() === Roles.ADMIN
		);
		return (
			canAccess(actor, access.users[action]) &&
			(!targetIsAdmin || canAssignRoles)
		);
	}

	function openProfile(user?: UserI): void {
		setSelectedId(user?.id);
		reset(
			user
				? {
						name: user.name,
						email: user.email,
						username: user.username,
						image: user.image,
					}
				: { name: '', email: '', username: '', image: '' }
		);
		profileDialog.show();
	}

	async function saveProfile(form: UserProfile): Promise<void> {
		if (
			selected
				? !allowedProfileAction(selected, 'edit')
				: !canAccess(actor, access.users.create)
		)
			return;
		setBusy(true);
		const profile = {
			name: form.name.trim(),
			email: form.email.trim(),
			username: form.username.trim(),
			image: form.image?.trim() || brand.defaultAvatar,
		};

		try {
			const { data, message } = selected
				? await userService.update(selected.id, profile)
				: await userService.create(profile);
			setUsers((current = []) =>
				selected
					? current.map((user) => (user.id === data.id ? data : user))
					: [data, ...current]
			);
			profileDialog.hide();
			toast.success(message);
		} catch (error) {
			toast.error(
				error instanceof ApiError && error.status === 409
					? 'That email address is already in use.'
					: 'Could not save the profile.'
			);
		} finally {
			setBusy(false);
		}
	}

	async function deleteUser(): Promise<void> {
		if (!selected || !allowedProfileAction(selected, 'delete')) return;
		setBusy(true);
		try {
			const { message } = await userService.delete(selected.id);
			setUsers((current) => current?.filter(({ id }) => id !== selected.id));
			deleteDialog.hide();
			toast.success(message);
		} catch {
			toast.error('Could not delete the user.');
		} finally {
			setBusy(false);
		}
	}

	async function openRoles(user: UserI): Promise<void> {
		setSelectedId(user.id);
		setRoleId('');
		setRoleCatalog([]);
		setRolesLoading(true);
		roleDialog.show();
		try {
			setRoleCatalog((await rolesService.getAll()).data);
		} catch {
			toast.error('Could not load the role catalog.');
		} finally {
			setRolesLoading(false);
		}
	}

	async function changeRole(id: number, assign: boolean): Promise<void> {
		if (!selected || !id || !canAssignRoles) return;
		setBusy(true);
		try {
			const { data, message } = assign
				? await userService.assignRole(selected.id, id)
				: await userService.removeRole(selected.id, id);
			setUsers((current) =>
				current?.map((user) => (user.id === data.id ? data : user))
			);
			setRoleId('');
			toast.success(message);
			if (data.id === actor?.id) void updateSession({}).catch(() => undefined);
		} catch {
			toast.error('Could not save the role assignment.');
		} finally {
			setBusy(false);
		}
	}

	function rowActions(user: UserI): RowOptions<UserI>[] {
		const actions: RowOptions<UserI>[] = [];
		if (allowedProfileAction(user, 'edit')) {
			actions.push({
				name: 'edit',
				label: 'Edit',
				onClick: () => openProfile(user),
			});
		}
		if (canAssignRoles) {
			actions.push({
				name: 'roles',
				label: 'Manage roles',
				onClick: () => {
					void openRoles(user);
				},
			});
		}
		if (allowedProfileAction(user, 'delete')) {
			actions.push({
				name: 'delete',
				label: 'Delete',
				onClick: () => {
					setSelectedId(user.id);
					deleteDialog.show();
				},
			});
		}
		return actions;
	}

	const unassigned = roleCatalog.filter(
		({ id }) => !selected?.roles.some((role) => role.id === id)
	);
	return (
		<Layout
			title="Users Management"
			buttonTitle={users ? 'Create a User' : undefined}
			onClickButton={() => openProfile()}
			actionAccess={access.users.create}
		>
			{loadError ? (
				<p role="alert">Could not load users. Reload the page to try again.</p>
			) : (
				<SimpleTable<UserI>
					dataCY="users-table"
					columns={[
						{ header: 'Name', content: (user) => <p>{user.name}</p> },
						{ header: 'Username', content: (user) => <p>{user.username}</p> },
						{ header: 'Email', content: (user) => <p>{user.email}</p> },
						{
							header: 'Roles',
							content: (user) => (
								<p>{user.roles.map(({ role }) => role).join(', ') || 'None'}</p>
							),
						},
						{
							header: 'Permissions',
							content: (user) => (
								<p>{user.effectivePermissions.join(', ') || 'None'}</p>
							),
						},
					]}
					rows={users}
					rowActions={rowActions}
				/>
			)}

			{(selected
				? allowedProfileAction(selected, 'edit')
				: canAccess(actor, access.users.create)) && (
				<profileDialog.Modal title={selected ? 'Edit User' : 'Create a User'}>
					<form
						className="mt-4 space-y-4"
						onSubmit={handleSubmit(saveProfile)}
						noValidate
					>
						<Input
							name="name"
							title="Name"
							register={register}
							rules={{ required: 'Enter a name.' }}
							error={errors.name}
						/>
						<InputEmail
							name="email"
							title="Email"
							register={register}
							rules={{ required: 'Enter an email address.' }}
							error={errors.email}
						/>
						<Input
							name="username"
							title="Username"
							register={register}
							rules={{ required: 'Enter a username.' }}
							error={errors.username}
						/>
						<Input
							name="image"
							title="Image URL (optional)"
							register={register}
						/>
						<div className="mt-6 flex justify-end gap-2">
							<Button
								label="Cancel"
								decoration="line-primary"
								size="fit"
								onClick={profileDialog.hide}
								disabled={busy}
							/>
							<Button
								label="Save"
								type="submit"
								decoration="fill"
								size="fit"
								loading={busy}
								disabled={busy}
							/>
						</div>
					</form>
				</profileDialog.Modal>
			)}

			{selected && canAssignRoles && (
				<roleDialog.Modal title={`Roles for ${selected.name}`}>
					<div className="mt-4 space-y-4">
						{selected.roles.length === 0 && <p>No roles assigned.</p>}
						{selected.roles.length > 0 && (
							<ul className="space-y-2">
								{selected.roles.map((role) => (
									<li
										key={role.id}
										className="flex items-center justify-between gap-4"
									>
										<span>{role.role}</span>
										<button
											type="button"
											className="text-blue underline"
											disabled={busy}
											onClick={() => {
												void changeRole(role.id, false);
											}}
										>
											Remove {role.role}
										</button>
									</li>
								))}
							</ul>
						)}
						{rolesLoading && <p role="status">Loading roles…</p>}
						{unassigned.length > 0 && (
							<form
								className="space-y-2"
								onSubmit={(event: FormEvent) => {
									event.preventDefault();
									void changeRole(Number(roleId), true);
								}}
							>
								<label htmlFor="assigned-role" className="block text-sm">
									Add a role
								</label>
								<select
									id="assigned-role"
									className="w-full rounded border p-2"
									value={roleId}
									onChange={(event) => setRoleId(event.target.value)}
								>
									<option value="">Choose a role</option>
									{unassigned.map((role) => (
										<option key={role.id} value={role.id}>
											{role.role}
										</option>
									))}
								</select>
								<Button
									label="Assign role"
									type="submit"
									size="fit"
									decoration="fill"
									disabled={!roleId || busy}
									loading={busy}
								/>
							</form>
						)}
					</div>
				</roleDialog.Modal>
			)}

			{selected && allowedProfileAction(selected, 'delete') && (
				<deleteDialog.Modal title="Delete User">
					<DeleteModalContent
						type="user"
						isLoading={busy}
						onClickCancel={deleteDialog.hide}
						onClickSave={deleteUser}
					/>
				</deleteDialog.Modal>
			)}
		</Layout>
	);
}
