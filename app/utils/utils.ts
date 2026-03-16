export const parseNumber = (value: string) => {
    const str = value.trim();
    if (str === "")
        return null;
    const n = Number(str);
    return Number.isFinite(n) ? n : null;
}