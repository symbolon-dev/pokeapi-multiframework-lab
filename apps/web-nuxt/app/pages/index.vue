<script setup lang="ts">
import { X } from '@lucide/vue';
import { usePokemonQuery } from '../composables/usePokemonQuery';
import { usePokemonUrlState } from '../composables/usePokemonUrlState';

const { searchTerm, selectedTypes, generation, sortOrder, hasNonDefaultValues, resetFilters } = usePokemonUrlState();

const listResetKey = computed(() =>
    [
        searchTerm.value,
        selectedTypes.value.join(','),
        generation.value,
        sortOrder.value,
    ].join('|'),
);

// Loaded on the client so the first page render never blocks on a cold API.
// The API warms its cache before listening, so retry long enough to cover that.
const filterRequestOptions = {
    server: false,
    retry: 20,
    retryDelay: 1_000,
};

const { data: generations, error: generationsError, status: generationsStatus, refresh: refreshGenerations } = useFetch<number[]>('/api/generations', filterRequestOptions);
const { data: types, error: typesError, status: typesStatus, refresh: refreshTypes } = useFetch<string[]>('/api/types', filterRequestOptions);

const filtersError = computed(() => generationsError.value ?? typesError.value);
const filtersPending = computed(() =>
    (generationsStatus.value === 'pending' && generations.value == null)
    || (typesStatus.value === 'pending' && types.value == null),
);

function retryFilters() {
    void refreshGenerations();
    void refreshTypes();
}

const { allPokemon, hasNextPage, isFetchingNextPage, fetchNextPage, status, error, refetch: refetchPokemon } = usePokemonQuery(
    searchTerm,
    selectedTypes,
    generation,
    sortOrder,
);
</script>

<template>
    <div class="flex h-svh flex-col overflow-hidden p-2">
        <div class="flex flex-wrap justify-between gap-4 pb-4">
            <PokemonListSearchInput
                v-model="searchTerm"
                class="w-80"
            />

            <div class="flex gap-4">
                <PokemonListGenerationSelect
                    v-model="generation"
                    :generations="generations"
                />

                <PokemonListSortSelect
                    v-model="sortOrder"
                />

                <Button
                    v-if="hasNonDefaultValues"
                    variant="outline"
                    size="icon"
                    @click="resetFilters"
                >
                    <X :size="16" />
                </Button>
            </div>
        </div>

        <ClientOnly>
            <p
                v-if="filtersPending && !filtersError"
                class="pb-4 text-sm text-muted-foreground"
                role="status"
            >
                Loading filters…
            </p>
        </ClientOnly>

        <div
            v-if="filtersError"
            class="
                mb-4 flex flex-wrap items-center justify-between gap-3
                rounded-md border border-destructive/40 bg-destructive/10 px-3
                py-2 text-sm
            "
            role="alert"
        >
            <div class="space-y-1">
                <p class="font-medium">
                    Filters could not be loaded.
                </p>
                <DevOnly>
                    <p class="font-mono text-xs opacity-80">
                        {{ filtersError.message }}
                    </p>
                </DevOnly>
            </div>
            <Button variant="outline" size="sm" @click="retryFilters">
                Retry
            </Button>
        </div>

        <PokemonListTypeFilter
            v-model:selected-types="selectedTypes"
            class="pb-4"
            :types="types"
        />

        <PokemonListVirtualList
            :all-pokemon="allPokemon"
            :reset-key="listResetKey"
            :has-next-page="hasNextPage"
            :is-fetching-next-page="isFetchingNextPage"
            :fetch-next-page="fetchNextPage"
            :is-loading="status === 'pending'"
            :is-error="error != null"
            :is-empty="status === 'success' && allPokemon.length === 0"
            :error-message="error?.message"
            @retry="refetchPokemon"
        />
    </div>
</template>
