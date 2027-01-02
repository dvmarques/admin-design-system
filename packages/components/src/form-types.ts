export type AdsFormSize = 'sm' | 'md' | 'lg';
export type AdsValidationState = 'default' | 'success' | 'error';

export interface AdsFormControlBase {
	className?: string;
	validationState?: AdsValidationState;
}
