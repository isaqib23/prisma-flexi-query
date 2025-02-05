import { applyFilters, combineFilters } from '../filter.utils';
import { Filtering, FilterRule } from '../../decorators/filtering.decorator';

describe('applyFilters', () => {
  describe('when filters is null or empty', () => {
    it('should return empty object for null filters', () => {
      const result = applyFilters(null);
      expect(result).toEqual({});
    });

    it('should return empty object for undefined filters', () => {
      const result = applyFilters(undefined);
      expect(result).toEqual({});
    });

    it('should return empty object for empty array', () => {
      const result = applyFilters([]);
      expect(result).toEqual({});
    });
  });

  describe('EQUALS filter', () => {
    it('should create equals condition', () => {
      const filters: Filtering[] = [
        { property: 'status', rule: FilterRule.EQUALS, value: 'active' },
      ];
      const result = applyFilters(filters);
      expect(result).toEqual({ status: { equals: 'active' } });
    });

    it('should parse numeric values', () => {
      const filters: Filtering[] = [
        { property: 'age', rule: FilterRule.EQUALS, value: '25' },
      ];
      const result = applyFilters(filters);
      expect(result).toEqual({ age: { equals: 25 } });
    });

    it('should parse boolean values', () => {
      const filters: Filtering[] = [
        { property: 'isActive', rule: FilterRule.EQUALS, value: 'true' },
      ];
      const result = applyFilters(filters);
      expect(result).toEqual({ isActive: { equals: true } });
    });
  });

  describe('NOT_EQUALS filter', () => {
    it('should create not condition', () => {
      const filters: Filtering[] = [
        { property: 'status', rule: FilterRule.NOT_EQUALS, value: 'deleted' },
      ];
      const result = applyFilters(filters);
      expect(result).toEqual({ status: { not: 'deleted' } });
    });
  });

  describe('comparison filters', () => {
    it('should handle GREATER_THAN', () => {
      const filters: Filtering[] = [
        { property: 'age', rule: FilterRule.GREATER_THAN, value: '18' },
      ];
      const result = applyFilters(filters);
      expect(result).toEqual({ age: { gt: 18 } });
    });

    it('should handle GREATER_THAN_OR_EQUALS', () => {
      const filters: Filtering[] = [
        { property: 'age', rule: FilterRule.GREATER_THAN_OR_EQUALS, value: '21' },
      ];
      const result = applyFilters(filters);
      expect(result).toEqual({ age: { gte: 21 } });
    });

    it('should handle LESS_THAN', () => {
      const filters: Filtering[] = [
        { property: 'price', rule: FilterRule.LESS_THAN, value: '100' },
      ];
      const result = applyFilters(filters);
      expect(result).toEqual({ price: { lt: 100 } });
    });

    it('should handle LESS_THAN_OR_EQUALS', () => {
      const filters: Filtering[] = [
        { property: 'price', rule: FilterRule.LESS_THAN_OR_EQUALS, value: '50' },
      ];
      const result = applyFilters(filters);
      expect(result).toEqual({ price: { lte: 50 } });
    });
  });

  describe('string filters', () => {
    it('should handle CONTAINS filter with case insensitive mode', () => {
      const filters: Filtering[] = [
        { property: 'name', rule: FilterRule.CONTAINS, value: 'john' },
      ];
      const result = applyFilters(filters);
      expect(result).toEqual({
        name: { contains: 'john', mode: 'insensitive' },
      });
    });

    it('should handle STARTS_WITH filter', () => {
      const filters: Filtering[] = [
        { property: 'name', rule: FilterRule.STARTS_WITH, value: 'Jo' },
      ];
      const result = applyFilters(filters);
      expect(result).toEqual({
        name: { startsWith: 'Jo', mode: 'insensitive' },
      });
    });

    it('should handle ENDS_WITH filter', () => {
      const filters: Filtering[] = [
        { property: 'email', rule: FilterRule.ENDS_WITH, value: '@gmail.com' },
      ];
      const result = applyFilters(filters);
      expect(result).toEqual({
        email: { endsWith: '@gmail.com', mode: 'insensitive' },
      });
    });
  });

  describe('IN filters', () => {
    it('should handle IN filter with comma-separated values', () => {
      const filters: Filtering[] = [
        { property: 'status', rule: FilterRule.IN, value: 'active,pending' },
      ];
      const result = applyFilters(filters);
      expect(result).toEqual({ status: { in: ['active', 'pending'] } });
    });

    it('should handle NOT_IN filter', () => {
      const filters: Filtering[] = [
        { property: 'status', rule: FilterRule.NOT_IN, value: 'deleted,archived' },
      ];
      const result = applyFilters(filters);
      expect(result).toEqual({ status: { notIn: ['deleted', 'archived'] } });
    });

    it('should parse numeric values in IN filter', () => {
      const filters: Filtering[] = [
        { property: 'id', rule: FilterRule.IN, value: '1,2,3' },
      ];
      const result = applyFilters(filters);
      expect(result).toEqual({ id: { in: [1, 2, 3] } });
    });
  });

  describe('NULL filters', () => {
    it('should handle IS_NULL filter', () => {
      const filters: Filtering[] = [
        { property: 'deletedAt', rule: FilterRule.IS_NULL, value: '' },
      ];
      const result = applyFilters(filters);
      expect(result).toEqual({ deletedAt: null });
    });

    it('should handle IS_NOT_NULL filter', () => {
      const filters: Filtering[] = [
        { property: 'email', rule: FilterRule.IS_NOT_NULL, value: '' },
      ];
      const result = applyFilters(filters);
      expect(result).toEqual({ email: { not: null } });
    });
  });

  describe('relation filtering', () => {
    it('should wrap condition in relation', () => {
      const filters: Filtering[] = [
        {
          property: 'name',
          rule: FilterRule.EQUALS,
          value: 'test',
          relation: 'profile',
        },
      ];
      const result = applyFilters(filters);
      expect(result).toEqual({ profile: { name: { equals: 'test' } } });
    });
  });

  describe('multiple filters', () => {
    it('should combine multiple filters with AND', () => {
      const filters: Filtering[] = [
        { property: 'status', rule: FilterRule.EQUALS, value: 'active' },
        { property: 'name', rule: FilterRule.CONTAINS, value: 'john' },
      ];
      const result = applyFilters(filters);
      expect(result).toEqual({
        AND: [
          { status: { equals: 'active' } },
          { name: { contains: 'john', mode: 'insensitive' } },
        ],
      });
    });
  });

  describe('OR condition filters', () => {
    it('should handle OR_EQUALS filter', () => {
      const filters: Filtering[] = [
        { property: 'firstName,lastName', rule: FilterRule.OR_EQUALS, value: 'john' },
      ];
      const result = applyFilters(filters);
      expect(result).toHaveProperty('OR');
      expect((result as any).OR).toHaveLength(2);
    });

    it('should handle OR_CONTAINS filter with multiple keywords', () => {
      const filters: Filtering[] = [
        { property: 'title,description', rule: FilterRule.OR_CONTAINS, value: 'search term' },
      ];
      const result = applyFilters(filters);
      expect(result).toHaveProperty('OR');
    });
  });

  describe('JSON filter', () => {
    it('should handle JSON equals filter', () => {
      const filters: Filtering[] = [
        {
          property: 'settings',
          rule: FilterRule.JSON,
          value: '{"property":"theme","rule":"=","value":"dark"}',
        },
      ];
      const result = applyFilters(filters);
      expect(result).toEqual({
        settings: {
          path: ['theme'],
          equals: 'dark',
        },
      });
    });

    it('should handle JSON not equals filter', () => {
      const filters: Filtering[] = [
        {
          property: 'settings',
          rule: FilterRule.JSON,
          value: '{"property":"theme","rule":"!=","value":"light"}',
        },
      ];
      const result = applyFilters(filters);
      expect(result).toEqual({
        settings: {
          path: ['theme'],
          not: 'light',
        },
      });
    });

    it('should handle JSON comparison filters', () => {
      const filters: Filtering[] = [
        {
          property: 'data',
          rule: FilterRule.JSON,
          value: '{"property":"count","rule":">","value":5}',
        },
      ];
      const result = applyFilters(filters);
      expect(result).toEqual({
        data: {
          path: ['count'],
          gt: 5,
        },
      });
    });

    it('should throw error for invalid JSON format', () => {
      const filters: Filtering[] = [
        {
          property: 'settings',
          rule: FilterRule.JSON,
          value: 'invalid-json',
        },
      ];
      expect(() => applyFilters(filters)).toThrow();
    });

    it('should throw error for invalid JSON operator', () => {
      const filters: Filtering[] = [
        {
          property: 'settings',
          rule: FilterRule.JSON,
          value: '{"property":"theme","rule":"LIKE","value":"dark"}',
        },
      ];
      expect(() => applyFilters(filters)).toThrow();
    });
  });
});

describe('combineFilters', () => {
  it('should return empty object for no conditions', () => {
    const result = combineFilters();
    expect(result).toEqual({});
  });

  it('should return single condition as-is', () => {
    const result = combineFilters({ status: 'active' });
    expect(result).toEqual({ status: 'active' });
  });

  it('should combine multiple conditions with AND', () => {
    const result = combineFilters(
      { status: 'active' },
      { name: { contains: 'john' } }
    );
    expect(result).toEqual({
      AND: [{ status: 'active' }, { name: { contains: 'john' } }],
    });
  });

  it('should filter out undefined conditions', () => {
    const result = combineFilters({ status: 'active' }, undefined);
    expect(result).toEqual({ status: 'active' });
  });

  it('should filter out empty conditions', () => {
    const result = combineFilters({ status: 'active' }, {});
    expect(result).toEqual({ status: 'active' });
  });
});
