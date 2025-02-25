import { Inject, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { PRISMA_TX_KEY } from './transaction.constants';
import { PrismaTransactionClient } from './request-adapter';

/**
 * Abstract base repository that provides transaction-aware Prisma client access.
 *
 * When used with PrismaTransactionInterceptor, all repository operations within a request
 * will automatically participate in the same transaction. If no transaction is active,
 * operations use the default Prisma client.
 *
 * IMPORTANT: Repositories extending this class must be registered with Scope.REQUEST
 * to ensure each request gets its own instance with the correct transaction context.
 *
 * @example
 * // Repository implementation
 * @Injectable({ scope: Scope.REQUEST })
 * export class UserRepository extends BasePrismaRepository {
 *   constructor(
 *     prismaService: PrismaService,
 *     @Inject(REQUEST) request: any,
 *   ) {
 *     super(prismaService, request);
 *   }
 *
 *   async findById(id: string): Promise<User | null> {
 *     return this.prisma.user.findUnique({ where: { id } });
 *   }
 *
 *   async create(data: CreateUserDto): Promise<User> {
 *     return this.prisma.user.create({ data });
 *   }
 * }
 *
 * @example
 * // Module registration
 * @Module({
 *   providers: [
 *     PrismaService,
 *     {
 *       provide: PRISMA_CLIENT,
 *       useExisting: PrismaService,
 *     },
 *     {
 *       provide: UserRepository,
 *       useClass: UserRepository,
 *       scope: Scope.REQUEST,
 *     },
 *   ],
 *   exports: [UserRepository],
 * })
 * export class UserModule {}
 */
export abstract class BasePrismaRepository {
  constructor(
    private readonly prismaClient: any,
    private readonly request: any,
  ) {}

  /**
   * Gets the Prisma client to use for database operations.
   *
   * If a transaction is active (via PrismaTransactionInterceptor), returns the
   * transaction client. Otherwise, returns the default Prisma client.
   *
   * @returns The Prisma client (either transaction client or default)
   *
   * @example
   * // In your repository method
   * async findById(id: string): Promise<User | null> {
   *   return this.prisma.user.findUnique({ where: { id } });
   * }
   */
  protected get prisma(): any {
    return this.getTransactionClient() ?? this.prismaClient;
  }

  /**
   * Gets the transaction client if one is active for this request.
   *
   * @returns The transaction client, or undefined if no transaction is active
   */
  protected getTransactionClient(): PrismaTransactionClient | undefined {
    return this.request?.[PRISMA_TX_KEY];
  }

  /**
   * Gets the base Prisma client (not transaction-aware).
   * Use this when you need to perform operations outside the transaction.
   *
   * @returns The base Prisma client
   */
  protected getBasePrismaClient(): any {
    return this.prismaClient;
  }

  /**
   * Checks if a transaction is currently active for this request.
   *
   * @returns true if a transaction is active, false otherwise
   */
  protected isTransactionActive(): boolean {
    return !!this.request?.[PRISMA_TX_KEY];
  }
}

/**
 * Decorator to mark a repository class as request-scoped.
 * This is a convenience decorator that combines @Injectable({ scope: Scope.REQUEST })
 *
 * @example
 * @RequestScoped()
 * export class UserRepository extends BasePrismaRepository {
 *   // ...
 * }
 */
export function RequestScoped(): ClassDecorator {
  return (target: any) => {
    Reflect.defineMetadata('scope', Scope.REQUEST, target);
    return target;
  };
}
