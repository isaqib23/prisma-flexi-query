import { CallHandler, ExecutionContext } from '@nestjs/common';
import { of, throwError } from 'rxjs';
import {
  PrismaTransactionInterceptor,
  createPrismaTransactionInterceptor,
  PRISMA_CLIENT,
} from '../transaction.interceptor';
import { PRISMA_TX_KEY } from '../transaction.constants';

describe('PrismaTransactionInterceptor', () => {
  let interceptor: PrismaTransactionInterceptor;
  let mockPrismaClient: any;
  let mockTransactionClient: any;
  let mockContext: ExecutionContext;
  let mockRequest: any;
  let mockCallHandler: jest.Mocked<CallHandler>;

  beforeEach(() => {
    mockTransactionClient = {
      user: {
        findMany: jest.fn(),
        create: jest.fn(),
      },
    };

    mockPrismaClient = {
      $transaction: jest.fn((callback: (tx: any) => Promise<any>) => {
        return callback(mockTransactionClient);
      }),
    };

    mockRequest = {};
    mockContext = {
      switchToHttp: () => ({
        getRequest: () => mockRequest,
      }),
    } as ExecutionContext;

    mockCallHandler = {
      handle: jest.fn().mockReturnValue(of({ success: true })),
    } as any;

    interceptor = new PrismaTransactionInterceptor(mockPrismaClient);
  });

  describe('intercept', () => {
    it('should call $transaction on Prisma client', async () => {
      const observable = interceptor.intercept(mockContext, mockCallHandler);
      await observable.toPromise();

      expect(mockPrismaClient.$transaction).toHaveBeenCalled();
    });

    it('should attach transaction client to request', async () => {
      const observable = interceptor.intercept(mockContext, mockCallHandler);
      await observable.toPromise();

      expect(mockRequest[PRISMA_TX_KEY]).toBe(mockTransactionClient);
    });

    it('should return handler result on success', async () => {
      const expectedResult = { id: 1, name: 'Test' };
      mockCallHandler.handle.mockReturnValue(of(expectedResult));

      const observable = interceptor.intercept(mockContext, mockCallHandler);
      const result = await observable.toPromise();

      expect(result).toEqual(expectedResult);
    });

    it('should propagate errors from handler', async () => {
      const error = new Error('Test error');
      mockCallHandler.handle.mockReturnValue(throwError(() => error));

      const observable = interceptor.intercept(mockContext, mockCallHandler);

      await expect(observable.toPromise()).rejects.toThrow('Test error');
    });

    it('should pass transaction options when provided', async () => {
      interceptor = new PrismaTransactionInterceptor(mockPrismaClient, {
        timeout: 10000,
        isolationLevel: 'Serializable',
      });

      const observable = interceptor.intercept(mockContext, mockCallHandler);
      await observable.toPromise();

      expect(mockPrismaClient.$transaction).toHaveBeenCalledWith(
        expect.any(Function),
        expect.objectContaining({
          timeout: 10000,
          isolationLevel: 'Serializable',
        }),
      );
    });

    it('should not pass options when not provided', async () => {
      const observable = interceptor.intercept(mockContext, mockCallHandler);
      await observable.toPromise();

      expect(mockPrismaClient.$transaction).toHaveBeenCalledWith(
        expect.any(Function),
        undefined,
      );
    });
  });

  describe('createPrismaTransactionInterceptor', () => {
    it('should create interceptor class with custom options', () => {
      const CustomInterceptor = createPrismaTransactionInterceptor({
        timeout: 5000,
      });
      const instance = new CustomInterceptor(mockPrismaClient);

      expect(instance).toBeInstanceOf(PrismaTransactionInterceptor);
    });
  });

  describe('PRISMA_CLIENT token', () => {
    it('should be exported as a string', () => {
      expect(typeof PRISMA_CLIENT).toBe('string');
      expect(PRISMA_CLIENT).toBe('PRISMA_CLIENT');
    });
  });
});
