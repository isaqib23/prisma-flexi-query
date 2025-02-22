# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.1.0] - 2025-12-28

### Added

- Transaction management module using Prisma's interactive transactions
- `PrismaTransactionInterceptor` - NestJS interceptor for wrapping methods in database transactions
- `BasePrismaRepository` - Abstract class for transaction-aware Prisma client access
- `createPrismaTransactionInterceptor()` - Factory for creating custom transaction interceptors
- Transaction options support:
  - `timeout` - Maximum wait time for transaction
  - `isolationLevel` - Transaction isolation level (ReadUncommitted, ReadCommitted, RepeatableRead, Serializable)
  - `maxRetries` - Retry count for transaction conflicts
- Request adapters for Express and Fastify support:
  - `DefaultRequestAdapter` - Auto-detects framework
  - `ExpressRequestAdapter` - Express-specific adapter
  - `FastifyRequestAdapter` - Fastify-specific adapter
- `PRISMA_CLIENT` injection token for Prisma client registration
- `PRISMA_TX_KEY` constant for transaction context
- `detectRequestType()` utility function
- 28 new tests for transaction module (70 total tests)

### Changed

- Updated documentation with Transaction Management section
- Enabled `experimentalDecorators` and `emitDecoratorMetadata` in tsconfig
- Bumped version to 1.1.0

## [1.0.0] - 2024-12-28

### Added

- Initial release
- `@PaginationParams()` decorator for extracting pagination with Prisma-compatible `skip` and `take`
- `@SortingParams()` decorator for extracting and validating sort parameters with relation support
- `@FilteringParams()` decorator for extracting and validating filter parameters
- `applySorting()` utility for Prisma orderBy format
- `applySortingMultiple()` utility for multiple sort conditions
- `applyFilters()` utility for Prisma where conditions
- `combineFilters()` utility for combining multiple where conditions
- `PaginatedResource<T>` type for paginated responses
- `createPaginatedResponse()` helper function
- Support for 16 filter rules:
  - `eq`, `neq` - equality
  - `gt`, `gte`, `lt`, `lte` - comparison
  - `contains`, `startswith`, `endswith` - string matching
  - `in`, `nin` - list membership
  - `isnull`, `isnotnull` - null checks
  - `oreq`, `orcontains` - OR conditions
  - `json` - JSON field filtering
- Relation filtering support
- Full TypeScript support with proper type definitions
- Comprehensive test suite
- MIT License
