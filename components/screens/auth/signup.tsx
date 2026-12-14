import type { JSX } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { ApiError } from 'api_services/axiosClientConfig';
import { registerAccount } from 'api_services/auth';
import { Button, Typography } from 'components/common';
import { Input, InputEmail, InputPassword } from 'components/form';
import { LayoutLogin } from 'components/layout';
import { brand } from 'const';
import type { SignUpPayload } from 'interfaces/auth';
import { signInDestination } from 'auth/returnTo';
import { submitCredentials } from 'auth/signIn';

export function SignUpScreen({
	callbackUrl,
}: {
	callbackUrl: string;
}): JSX.Element {
	const {
		register,
		handleSubmit,
		setError,
		formState: { errors, isSubmitting },
	} = useForm<SignUpPayload>();

	async function submit(data: SignUpPayload): Promise<void> {
		const email = data.email.trim();
		try {
			await registerAccount({
				email,
				password: data.password,
				name: data.name.trim(),
				username: data.username.trim(),
				image: brand.defaultAvatar,
			});
		} catch (error) {
			const status = error instanceof ApiError ? error.status : undefined;
			const message =
				status === 409
					? 'An account already uses that email. Try signing in.'
					: status === 400
						? 'Check the information you entered and try again.'
						: 'Sign-up is unavailable. Please try again.';
			setError('root', { message });
			return;
		}

		try {
			await submitCredentials({ email, password: data.password }, callbackUrl);
		} catch {
			window.location.assign(signInDestination(callbackUrl, 'registered'));
		}
	}

	return (
		<LayoutLogin>
			<form
				className="w-full space-y-4"
				onSubmit={handleSubmit(submit)}
				noValidate
			>
				<Typography
					type="custom-h1"
					className="text-center text-2xl font-semibold"
				>
					Sign Up
				</Typography>
				{errors.root?.message && (
					<p role="alert" className="text-sm text-red-600">
						{errors.root.message}
					</p>
				)}
				<InputEmail
					name="email"
					title="Email"
					autoComplete="username"
					register={register}
					rules={{
						required: 'Enter your email address.',
						maxLength: { value: 255, message: 'Enter at most 255 characters.' },
					}}
					error={errors.email}
				/>
				<Input
					name="name"
					title="Name"
					autoComplete="name"
					register={register}
					rules={{
						validate: (value) => !!value?.trim() || 'Enter your name.',
						maxLength: { value: 255, message: 'Enter at most 255 characters.' },
					}}
					error={errors.name}
				/>
				<Input
					name="username"
					title="Username"
					register={register}
					rules={{
						validate: (value) => !!value?.trim() || 'Enter a username.',
						maxLength: { value: 255, message: 'Enter at most 255 characters.' },
					}}
					error={errors.username}
				/>
				<p id="signup-password-help" className="text-xs text-dark-80">
					Use at least 8 characters.
				</p>
				<InputPassword
					name="password"
					title="Password"
					autoComplete="new-password"
					aria-describedby="signup-password-help"
					register={register}
					rules={{
						required: 'Enter a password.',
						minLength: { value: 8, message: 'Use at least 8 characters.' },
						validate: (value) =>
							typeof value !== 'string' ||
							new TextEncoder().encode(value).length <= 72 ||
							'Use a shorter password (72 bytes maximum).',
					}}
					error={errors.password}
				/>
				<Button
					type="submit"
					size="full"
					decoration="fill"
					label="Sign up"
					loading={isSubmitting}
					disabled={isSubmitting}
				/>
				<p className="text-sm">
					Already have an account?{' '}
					<Link
						className="text-blue hover:underline"
						href={signInDestination(callbackUrl)}
					>
						Sign in
					</Link>
				</p>
			</form>
		</LayoutLogin>
	);
}
