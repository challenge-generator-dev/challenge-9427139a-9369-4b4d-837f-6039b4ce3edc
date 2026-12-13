// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { randomUUID } from 'crypto';
import { Order } from '../../domain/orders/Order';
import {
  CreateOrderInput,
  OrderItemInput,
  UpdateOrderInput,
} from '../../domain/orders/OrderInput';
import {
  InvalidOrderError,
  OrderNotFoundError,
  ValidationError,
} from '../../domain/orders/errors';
import { OrderRepository } from '../../domain/orders/OrderRepository';
import { OrderServicePort } from './OrderServicePort';

export interface OrderServiceOptions {
  readonly idGenerator?: () => string;
  readonly clock?: () => Date;
  readonly generateId?: () => string;
  readonly now?: () => Date;
}

interface NormalizedUpdateOrderInput {
  readonly customerId: string;
  readonly status?: string;
  readonly items: OrderItemInput[];
}

interface OrderRepositoryOutcomes {
  create(order: Order): Promise<unknown>;
  update(order: Order): Promise<unknown>;
  delete(orderId: string): Promise<unknown>;
}

export class OrderService implements OrderServicePort {
  private readonly idGenerator: () => string;
  private readonly clock: () => Date;

  public constructor(repository: OrderRepository, options?: OrderServiceOptions);
  public constructor(
    repository: OrderRepository,
    idGenerator?: () => string,
    clock?: () => Date,
  );
  public constructor(
    private readonly repository: OrderRepository,
    optionsOrIdGenerator: OrderServiceOptions | (() => string) = {},
    clock?: () => Date,
  ) {
    const options: OrderServiceOptions =
      typeof optionsOrIdGenerator === 'function'
        ? { idGenerator: optionsOrIdGenerator, clock }
        : optionsOrIdGenerator;

    this.idGenerator = options.idGenerator ?? options.generateId ?? (() => randomUUID());
    this.clock = options.clock ?? options.now ?? (() => new Date());
  }

  public async create(input: CreateOrderInput): Promise<Order> {
    throw new Error('TODO(reto): create');
  }

  public async getById(orderId: string): Promise<Order> {
    throw new Error('TODO(reto): getById');
  }

  public async update(orderId: string, input: UpdateOrderInput): Promise<Order> {
    throw new Error('TODO(reto): update');
  }

  public async delete(orderId: string): Promise<void> {
    throw new Error('TODO(reto): delete');
  }

  private buildOrder(input: CreateOrderInput): Order {
    throw new Error('TODO(reto): buildOrder');
  }

  private outcomes(): OrderRepositoryOutcomes {
    throw new Error('TODO(reto): outcomes');
  }
}

function validateCreateInput(input: CreateOrderInput): CreateOrderInput {
  if (typeof input !== 'object' || input === null) {
    throw new ValidationError('La orden debe incluir un cliente y al menos un item.');
  }

  return {
    customerId: requireText(input.customerId, 'customerId'),
    items: validateItems(input.items),
  };
}

function validateUpdateInput(input: UpdateOrderInput): NormalizedUpdateOrderInput {
  if (typeof input !== 'object' || input === null) {
    throw new ValidationError('La actualización debe incluir un cliente y al menos un item.');
  }

  return {
    customerId: requireText(input.customerId, 'customerId'),
    status:
      input.status === undefined ? undefined : requireText(input.status, 'status'),
    items: validateItems(input.items),
  };
}

function validateItems(items: OrderItemInput[]): OrderItemInput[] {
  if (!Array.isArray(items) || items.length === 0) {
    throw new ValidationError('La orden debe incluir al menos un item.');
  }

  return items.map((item, index) => {
    if (typeof item !== 'object' || item === null) {
      throw new ValidationError(`El item ${index + 1} no es válido.`);
    }

    const productId = requireText(item.productId, `items[${index}].productId`);
    const quantity = item.quantity;
    const unitPrice = item.unitPrice;

    if (!Number.isSafeInteger(quantity) || quantity <= 0) {
      throw new ValidationError(
        `La cantidad del item ${index + 1} debe ser un entero positivo.`,
      );
    }

    if (!Number.isSafeInteger(unitPrice) || unitPrice < 0) {
      throw new ValidationError(
        `El precio unitario del item ${index + 1} debe ser un entero no negativo.`,
      );
    }

    return { productId, quantity, unitPrice };
  });
}

function requireIdentifier(value: string, field: string): string {
  return requireText(value, field);
}

function requireText(value: unknown, field: string): string {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new ValidationError(`El campo ${field} es obligatorio.`);
  }
  return value.trim();
}

function translateValidationError(error: unknown): unknown {
  if (error instanceof InvalidOrderError) {
    return new ValidationError(error.message);
  }
  return error;
}

export { ValidationError as OrderValidationError };