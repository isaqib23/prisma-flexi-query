import { ExecutionContext } from '@nestjs/common';
import { PRISMA_TX_KEY } from './transaction.constants';

/**
 * Prisma transaction client type
 * This represents the client passed to $transaction callback
 */
export type PrismaTransactionClient = any;

/**
 * Interface for request adapters that handle different HTTP frameworks
 */
export interface RequestAdapter {
  /**
   * Extracts the request object from the execution context
   */
  getRequest(context: ExecutionContext): any;

  /**
   * Stores the transaction client on the request object
   */
  setTransactionClient(request: any, client: PrismaTransactionClient): void;

  /**
   * Retrieves the transaction client from the request object
   */
  getTransactionClient(request: any): PrismaTransactionClient | undefined;
}

/**
 * Detects whether the request is from Express or Fastify
 * Fastify requests have a 'raw' property that Express requests don't have
 */
export function detectRequestType(request: any): 'express' | 'fastify' {
  if (request && 'raw' in request) {
    return 'fastify';
  }
  return 'express';
}

/**
 * Default request adapter that works with both Express and Fastify
 * Uses a simple property assignment on the request object
 */
export class DefaultRequestAdapter implements RequestAdapter {
  getRequest(context: ExecutionContext): any {
    return context.switchToHttp().getRequest();
  }

  setTransactionClient(request: any, client: PrismaTransactionClient): void {
    request[PRISMA_TX_KEY] = client;
  }

  getTransactionClient(request: any): PrismaTransactionClient | undefined {
    return request[PRISMA_TX_KEY];
  }
}

/**
 * Express-specific request adapter
 */
export class ExpressRequestAdapter implements RequestAdapter {
  getRequest(context: ExecutionContext): any {
    return context.switchToHttp().getRequest();
  }

  setTransactionClient(request: any, client: PrismaTransactionClient): void {
    request[PRISMA_TX_KEY] = client;
  }

  getTransactionClient(request: any): PrismaTransactionClient | undefined {
    return request[PRISMA_TX_KEY];
  }
}

/**
 * Fastify-specific request adapter
 */
export class FastifyRequestAdapter implements RequestAdapter {
  getRequest(context: ExecutionContext): any {
    return context.switchToHttp().getRequest();
  }

  setTransactionClient(request: any, client: PrismaTransactionClient): void {
    request[PRISMA_TX_KEY] = client;
  }

  getTransactionClient(request: any): PrismaTransactionClient | undefined {
    return request[PRISMA_TX_KEY];
  }
}
