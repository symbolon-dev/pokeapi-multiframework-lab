import { describe, expect, it } from 'vitest';
import { toParamTuples } from '../../server/utils/query-params';

describe('toParamTuples', () => {
    it('preserves repeated query values', () => {
        expect(toParamTuples('types', ['fire', 'flying'])).toEqual([
            ['types', 'fire'],
            ['types', 'flying'],
        ]);
    });

    it('serializes scalar query values', () => {
        expect(toParamTuples('generation', 1)).toEqual([
            ['generation', '1'],
        ]);
        expect(toParamTuples('sort', 'name')).toEqual([
            ['sort', 'name'],
        ]);
    });

    it('omits empty query values', () => {
        expect(toParamTuples('name', undefined)).toEqual([]);
        expect(toParamTuples('name', '')).toEqual([]);
    });
});
