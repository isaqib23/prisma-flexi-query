import { Filtering, FilterRule } from '../decorators/filtering.decorator';

/**
 * Prisma where clause type
 */
export type PrismaWhere = Record<string, unknown>;

/**
 * Valid operators for JSON filtering
 */
const JSON_VALID_OPERATORS = ['=', '!=', '>', '>=', '<', '<='];

/**
 * Applies filters to generate Prisma where conditions
 * @param filters - Array of Filtering objects to apply
 * @returns Prisma where object for use in findMany, findFirst, etc.
 *
 * @example
 * const where = applyFilters(filters);
 * const users = await prisma.user.findMany({ where });
 */
export function applyFilters(
  filters: Filtering[] | null | undefined
): PrismaWhere {
  if (!filters || filters.length === 0) {
    return {};
  }

  const andConditions: PrismaWhere[] = [];
  const orConditions: PrismaWhere[] = [];
  let hasOrCondition = false;

  filters.forEach((filter: Filtering) => {
    // Handle OR conditions separately
    if (
      filter.rule === FilterRule.OR_EQUALS ||
      filter.rule === FilterRule.OR_CONTAINS
    ) {
      hasOrCondition = true;
      const orGroup = buildOrCondition(filter);
      if (orGroup.length > 0) {
        orConditions.push({ OR: orGroup });
      }
    } else {
      const condition = buildFilterCondition(filter);
      if (condition) {
        andConditions.push(condition);
      }
    }
  });

  // Combine AND and OR conditions
  if (hasOrCondition && orConditions.length > 0) {
    if (andConditions.length > 0) {
      return {
        AND: [...andConditions, ...orConditions],
      };
    }
    return orConditions.length === 1 ? orConditions[0] : { AND: orConditions };
  }

  if (andConditions.length === 0) {
    return {};
  }

  if (andConditions.length === 1) {
    return andConditions[0];
  }

  return { AND: andConditions };
}

/**
 * Builds a single filter condition for Prisma
 */
function buildFilterCondition(filter: Filtering): PrismaWhere | null {
  const { property, rule, value, relation } = filter;

  let condition: PrismaWhere | null = null;

  switch (rule) {
    case FilterRule.EQUALS:
      condition = { [property]: { equals: parseValue(value) } };
      break;

    case FilterRule.NOT_EQUALS:
      condition = { [property]: { not: parseValue(value) } };
      break;

    case FilterRule.GREATER_THAN:
      condition = { [property]: { gt: parseValue(value) } };
      break;

    case FilterRule.GREATER_THAN_OR_EQUALS:
      condition = { [property]: { gte: parseValue(value) } };
      break;

    case FilterRule.LESS_THAN:
      condition = { [property]: { lt: parseValue(value) } };
      break;

    case FilterRule.LESS_THAN_OR_EQUALS:
      condition = { [property]: { lte: parseValue(value) } };
      break;

    case FilterRule.CONTAINS:
      condition = {
        [property]: { contains: value, mode: 'insensitive' },
      };
      break;

    case FilterRule.STARTS_WITH:
      condition = {
        [property]: { startsWith: value, mode: 'insensitive' },
      };
      break;

    case FilterRule.ENDS_WITH:
      condition = {
        [property]: { endsWith: value, mode: 'insensitive' },
      };
      break;

    case FilterRule.IN:
      condition = {
        [property]: { in: value.split(',').map((v) => parseValue(v.trim())) },
      };
      break;

    case FilterRule.NOT_IN:
      condition = {
        [property]: { notIn: value.split(',').map((v) => parseValue(v.trim())) },
      };
      break;

    case FilterRule.IS_NULL:
      condition = { [property]: null };
      break;

    case FilterRule.IS_NOT_NULL:
      condition = { [property]: { not: null } };
      break;

    case FilterRule.JSON:
      condition = buildJsonCondition(property, value);
      break;

    case FilterRule.OR_EQUALS:
    case FilterRule.OR_CONTAINS:
      // These are handled separately in buildOrCondition
      return null;
  }

  // Wrap in relation if specified
  if (condition && relation) {
    return { [relation]: condition };
  }

  return condition;
}

/**
 * Builds OR conditions for multi-column filtering
 */
function buildOrCondition(filter: Filtering): PrismaWhere[] {
  const properties = filter.property.split(',').map((p) => p.trim());
  const orConditions: PrismaWhere[] = [];

  if (filter.rule === FilterRule.OR_EQUALS) {
    properties.forEach((prop) => {
      const condition: PrismaWhere = { [prop]: { equals: parseValue(filter.value) } };
      if (filter.relation) {
        orConditions.push({ [filter.relation]: condition });
      } else {
        orConditions.push(condition);
      }
    });
  } else if (filter.rule === FilterRule.OR_CONTAINS) {
    // Split value by spaces for multi-keyword search
    const keywords = filter.value.split(' ').filter((k) => k.trim());

    properties.forEach((prop) => {
      keywords.forEach((keyword) => {
        const condition: PrismaWhere = {
          [prop]: { contains: keyword, mode: 'insensitive' },
        };
        if (filter.relation) {
          orConditions.push({ [filter.relation]: condition });
        } else {
          orConditions.push(condition);
        }
      });
    });
  }

  return orConditions;
}

/**
 * Builds JSON field condition for Prisma
 * Prisma supports JSON filtering with path notation
 */
function buildJsonCondition(property: string, value: string): PrismaWhere | null {
  try {
    const filterValue = JSON.parse(value);
    const { property: jsonKey, rule: operator, value: jsonValue } = filterValue;

    if (!JSON_VALID_OPERATORS.includes(operator)) {
      throw new Error(`Invalid operator in filter value: ${operator}`);
    }

    const formattedJsonKey = jsonKey.trim();

    // Prisma JSON filtering uses path array notation
    // For simple cases, we use the path property
    switch (operator) {
      case '=':
        return {
          [property]: {
            path: [formattedJsonKey],
            equals: jsonValue,
          },
        };
      case '!=':
        return {
          [property]: {
            path: [formattedJsonKey],
            not: jsonValue,
          },
        };
      case '>':
        return {
          [property]: {
            path: [formattedJsonKey],
            gt: jsonValue,
          },
        };
      case '>=':
        return {
          [property]: {
            path: [formattedJsonKey],
            gte: jsonValue,
          },
        };
      case '<':
        return {
          [property]: {
            path: [formattedJsonKey],
            lt: jsonValue,
          },
        };
      case '<=':
        return {
          [property]: {
            path: [formattedJsonKey],
            lte: jsonValue,
          },
        };
      default:
        return null;
    }
  } catch (error) {
    throw new Error(`Invalid JSON filter format: ${value}. ${error}`);
  }
}

/**
 * Parses a string value to its appropriate type
 */
function parseValue(value: string): string | number | boolean {
  // Try to parse as number
  const num = Number(value);
  if (!isNaN(num) && value.trim() !== '') {
    return num;
  }

  // Try to parse as boolean
  if (value.toLowerCase() === 'true') return true;
  if (value.toLowerCase() === 'false') return false;

  // Return as string
  return value;
}

/**
 * Combines multiple where conditions with AND logic
 * @param conditions - Array of Prisma where conditions
 * @returns Combined where condition
 */
export function combineFilters(...conditions: (PrismaWhere | undefined)[]): PrismaWhere {
  const validConditions = conditions.filter(
    (c): c is PrismaWhere => c !== undefined && Object.keys(c).length > 0
  );

  if (validConditions.length === 0) return {};
  if (validConditions.length === 1) return validConditions[0];

  return { AND: validConditions };
}
