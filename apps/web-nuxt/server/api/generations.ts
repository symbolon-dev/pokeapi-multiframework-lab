import type { GenerationsResponse } from '@repo/types/pokemon';

export default defineEventHandler(async (event) => {
    const apiBaseUrl = useRuntimeConfig(event).apiBaseUrl;
    try {
        return await $fetch<GenerationsResponse>(`${apiBaseUrl}/api/pokemon/generations`);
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
