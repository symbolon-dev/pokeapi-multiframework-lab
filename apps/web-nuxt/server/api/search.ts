import type { PokemonPage } from '@repo/types';
import { toParamTuples } from '../utils/query-params';

export default defineEventHandler(async (event) => {
    try {
        const apiBaseUrl = useRuntimeConfig(event).apiBaseUrl;
        const query = getQuery(event);
        const params = new URLSearchParams(
            Object.entries(query).flatMap(([key, value]) => toParamTuples(key, value)),
        );
        return await $fetch<PokemonPage>(`${apiBaseUrl}/api/pokemon?${params.toString()}`);
    }
    catch (error: unknown) {
        const err = error as { statusCode?: number; status?: number; statusMessage?: string; message?: string };
        const status = err?.statusCode ?? err?.status ?? 500;
        const message = err?.statusMessage ?? err?.message ?? 'Internal Server Error';
        throw createError({
            statusCode: status,
            statusMessage: message,
        });
    }
});
