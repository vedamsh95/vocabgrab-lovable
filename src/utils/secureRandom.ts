export const secureRandom = (): number => {
    const array = new Uint32Array(1);
    crypto.getRandomValues(array);
    return array[0] / (0xFFFFFFFF + 1);
};

export const getRandomInt = (min: number, max: number): number => {
    // Simple implementation utilizing secureRandom
    return Math.floor(secureRandom() * (max - min)) + min;
};

export const getRandomElement = <T>(array: T[]): T | undefined => {
    if (array.length === 0) return undefined;
    const index = Math.floor(secureRandom() * array.length);
    return array[index];
};

export const shuffleArray = <T>(array: T[]): T[] => {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
        const j = Math.floor(secureRandom() * (i + 1));
        [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
};

export const generateUUID = (): string => {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
        return crypto.randomUUID();
    }
    // Fallback for older environments if necessary, strictly using crypto.getRandomValues
    return ([1e7] as any + -1e3 + -4e3 + -8e3 + -1e11).replace(/[018]/g, (c: any) =>
        (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & 15) >> c / 4).toString(16)
    );
};
