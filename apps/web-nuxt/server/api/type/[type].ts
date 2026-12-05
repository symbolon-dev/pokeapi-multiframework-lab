import type { TypeData } from '@repo/types/pokemon';

export default defineEventHandler(async (event) => {
    const apiBaseUrl = useRuntimeConfig(event).apiBaseUrl;
    const type = getRouterParam(event, 'type');
    return $fetch<TypeData>(`${apiBaseUrl}/api/pokemon/types/${type}`);
});
