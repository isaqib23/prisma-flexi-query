import { Sorting, SortDirection } from '../decorators/sorting.decorator';

/**
 * Prisma orderBy type - can be a single object or array of objects
 */
export type PrismaOrderBy = Record<string, SortDirection | Record<string, SortDirection>>;

/**
 * Converts a Sorting object to Prisma orderBy format
 * @param sort - The Sorting object containing property and direction
 * @returns An object suitable for Prisma's orderBy option
 *
 * @example
 * // Simple sorting
 * applySorting({ property: 'name', direction: 'asc' })
 * // Returns: { name: 'asc' }
 *
 * @example
 * // Relation sorting
 * applySorting({ property: 'name', direction: 'asc', relation: 'profile' })
 * // Returns: { profile: { name: 'asc' } }
 *
 * @example
 * // Usage in Prisma query
 * const orderBy = applySorting(sort);
 * const users = await prisma.user.findMany({ orderBy });
 */
export function applySorting(
  sort: Sorting | null | undefined
): PrismaOrderBy | undefined {
  if (!sort) {
    return undefined;
  }

  const direction = sort.direction;

  // If sort has a relation, create nested orderBy
  if (sort.relation) {
    return {
      [sort.relation]: {
        [sort.property]: direction,
      },
    };
  }

  // Simple property sorting
  return { [sort.property]: direction };
}

/**
 * Converts multiple Sorting objects to Prisma orderBy array format
 * @param sorts - Array of Sorting objects
 * @returns An array suitable for Prisma's orderBy option
 *
 * @example
 * applySortingMultiple([
 *   { property: 'name', direction: 'asc' },
 *   { property: 'createdAt', direction: 'desc' }
 * ])
 * // Returns: [{ name: 'asc' }, { createdAt: 'desc' }]
 */
export function applySortingMultiple(
  sorts: Sorting[] | null | undefined
): PrismaOrderBy[] | undefined {
  if (!sorts || sorts.length === 0) {
    return undefined;
  }

  return sorts
    .map((sort) => applySorting(sort))
    .filter((orderBy): orderBy is PrismaOrderBy => orderBy !== undefined);
}
