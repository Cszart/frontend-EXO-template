import type { JSX } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { Button, Typography } from 'components/common';
import { InputEmail, InputPassword } from 'components/form';
import { LayoutLogin } from 'components/layout';
import AppRoutes from 'const/routes';
import type { LoginPayload } from 'interfaces/auth';
import { signInError, submitCredentials } from 'auth/signIn';

export interface SignInProps {
	callbackUrl: string;
	initialError?: string;
	notice?: string;
}

export function SignInScreen({
	callbackUrl,
	initialError,
	notice,
}: SignInProps): JSX.Element {
	const {
		register,
		handleSubmit,
		setError,
		formState: { errors, isSubmitting, isSubmitted },
	} = useForm<LoginPayload>();

	async function submit(data: LoginPayload): Promise<void> {
		try {
			await submitCredentials(
				{ ...data, email: data.email.trim() },
				callbackUrl
			);
		} catch (error) {
			setError('root', {
				message:
					error instanceof Error ? error.message : signInError(undefined),
			});
		}
	}

	const errorMessage = errors.root?.message ?? (!isSubmitted && initialError);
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
					Sign In
				</Typography>
				{notice && (
					<p role="status" className="text-sm">
						{notice}
					</p>
				)}
				{errorMessage && (
					<p role="alert" className="text-sm text-red-600">
						{errorMessage}
					</p>
				)}

				<InputEmail
					dataCY="email"
					name="email"
					title="Email"
					autoComplete="username"
					register={register}
					rules={{ required: 'Enter your email address.' }}
					error={errors.email}
				/>
				<InputPassword
					dataCY="password"
					name="password"
					title="Password"
					autoComplete="current-password"
					register={register}
					rules={{ required: 'Enter your password.' }}
					error={errors.password}
				/>
				<Button
					dataCY="signin"
					type="submit"
					size="full"
					decoration="fill"
					label="Sign in"
					loading={isSubmitting}
					disabled={isSubmitting}
				/>
				<p className="text-sm">
					Don&apos;t have an account?{' '}
					<Link
						className="text-blue hover:underline"
						href={{ pathname: AppRoutes.AUTH_SIGN_UP, query: { callbackUrl } }}
					>
						Sign up
					</Link>
				</p>
			</form>
		</LayoutLogin>
	);
}
