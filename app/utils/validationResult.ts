export type ValidationResult<T> = {
    isSuccess: boolean;
    value?: T;
    error?: string;
};