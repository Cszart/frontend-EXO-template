import type { ReactNode, SyntheticEvent } from 'react';
import type {
	FieldPath,
	FieldValues,
	RegisterOptions,
	UseFormRegister,
	UseFormSetValue,
} from 'react-hook-form';

export interface InputProps<T extends FieldValues = FieldValues> {
	name: FieldPath<T>;
	id?: string;
	onChangeCustom?: (e: SyntheticEvent) => void;
	isLogin?: boolean;
	title?: string;
	classNameInput?: string;
	className?: string;
	register: UseFormRegister<T>;
	customPlaceholder?: string;
	rules?: RegisterOptions<T>;
	isDirty?: boolean;
	iconRight?: ReactNode;
	iconLeft?: ReactNode;
	setValueInput?: UseFormSetValue<T>;
	labelVisible?: boolean;
	primary?: boolean;
	rightClick?: () => void;
	rightLabel?: string;
	leftClick?: () => void;
	error?: { message?: unknown };
}
