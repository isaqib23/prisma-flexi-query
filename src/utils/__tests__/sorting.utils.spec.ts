import { applySorting, applySortingMultiple } from '../sorting.utils';
import { Sorting } from '../../decorators/sorting.decorator';

describe('applySorting', () => {
  describe('when sort is null or undefined', () => {
    it('should return undefined for null sort', () => {
      const result = applySorting(null);
      expect(result).toBeUndefined();
    });

    it('should return undefined for undefined sort', () => {
      const result = applySorting(undefined);
      expect(result).toBeUndefined();
    });
  });

  describe('when sort is provided without relation', () => {
    it('should return orderBy object with property and direction', () => {
      const sort: Sorting = { property: 'name', direction: 'asc' };
      const result = applySorting(sort);
      expect(result).toEqual({ name: 'asc' });
    });

    it('should handle desc direction', () => {
      const sort: Sorting = { property: 'createdAt', direction: 'desc' };
      const result = applySorting(sort);
      expect(result).toEqual({ createdAt: 'desc' });
    });
  });

  describe('when relation is provided', () => {
    it('should create nested orderBy for relation', () => {
      const sort: Sorting = {
        property: 'name',
        direction: 'asc',
        relation: 'profile',
      };
      const result = applySorting(sort);
      expect(result).toEqual({ profile: { name: 'asc' } });
    });
  });
});

describe('applySortingMultiple', () => {
  it('should return undefined for null sorts', () => {
    const result = applySortingMultiple(null);
    expect(result).toBeUndefined();
  });

  it('should return undefined for empty array', () => {
    const result = applySortingMultiple([]);
    expect(result).toBeUndefined();
  });

  it('should return array of orderBy objects', () => {
    const sorts: Sorting[] = [
      { property: 'name', direction: 'asc' },
      { property: 'createdAt', direction: 'desc' },
    ];
    const result = applySortingMultiple(sorts);
    expect(result).toEqual([{ name: 'asc' }, { createdAt: 'desc' }]);
  });

  it('should handle relation sorting in array', () => {
    const sorts: Sorting[] = [
      { property: 'name', direction: 'asc', relation: 'profile' },
      { property: 'email', direction: 'desc' },
    ];
    const result = applySortingMultiple(sorts);
    expect(result).toEqual([
      { profile: { name: 'asc' } },
      { email: 'desc' },
    ]);
  });
});
