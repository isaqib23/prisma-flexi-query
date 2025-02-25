import {
  CallHandler,
  ExecutionContext,
  Inject,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, from } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { DefaultRequestAdapter, RequestAdapter } from './request-adapter';

/**
 * Token for injecting the Prisma client
 */
export const PRISMA_CLIENT = 'PRISMA_CLIENT';

/**
 * Options for configuring the TransactionInterceptor
 */
export interface TransactionInterceptorOptions {
  /**
   * Custom request adapter for handling different HTTP frameworks
   * If not provided, uses DefaultRequestAdapter which works with both Express and Fastify
   */
  requestAdapter?: RequestAdapter;

  /**
   * Maximum time to wait for the transaction to complete (in milliseconds)
   * Default: 5000ms
   */
  timeout?: number;

  /**
   * Maximum number of retries for transaction conflicts
   * Default: 0 (no retries)
   */
  maxRetries?: number;

  /**
   * Isolation level for the transaction
   * Default: database default
   */
  isolationLevel?: 'ReadUncommitted' | 'ReadCommitted' | 'RepeatableRead' | 'Serializable';
}

/**
 * NestJS interceptor that wraps controller methods in a Prisma interactive transaction.
 *
 * Features:
 * - Automatically starts a transaction before the handler executes
 * - Commits the transaction on successful completion
 * - Rolls back the transaction on any error
 * - Works with both Express and Fastify
 * - Supports transaction options (timeout, isolation level, retries)
 *
 * IMPORTANT: You must provide the Prisma client via dependency injection.
 * Register your PrismaService/PrismaClient with the PRISMA_CLIENT token:
 *
 * @example
 * // In your module
 * @Module({
 *   providers: [
 *     PrismaService,
 *     {
 *       provide: PRISMA_CLIENT,
 *       useExisting: PrismaService,
 *     },
 *   ],
 * })
 *
 * @example
 * // Controller usage
 * @Controller('users')
 * @UseInterceptors(PrismaTransactionInterceptor)
 * export class UsersController {
 *   // All methods in this controller will be wrapped in a transaction
 * }
 *
 * @example
 * // Single method usage
 * @Controller('users')
 * export class UsersController {
 *   @Post()
 *   @UseInterceptors(PrismaTransactionInterceptor)
 *   async createUser(@Body() dto: CreateUserDto) {
 *     // This method will be wrapped in a transaction
 *   }
 * }
 */
@Injectable()
export class PrismaTransactionInterceptor implements NestInterceptor {
  protected readonly requestAdapter: RequestAdapter;
  protected readonly options: TransactionInterceptorOptions;

  constructor(
    @Inject(PRISMA_CLIENT) protected readonly prisma: any,
    options?: TransactionInterceptorOptions,
  ) {
    this.requestAdapter = options?.requestAdapter ?? new DefaultRequestAdapter();
    this.options = options ?? {};
  }

  intercept(
    context: ExecutionContext,
    next: CallHandler<any>,
  ): Observable<any> {
    const request = this.requestAdapter.getRequest(context);

    // Build transaction options
    const txOptions: any = {};
    if (this.options.timeout) {
      txOptions.timeout = this.options.timeout;
    }
    if (this.options.maxRetries) {
      txOptions.maxWait = this.options.maxRetries * 1000;
    }
    if (this.options.isolationLevel) {
      txOptions.isolationLevel = this.options.isolationLevel;
    }

    // Wrap the handler in a Prisma interactive transaction
    return from(
      this.prisma.$transaction(
        async (tx: any) => {
          // Attach the transaction client to the request
          this.requestAdapter.setTransactionClient(request, tx);

          // Execute the handler and await its result
          return new Promise((resolve, reject) => {
            next.handle().subscribe({
              next: (value) => resolve(value),
              error: (err) => reject(err),
            });
          });
        },
        Object.keys(txOptions).length > 0 ? txOptions : undefined,
      ),
    );
  }
}

/**
 * Factory function to create a PrismaTransactionInterceptor class with custom options.
 * Returns a class that can be used with @UseInterceptors decorator.
 *
 * @example
 * // Using with custom options
 * const CustomInterceptor = createPrismaTransactionInterceptor({
 *   timeout: 10000,
 *   isolationLevel: 'Serializable',
 * });
 *
 * @UseInterceptors(CustomInterceptor)
 * export class MyController {}
 */
export function createPrismaTransactionInterceptor(
  options: TransactionInterceptorOptions,
): new (prisma: any) => PrismaTransactionInterceptor {
  @Injectable()
  class ConfiguredPrismaTransactionInterceptor extends PrismaTransactionInterceptor {
    constructor(@Inject(PRISMA_CLIENT) prisma: any) {
      super(prisma, options);
    }
  }
  return ConfiguredPrismaTransactionInterceptor;
}
