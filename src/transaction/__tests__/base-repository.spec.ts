import { BasePrismaRepository } from '../base-repository';
import { PRISMA_TX_KEY } from '../transaction.constants';

// Concrete implementation for testing
class TestRepository extends BasePrismaRepository {
  constructor(prismaClient: any, request: any) {
    super(prismaClient, request);
  }

  // Expose protected members for testing
  public get testPrisma(): any {
    return this.prisma;
  }

  public testGetTransactionClient(): any {
    return this.getTransactionClient();
  }

  public testGetBasePrismaClient(): any {
    return this.getBasePrismaClient();
  }

  public testIsTransactionActive(): boolean {
    return this.isTransactionActive();
  }
}

describe('BasePrismaRepository', () => {
  let mockPrismaClient: any;
  let mockTransactionClient: any;

  beforeEach(() => {
    mockPrismaClient = {
      user: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        create: jest.fn(),
      },
    };

    mockTransactionClient = {
      user: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        create: jest.fn(),
      },
    };
  });

  describe('prisma getter', () => {
    it('should return base Prisma client when no transaction is active', () => {
      const request = {};
      const repo = new TestRepository(mockPrismaClient, request);

      expect(repo.testPrisma).toBe(mockPrismaClient);
    });

    it('should return transaction client when transaction is active', () => {
      const request = {
        [PRISMA_TX_KEY]: mockTransactionClient,
      };
      const repo = new TestRepository(mockPrismaClient, request);

      expect(repo.testPrisma).toBe(mockTransactionClient);
    });

    it('should return base Prisma client when request is null', () => {
      const repo = new TestRepository(mockPrismaClient, null);

      expect(repo.testPrisma).toBe(mockPrismaClient);
    });

    it('should return base Prisma client when request is undefined', () => {
      const repo = new TestRepository(mockPrismaClient, undefined);

      expect(repo.testPrisma).toBe(mockPrismaClient);
    });
  });

  describe('getTransactionClient', () => {
    it('should return undefined when no transaction is active', () => {
      const request = {};
      const repo = new TestRepository(mockPrismaClient, request);

      expect(repo.testGetTransactionClient()).toBeUndefined();
    });

    it('should return transaction client when transaction is active', () => {
      const request = {
        [PRISMA_TX_KEY]: mockTransactionClient,
      };
      const repo = new TestRepository(mockPrismaClient, request);

      expect(repo.testGetTransactionClient()).toBe(mockTransactionClient);
    });
  });

  describe('getBasePrismaClient', () => {
    it('should always return base Prisma client', () => {
      const request = {
        [PRISMA_TX_KEY]: mockTransactionClient,
      };
      const repo = new TestRepository(mockPrismaClient, request);

      expect(repo.testGetBasePrismaClient()).toBe(mockPrismaClient);
    });
  });

  describe('isTransactionActive', () => {
    it('should return false when no transaction is active', () => {
      const request = {};
      const repo = new TestRepository(mockPrismaClient, request);

      expect(repo.testIsTransactionActive()).toBe(false);
    });

    it('should return true when transaction is active', () => {
      const request = {
        [PRISMA_TX_KEY]: mockTransactionClient,
      };
      const repo = new TestRepository(mockPrismaClient, request);

      expect(repo.testIsTransactionActive()).toBe(true);
    });

    it('should return false when request is null', () => {
      const repo = new TestRepository(mockPrismaClient, null);

      expect(repo.testIsTransactionActive()).toBe(false);
    });
  });
});
