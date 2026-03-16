'use client';
import Input, {InputValidationResult} from "@/app/components/input";
import {useCallback, useMemo, useState} from "react";
import Head from "next/head";

enum Gender {
    MALE,
    FEMALE
}

enum CalculationKoefficient {
    MINIMUM,
    LOW,
    MEDIUM,
    HIGH,
    VERY_HIGH
}

export default function Home() {

    const koefficientMap = {
        [CalculationKoefficient.MINIMUM]: 1.2,
        [CalculationKoefficient.LOW]: 1.375,
        [CalculationKoefficient.MEDIUM]: 1.55,
        [CalculationKoefficient.HIGH]: 1.7,
        [CalculationKoefficient.VERY_HIGH]: 1.9,
    };

    const GenderFormulas = {
        [Gender.MALE]: () => (66.5 + 13.75 * weight + 5.003 * height - 6.775 * age),
        [Gender.FEMALE]: () => (655.1 + 9.563 * weight + 1.85 * height - 4.676 * age)
    };

    const [selectedKoeff, setKoeff] = useState<CalculationKoefficient>(CalculationKoefficient.MINIMUM);

    const [selectedGender, setSelectedGender] = useState<Gender>(Gender.MALE);

    const defaultResultState = useMemo(() => ({
        dailyVolume: 0,
        dailyVolumeToEat: 0
    }), []);

    const [calculationResult, setCalculationResult] = useState(defaultResultState);

    const defaultState = useMemo(() => ({
        age: 0,
        weight: 0,
        height: 0
    }), []);

    const [formState, setState] = useState(defaultState);

    const {age, weight, height} = formState;

    const [validationResults, setValidationResults] = useState<Record<string, InputValidationResult>>({});

    const changeValidationResult = useCallback(
        (name: string) => (validation: InputValidationResult) => {
            setValidationResults((prevState) => {
                return prevState[name]?.isSuccess === validation.isSuccess &&
                prevState[name]?.error === validation.error &&
                prevState[name]?.value === validation.value
                    ? prevState : {...prevState, [name]: validation};
            });
            setState((prevState) => ({
                ...prevState, [name]: validation.value
            }));
        }, []
    );

    const validationHandlers = useMemo(
        () => ({
            age: changeValidationResult("age"),
            height: changeValidationResult("height"),
            weight: changeValidationResult("weight"),
        }),
        [changeValidationResult]
    );

    const resetAll = () => {
        setState(defaultState);
        setCalculationResult(defaultResultState);
    };

    const hasErrors = Object.values(validationResults).some((result) => !result.isSuccess);

    const calculate = () => {
        const dailyVolume = GenderFormulas[selectedGender]();
        const dailyVolumeToEat = dailyVolume * koefficientMap[selectedKoeff];

        setCalculationResult({
            dailyVolume,
            dailyVolumeToEat
        });

    }

    return (
        <>
            <Head>
                <title>Счетчик калорий</title>
            </Head>
            <div className="bg">
                <div className="bg__overlay"></div>
                <picture className="bg__img">
                    <source srcSet="/assets/images/bg.webp" type="image/webp"/>
                    <img src="/assets/images/bg.jpeg" alt="Фоновое изображение"/></picture>
            </div>
            <div className="counter"><h1 className="counter__title h1">Счетчик калорий</h1>
                <div className="counter__body wrapper">
                    <form className="form">
                        <fieldset className="form__group">
                            <legend className="form__legend h2">Пол</legend>
                            <div className="form__btn-radios">
                                <div className="form__btn-radio"><input type="radio" id="male" name="gender"
                                                                        value="male"
                                                                        checked={selectedGender === Gender.MALE}
                                                                        onClick={() => setSelectedGender(Gender.MALE)}
                                /> <label
                                    htmlFor="male">Мужской</label>
                                </div>
                                <div className="form__btn-radio"><input type="radio" id="female" name="gender"
                                                                        value="female"
                                                                        checked={selectedGender === Gender.FEMALE}
                                                                        onClick={() => setSelectedGender(Gender.FEMALE)}/>
                                    <label
                                        htmlFor="female">Женский</label></div>
                            </div>
                        </fieldset>
                        <fieldset className="form__group form__row">
                            <legend className="visually-hidden">Параметры человека</legend>
                            <Input label="Возраст"
                                   name="age"
                                   unitMeasure="лет"
                                   type="number"
                                   value={age}
                                   min={0}
                                   max={150}
                                   onValidationChange={validationHandlers.age}
                            />
                            <Input label="Рост"
                                   name="height"
                                   unitMeasure="см"
                                   type="number"
                                   value={height}
                                   min={0}
                                   onValidationChange={validationHandlers.height}
                            />
                            <Input label="Вес"
                                   name="weight"
                                   unitMeasure="кг"
                                   type="number"
                                   value={weight}
                                   min={0}
                                   onValidationChange={validationHandlers.weight}
                            />
                            <span
                                className="form__error">{
                                Object.entries(validationResults)
                                    .filter(([, validation]) => !validation.isSuccess)
                                    .map(([, validation]) => <>{validation.error}<br/></>)
                            }</span>
                        </fieldset>
                        <fieldset className="form__group">
                            <legend className="form__legend h2">Физическая активность</legend>
                            <div className="form__radio"><input type="radio" name="activity" id="min"
                                                                checked={selectedKoeff == CalculationKoefficient.MINIMUM}
                                                                onClick={() => setKoeff(CalculationKoefficient.MINIMUM)}/>
                                <label
                                    className="text" htmlFor="min">Минимальная <span className="text-light">Сидячая работа, отсутствие физических нагрузок</span></label>
                            </div>
                            <div className="form__radio"><input type="radio" name="activity" id="low"
                                                                checked={selectedKoeff == CalculationKoefficient.LOW}
                                                                onClick={() => setKoeff(CalculationKoefficient.LOW)}/>
                                <label
                                    className="text"
                                    htmlFor="low">Низкая
                                    <span
                                        className="text-light">Редкие, нерегулярные тренировки, активность в быту</span></label>
                            </div>
                            <div className="form__radio"><input type="radio" name="activity" id="mid"
                                                                checked={selectedKoeff == CalculationKoefficient.MEDIUM}
                                                                onClick={() => setKoeff(CalculationKoefficient.MEDIUM)}/>
                                <label
                                    className="text"
                                    htmlFor="mid">Средняя
                                    <span className="text-light">Тренировки 3-5 раз в неделю</span></label></div>
                            <div className="form__radio"><input type="radio" name="activity" id="high"
                                                                checked={selectedKoeff == CalculationKoefficient.HIGH}
                                                                onClick={() => setKoeff(CalculationKoefficient.HIGH)}/>
                                <label
                                    className="text"
                                    htmlFor="high">Высокая
                                    <span className="text-light">Тренировки 6-7 раз в неделю</span></label></div>
                            <div className="form__radio"><input type="radio" name="activity" id="very-high"
                                                                checked={selectedKoeff == CalculationKoefficient.VERY_HIGH}
                                                                onClick={() => setKoeff(CalculationKoefficient.VERY_HIGH)}/>
                                <label
                                    className="text"
                                    htmlFor="very-high">Очень
                                    высокая <span
                                        className="text-light">Больше 6 тренировок в неделю и физическая работа</span></label>
                            </div>
                        </fieldset>
                        <div className="form__btns">
                            <button className="form__submit btn"
                                    type="button"
                                    disabled={hasErrors}
                                    onClick={calculate}>Рассчитать
                            </button>
                            <button className="form__reset btn btn_transparent" type="reset" onClick={resetAll}>Очистить
                                поля
                            </button>
                        </div>
                    </form>
                </div>
            </div>
            <div className="counter-result counter-result_active wrapper"><h2 className="counter-result__title h2">Ваш
                результат</h2>
                <div className="counter-result__body"><p className="counter-result__text text">Суточная норма
                    - <strong>{Math.ceil(calculationResult.dailyVolume)}&nbsp;ккал</strong>,
                    необходимая организму для нормального функционирования.</p>
                    <p className="counter-result__text text">Для поддержания веса нужно
                        употреблять <strong>{Math.ceil(calculationResult.dailyVolumeToEat)}&nbsp;ккал</strong> в
                        день.
                    </p></div>
            </div>
        </>
    );
}
