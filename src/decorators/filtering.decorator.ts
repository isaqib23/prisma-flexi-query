import {
  BadRequestException,
  createParamDecorator,
  ExecutionContext,
} from '@nestjs/common';

/**
 * Filtering parameters extracted from query string
 */
export interface Filtering {
  /** The property/column to filter on */
  property: string;
  /** The filter rule to apply (e.g., 'eq', 'contains', 'gt') */
  rule: string;
  /** The value to filter by */
  value: string;
  /** Optional relation name for nested filtering */
  relation?: string | null;
}

/**
 * Enumeration of valid filter rules (Prisma-compatible naming)
 */
export enum FilterRule {
  /** Equal to */
  EQUALS = 'eq',
  /** Not equal to */
  NOT_EQUALS = 'neq',
  /** Greater than */
  GREATER_THAN = 'gt',
  /** Greater than or equal to */
  GREATER_THAN_OR_EQUALS = 'gte',
  /** Less than */
  LESS_THAN = 'lt',
  /** Less than or equal to */
  LESS_THAN_OR_EQUALS = 'lte',
  /** Contains (case-insensitive by default) */
  CONTAINS = 'contains',
  /** Starts with */
  STARTS_WITH = 'startswith',
  /** Ends with */
  ENDS_WITH = 'endswith',
  /** In list of values */
  IN = 'in',
  /** Not in list of values */
  NOT_IN = 'nin',
  /** Is null */
  IS_NULL = 'isnull',
  /** Is not null */
  IS_NOT_NULL = 'isnotnull',
  /** OR equal (for multiple columns) */
  OR_EQUALS = 'oreq',
  /** OR contains (search across columns) */
  OR_CONTAINS = 'orcontains',
  /** JSON field filtering */
  JSON = 'json',
}

/**
 * Regular expression for filters with values
 */
const FILTER_WITH_VALUE_PATTERN =
  /^[a-zA-Z0-9_.,]+:(eq|neq|gt|gte|lt|lte|contains|startswith|endswith|in|nin|oreq|orcontains|json):(.+)$/;

/**
 * Regular expression for null check filters (no value required)
 */
const FILTER_NULL_PATTERN = /^[a-zA-Z0-9_.]+:(isnull|isnotnull)$/;

/**
 * Parameter decorator that extracts and validates filtering parameters from the request query string.
 *
 * Supports multiple filter formats:
 * - Single filter: `?filter=property:rule:value`
 * - Multiple filters: `?filter=prop1:eq:val1&filter=prop2:contains:val2`
 * - Semicolon separated: `?filter=prop1:eq:val1;prop2:contains:val2`
 * - Multiple columns: `?filter=col1,col2:oreq:value`
 *
 * @param validParams - Array of valid property names that can be filtered
 * @returns Array of Filtering objects or null if no filter parameter provided
 *
 * @throws {BadRequestException} When filter format is invalid
 * @throws {BadRequestException} When filter property is not in validParams
 * @throws {BadRequestException} When filter rule is not a valid FilterRule
 *
 * @example
 * // In a controller
 * @Get()
 * async getItems(@FilteringParams(['name', 'status']) filters?: Filtering[]) {
 *   const where = applyFilters(filters);
 *   return this.prisma.user.findMany({ where });
 * }
 */
export const FilteringParams = createParamDecorator(
  (validParams: string[], context: ExecutionContext): Filtering[] | null => {
    const request = context.switchToHttp().getRequest();
    const filters = request.query.filter;

    if (!filters) return null;

    // Split the filter query by a delimiter to support multiple filters
    const filterArray: string[] = Array.isArray(filters)
      ? filters
      : filters.split(';');

    return filterArray.map((filter: string) => {
      // Validate the format of each filter
      if (
        !filter.match(FILTER_WITH_VALUE_PATTERN) &&
        !filter.match(FILTER_NULL_PATTERN)
      ) {
        throw new BadRequestException('Invalid filter parameter');
      }

      // Extract parameters and validate if the rule and the property are valid
      const [property, rule, ...rest] = filter.split(':');
      const value = rest.join(':');
      const propertyArray = property.split(',');

      // Validate properties
      if (Array.isArray(validParams)) {
        if (propertyArray.length > 1) {
          const invalidProperties = propertyArray.filter(
            (prop) => !validParams.includes(prop)
          );
          if (invalidProperties.length) {
            throw new BadRequestException(
              `Invalid filter property: ${invalidProperties.join(' ')}`
            );
          }
        } else if (!validParams.includes(property)) {
          throw new BadRequestException(`Invalid filter property: ${property}`);
        }
      }

      // Validate rule
      if (!Object.values(FilterRule).includes(rule as FilterRule)) {
        throw new BadRequestException(`Invalid filter rule: ${rule}`);
      }

      // Check for and handle relation.property format
      let relation: string | null = null;
      let finalProperty = property;

      if (property.includes('.') && !property.includes(',')) {
        [relation, finalProperty] = property.split('.');
      }

      return {
        property: finalProperty,
        rule,
        value,
        relation,
      };
    });
  }
);
