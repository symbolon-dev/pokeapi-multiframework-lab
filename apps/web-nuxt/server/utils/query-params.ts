export function toParamTuples(key: string, value: unknown): [string, string][] {
    if (Array.isArray(value)) {
        return value.map(v => [
            key,
            String(v),
        ]);
    }
    if (value !== undefined && value !== '') {
        return [
            [
                key,
                String(value),
            ],
        ];
    }
    return [];
}
