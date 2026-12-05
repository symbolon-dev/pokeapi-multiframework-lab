import type { PokemonPage } from '@repo/types/pokemon';
import { toParamTuples } from '../utils/query-params';

type QueryEvent = {
    url?: string;
    path?: string;
    req?: { url?: string };
    node?: { req?: { url?: string } };
};

function getEventQuery(event: unknown): Record<string, string | string[]> {
    const source = event as QueryEvent;
    const requestUrl = source.url
        ?? source.req?.url
        ?? source.node?.req?.url
        ?? source.path
        ?? '';
    const queryIndex = requestUrl.indexOf('?');
    const search = queryIndex === -1
        ? ''
        : requestUrl.slice(queryIndex + 1);

    const query: Record<string, string | string[]> = {};
    for (const [key, value] of new URLSearchParams(search)) {
        const existing = query[key];
        if (existing === undefined) {
            query[key] = value;
        }
        else if (Array.isArray(existing)) {
            existing.push(value);
        }
        else {
            query[key] = [existing, value];
        }
    }
    return query;
}

export default defineEventHandler(async (event) => {
    try {
        const apiBaseUrl = useRuntimeConfig(event).apiBaseUrl;
        const query = getEventQuery(event);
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
