import { useId } from 'react';
import type { InputHTMLAttributes, JSX } from 'react';
import type { FieldValues } from 'react-hook-form';
import clsx from 'clsx';
import type { InputProps } from 'interfaces/components/inputProps';
import type { CypressI } from 'interfaces/cypress';

export type FormInputProps<T extends FieldValues> = InputProps<T> &
	CypressI &
	InputHTMLAttributes<HTMLInputElement>;

export function Input<T extends FieldValues>({
	id,
	dataCY,
	name,
	title,
	register,
	rules,
	iconRight,
	iconLeft,
	rightClick,
	rightLabel,
	leftClick,
	customPlaceholder,
	onChangeCustom,
	error,
	className,
	classNameInput,
	onChange,
	onBlur,
	...props
}: FormInputProps<T>): JSX.Element {
	const generatedId = useId();
	const inputId = id ?? generatedId;
	const errorId = `${inputId}-error`;
	const field = register(name, rules);
	const errorMessage =
		typeof error?.message === 'string' ? error.message : undefined;
	const describedBy =
		[props['aria-describedby'], errorMessage && errorId]
			.filter(Boolean)
			.join(' ') || undefined;

	return (
		<div className={clsx('flex flex-col', className)}>
			{title && (
				<label
					htmlFor={inputId}
					className={clsx(
						'text-xs',
						error ? 'text-status-error-solid' : 'text-dark-80'
					)}
				>
					{title}
				</label>
			)}
			<div className="relative">
				<input
					{...props}
					{...field}
					id={inputId}
					data-cy={dataCY}
					placeholder={props.placeholder ?? customPlaceholder}
					aria-invalid={error ? true : props['aria-invalid']}
					aria-describedby={describedBy}
					className={clsx(
						'w-full rounded-lg border bg-transparent py-3 text-xs font-sans placeholder-dark-40',
						'focus:ring-2 focus:ring-offset-transparent disabled:cursor-not-allowed disabled:bg-dark-10',
						error
							? 'border-status-error-solid text-status-error-solid focus:ring-status-error-solid'
							: 'text-dark-80 focus:ring-dark-80',
						iconLeft ? 'pl-14' : 'pl-4',
						iconRight ? 'pr-12' : 'pr-4',
						classNameInput
					)}
					onChange={(event) => {
						void field.onChange(event);
						onChangeCustom?.(event);
						onChange?.(event);
					}}
					onBlur={(event) => {
						void field.onBlur(event);
						onBlur?.(event);
					}}
				/>
				{iconLeft && (
					<div
						onClick={leftClick}
						className="absolute left-4 top-1/2 -translate-y-1/2"
					>
						{iconLeft}
					</div>
				)}
				{iconRight &&
					(rightClick ? (
						<button
							type="button"
							onClick={rightClick}
							aria-label={rightLabel}
							aria-controls={inputId}
							className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 focus-visible:ring-2"
						>
							{iconRight}
						</button>
					) : (
						<span className="absolute right-3 top-1/2 -translate-y-1/2">
							{iconRight}
						</span>
					))}
			</div>
			{errorMessage && (
				<span id={errorId} role="alert" className="mt-1 text-xs text-red-600">
					{errorMessage}
				</span>
			)}
		</div>
	);
}
