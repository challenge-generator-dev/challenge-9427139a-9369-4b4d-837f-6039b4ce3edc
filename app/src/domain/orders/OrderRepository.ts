import type { Order } from './Order';

export interface OrderReadRepository {
  findById(orderId: string): Promise<Order | null>;
}

export interface OrderWriteRepository {
  create(order: Order): Promise<void>;
  update(order: Order): Promise<void>;
  delete(orderId: string): Promise<void>;
}

export interface OrderRepository extends OrderReadRepository, OrderWriteRepository {}

export type OrderReader = OrderReadRepository;
export type OrderWriter = OrderWriteRepository;

export interface OrderRepositoryOperationContext {
  readonly operation: 'create' | 'findById' | 'update' | 'delete';
  readonly orderId?: string;
}

export function isOrderRepository(value: unknown): value is OrderRepository {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Partial<OrderRepository>;
  return (
    typeof candidate.create === 'function' &&
    typeof candidate.findById === 'function' &&
    typeof candidate.update === 'function' &&
    typeof candidate.delete === 'function'
  );
}