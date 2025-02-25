import { ExecutionContext } from '@nestjs/common';
import {
  DefaultRequestAdapter,
  ExpressRequestAdapter,
  FastifyRequestAdapter,
  detectRequestType,
} from '../request-adapter';
import { PRISMA_TX_KEY } from '../transaction.constants';

describe('Request Adapters', () => {
  describe('detectRequestType', () => {
    it('should return fastify for requests with raw property', () => {
      const fastifyRequest = { raw: {}, headers: {} };
      expect(detectRequestType(fastifyRequest)).toBe('fastify');
    });

    it('should return express for requests without raw property', () => {
      const expressRequest = { headers: {}, body: {} };
      expect(detectRequestType(expressRequest)).toBe('express');
    });

    it('should return express for null request', () => {
      expect(detectRequestType(null)).toBe('express');
    });

    it('should return express for undefined request', () => {
      expect(detectRequestType(undefined)).toBe('express');
    });
  });

  describe('DefaultRequestAdapter', () => {
    let adapter: DefaultRequestAdapter;
    let mockContext: ExecutionContext;
    let mockRequest: any;

    beforeEach(() => {
      adapter = new DefaultRequestAdapter();
      mockRequest = {};
      mockContext = {
        switchToHttp: () => ({
          getRequest: () => mockRequest,
        }),
      } as ExecutionContext;
    });

    it('should get request from context', () => {
      const result = adapter.getRequest(mockContext);
      expect(result).toBe(mockRequest);
    });

    it('should set transaction client on request', () => {
      const mockClient = { user: { findMany: jest.fn() } };
      adapter.setTransactionClient(mockRequest, mockClient);
      expect(mockRequest[PRISMA_TX_KEY]).toBe(mockClient);
    });

    it('should get transaction client from request', () => {
      const mockClient = { user: { findMany: jest.fn() } };
      mockRequest[PRISMA_TX_KEY] = mockClient;
      const result = adapter.getTransactionClient(mockRequest);
      expect(result).toBe(mockClient);
    });

    it('should return undefined when no transaction client is set', () => {
      const result = adapter.getTransactionClient(mockRequest);
      expect(result).toBeUndefined();
    });
  });

  describe('ExpressRequestAdapter', () => {
    let adapter: ExpressRequestAdapter;

    beforeEach(() => {
      adapter = new ExpressRequestAdapter();
    });

    it('should implement RequestAdapter interface', () => {
      expect(adapter.getRequest).toBeDefined();
      expect(adapter.setTransactionClient).toBeDefined();
      expect(adapter.getTransactionClient).toBeDefined();
    });
  });

  describe('FastifyRequestAdapter', () => {
    let adapter: FastifyRequestAdapter;

    beforeEach(() => {
      adapter = new FastifyRequestAdapter();
    });

    it('should implement RequestAdapter interface', () => {
      expect(adapter.getRequest).toBeDefined();
      expect(adapter.setTransactionClient).toBeDefined();
      expect(adapter.getTransactionClient).toBeDefined();
    });
  });
});
