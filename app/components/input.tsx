import React, {ChangeEvent, FocusEvent, useCallback, useEffect, useMemo, useState} from 'react';
import {parseNumber} from "@/app/utils/utils";
import {ValidationResult} from "@/app/utils/validationResult"

export enum InputValidationResultErrorType {
    NULL_VALUE,
    INCORRECT_VALUE,
    LESS_THEN_MIN_VALUE,
    GREATER_THEN_MAX_VALUE
}

export type InputValidationResult = ValidationResult<number | string> & {
    errorType?: InputValidationResultErrorType
};

type BaseInputProps = {
    name: string;
    label: string;
};

type BaseInputValidation = {
    isSuccess: boolean;
    error?: string;
}

type NumberValidation = BaseInputValidation & {
    value?: number;
};

type TextValidation = BaseInputValidation & {
    value?: string;
};

type NumberInputProps = BaseInputProps & {
    type: "number";
    value: number | "";
    min?: number;
    max?: number;
    onValidationChange?: (result: NumberValidation) => void;
};

type TextInputProps = BaseInputProps & {
    type: "text";
    value: string;
    onValidationChange?: (result: TextValidation) => void;
};

type InputProps = NumberInputProps | TextInputProps;

function Input(props: InputProps & { unitMeasure: string }) {

    const defaultValuesMap: Record<string, string> = {
        'string': '',
        'number': '0',
    };

    const min = props.type === "number" ? props.min : undefined;
    const max = props.type === "number" ? props.max : undefined;

    const [_value, setValue] = useState(props.value ?? '');

    useEffect(() => {
        setValue(props.value ?? '')
    }, [props.value]);

    const validateInputStringValue = useCallback((val: string): InputValidationResult => {

        if (props.type === 'number') {
            if (val == null)
                return {
                    errorType: InputValidationResultErrorType.NULL_VALUE,
                    isSuccess: false,
                    value: undefined,
                    error: `Значение ${props.name} было null.`
                };
            const numValue = parseNumber(val);
            if (numValue == null) {
                return {
                    errorType: InputValidationResultErrorType.INCORRECT_VALUE,
                    isSuccess: false,
                    value: val,
                    error: `Некорректное значение ${props.name}.`
                };
            }
            if (min != null && numValue < min)
                return {
                    errorType: InputValidationResultErrorType.LESS_THEN_MIN_VALUE,
                    isSuccess: false,
                    value: numValue,
                    error: `Значение ${props.name} меньше минимума = ${min}.`
                };
            if (max != null && numValue > max)
                return {
                    errorType: InputValidationResultErrorType.GREATER_THEN_MAX_VALUE,
                    isSuccess: false,
                    value: numValue,
                    error: `Значение ${props.name} больше максимума = ${max}.`
                };
        }
        return {isSuccess: true, value: val};

    }, [props.type, min, props.name, max]);

    const inputChangeHandler = useCallback(
        (e: ChangeEvent<HTMLInputElement>) => setValue(e.target.value),
        []
    );

    const inputBlurHandler = useCallback((e: FocusEvent<HTMLInputElement>) => {
        const val = e.target.value.trim();
        if (props.type === 'number') {
            const numValue = parseNumber(val);
            if (numValue != null) {
                if (min !== undefined && numValue <= min) {
                    return setValue(min);
                } else if (max !== undefined && numValue >= max) {
                    return setValue(max);
                }
            }
        }
        const validationResult = validateInputStringValue(val);
        setValue(validationResult.isSuccess ? val : defaultValuesMap[props.type]);

    }, [props.type, validateInputStringValue, defaultValuesMap, min, max]);

    const validation = useMemo(
        () => validateInputStringValue(_value.toString()),
        [_value, validateInputStringValue]
    );

    useEffect(() => {
        if (props.type === "number") {
            props.onValidationChange?.(validation as NumberValidation);
        } else {
            props.onValidationChange?.(validation as TextValidation);
        }
    }, [validation, props.onValidationChange]);

    return (
        <div className="form__group">
            <label className="form__label h2" htmlFor={props.name}>{props.label}
                <span className="text-light">{props.unitMeasure}</span>
            </label>
            <input className={`form__control ${validation.isSuccess ? '' : 'form__control_error'}`} type={props.type}
                   id={props.name}
                   name={props.name} value={_value}
                   onChange={inputChangeHandler}
                   onBlur={inputBlurHandler}
                   {...(min != null ? {min} : {})}
                   {...(max != null ? {max} : {})}/>
        </div>);
}

export default Input;