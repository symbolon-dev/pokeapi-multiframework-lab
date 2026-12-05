import { z } from '@hono/zod-openapi';

const NameUrlSchema = z.object({
	name: z.string(),
	url: z.string(),
});

export const EvolutionRequirementSchema = z.object({
	trigger: z.string().openapi({ example: 'level-up' }),
	item: NameUrlSchema.optional(),
	minLevel: z.number().optional(),
	location: NameUrlSchema.optional(),
	minHappiness: z.number().optional(),
	minAffection: z.number().optional(),
	timeOfDay: z.string().optional(),
	knownMoveType: NameUrlSchema.optional(),
	minBeauty: z.number().optional(),
	relativePhysicalStats: z.number().optional(),
	needsOverworldRain: z.boolean().optional(),
	turnUpsideDown: z.boolean().optional(),
	gender: z.number().optional(),
	heldItem: NameUrlSchema.optional(),
	knownMove: NameUrlSchema.optional(),
	partySpecies: NameUrlSchema.optional(),
	partyType: NameUrlSchema.optional(),
	tradeSpecies: NameUrlSchema.optional(),
}).openapi({ description: 'Evolution requirements' });

export type EvolutionNode = {
    name: string;
    id: number;
    sprite: string;
    requirement?: z.infer<typeof EvolutionRequirementSchema> | undefined;
    children: EvolutionNode[];
};

export const EvolutionNodeSchema: z.ZodType<EvolutionNode> = z.lazy(() => z.object({
	name: z.string().openapi({ example: 'bulbasaur' }),
	id: z.number().openapi({ example: 1 }),
	sprite: z.string().openapi({ example: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/1.png' }),
	requirement: EvolutionRequirementSchema.optional(),
	children: z.array(EvolutionNodeSchema),
}).openapi({ description: 'Evolution chain node' }));

export const PokemonSchema = z.object({
	id: z.number().openapi({ example: 25 }),
	name: z.string().openapi({ example: 'pikachu' }),
	height: z.number().openapi({ example: 4, description: 'Height in decimeters' }),
	weight: z.number().openapi({ example: 60, description: 'Weight in hectograms' }),
	generation: z.number().openapi({ example: 1 }),
	is_default: z.boolean().openapi({ example: true }),
	types: z.array(z.string()).openapi({ example: ['electric'] }),
	sprites: z.object({
		default: z.string().nullable().openapi({
			example: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png',
		}),
		defaultShiny: z.string().nullable().openapi({
			example: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/25.png',
		}),
		dominantColor: z.string().nullable().openapi({
			example: 'oklch(0.78 0.16 95)',
			description: 'Dominant color extracted from sprite, in CSS oklch() notation',
		}),
	}).openapi({ description: 'Pokemon sprite URLs and dominant color' }),
	evolutions: EvolutionNodeSchema.nullable().openapi({ description: 'Evolution chain as a tree' }),
}).openapi('Pokemon');

export const DamageRelationsSchema = z.object({
	doubleDamageTo: z.array(z.string()).openapi({
		example: ['grass', 'ice', 'bug', 'steel'],
		description: 'Types that take double damage from this type',
	}),
	doubleDamageFrom: z.array(z.string()).openapi({
		example: ['water', 'ground', 'rock'],
		description: 'Types that deal double damage to this type',
	}),
	halfDamageTo: z.array(z.string()).openapi({
		example: ['fire', 'water', 'rock', 'dragon'],
		description: 'Types that take half damage from this type',
	}),
	halfDamageFrom: z.array(z.string()).openapi({
		example: ['fire', 'grass', 'ice', 'bug', 'steel', 'fairy'],
		description: 'Types that deal half damage to this type',
	}),
	noDamageTo: z.array(z.string()).openapi({
		example: [],
		description: 'Types that take no damage from this type',
	}),
	noDamageFrom: z.array(z.string()).openapi({
		example: [],
		description: 'Types that deal no damage to this type',
	}),
}).openapi('DamageRelations');

export const TypeDataSchema = z.object({
	id: z.number().openapi({ example: 10, description: 'Type ID' }),
	name: z.string().openapi({ example: 'fire', description: 'Type name' }),
	damageRelations: DamageRelationsSchema,
}).openapi('TypeData');

export const TypeEffectivenessEntrySchema = z.object({
	type: z.string().openapi({ example: 'water' }),
	multiplier: z.union([z.literal(0), z.literal(0.25), z.literal(0.5), z.literal(1), z.literal(2), z.literal(4)]),
});

export const TypeEffectivenessSchema = z.object({
	immune: z.array(TypeEffectivenessEntrySchema),
	resistant: z.array(TypeEffectivenessEntrySchema),
	normal: z.array(TypeEffectivenessEntrySchema),
	weak: z.array(TypeEffectivenessEntrySchema),
}).openapi('TypeEffectiveness');

export const PokemonPageSchema = z.object({
	count: z.number().openapi({ example: 150, description: 'Total number of Pokemon matching filters' }),
	page: z.number().openapi({ example: 1, description: 'Current page number' }),
	limit: z.number().openapi({ example: 20, description: 'Items per page' }),
	totalPages: z.number().openapi({ example: 8, description: 'Total number of pages' }),
	pokemon: z.array(PokemonSchema).openapi({ description: 'List of Pokemon on this page' }),
}).openapi('PokemonPage');

export const PokemonDetailSchema = PokemonSchema.extend({
	typeEffectiveness: TypeEffectivenessSchema,
}).openapi('PokemonDetail');

export const QueryParamsSchema = z.object({
	search: z.string().optional(),
	types: z.union([z.string(), z.array(z.string())]).optional(),
	generation: z.number().optional(),
	sort: z.enum(['id', 'name']).optional(),
	order: z.enum(['asc', 'desc']).optional(),
});

export const TypesResponseSchema = z.array(z.string()).openapi({
	example: ['electric', 'fire', 'water'],
	description: 'List of all Pokemon types',
});

export const GenerationsResponseSchema = z.array(z.number()).openapi({
	example: [1, 2, 3, 4, 5],
	description: 'List of all Pokemon generations',
});

export type EvolutionRequirement = z.infer<typeof EvolutionRequirementSchema>;
export type Pokemon = z.infer<typeof PokemonSchema>;
export type DamageRelations = z.infer<typeof DamageRelationsSchema>;
export type TypeData = z.infer<typeof TypeDataSchema>;
export type TypeEffectivenessEntry = z.infer<typeof TypeEffectivenessEntrySchema>;
export type TypeEffectiveness = z.infer<typeof TypeEffectivenessSchema>;
export type PokemonPage = z.infer<typeof PokemonPageSchema>;
export type PokemonDetail = z.infer<typeof PokemonDetailSchema>;
export type QueryParams = z.infer<typeof QueryParamsSchema>;
export type TypesResponse = z.infer<typeof TypesResponseSchema>;
export type GenerationsResponse = z.infer<typeof GenerationsResponseSchema>;
