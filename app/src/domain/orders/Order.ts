import { InvalidOrderError } from './errors';
import {
  DEFAULT_ORDER_STATUS,
  ORDER_STATUSES,
  calculateTotalAmount,
  normalizeIdentifier,
  normalizeOrderItems,
  normalizeOrderStatus,
} from './OrderInput';
import type {
  CreateOrderInput,
  OrderItemInput,
  UpdateOrderInput,
} from './OrderInput';

export { DEFAULT_ORDER_STATUS, ORDER_STATUSES };
export type { CreateOrderInput, OrderItemInput, UpdateOrderInput };

export type OrderStatus = string;

export interface OrderItem {
  readonly productId: string;
  readonly quantity: number;
  readonly unitPrice: number;
}

export interface OrderProps {
  readonly orderId: string;
  readonly customerId: string;
  readonly status: OrderStatus;
  readonly items: readonly OrderItemInput[];
  readonly totalAmount?: number;
  readonly createdAt: Date | string;
  readonly updatedAt: Date | string;
}

export interface OrderSnapshot {
  orderId: string;
  customerId: string;
  status: OrderStatus;
  items: OrderItem[];
  totalAmount: number;
  createdAt: string;
  updatedAt: string;
}

export interface OrderSummarySnapshot {
  orderId: string;
  customerId: string;
  status: OrderStatus;
  totalAmount: number;
  createdAt: string;
}

export type OrderResponse = OrderSnapshot;
export type OrderSummaryResponse = OrderSummarySnapshot;

function toValidDate(value: Date | string, field: string): Date {
  let date: Date;

  if (value instanceof Date) {
    date = new Date(value.getTime());
  } else if (typeof value === 'string' && value.trim() !== '') {
    date = new Date(value);
  } else {
    throw new InvalidOrderError(`La fecha ${field} no es válida.`, { field });
  }

  if (!Number.isFinite(date.getTime())) {
    throw new InvalidOrderError(`La fecha ${field} no es válida.`, { field });
  }
  return date;
}

function copyItems(items: readonly OrderItemInput[]): OrderItem[] {
  return items.map((item) =>
    Object.freeze({
      productId: item.productId,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
    }),
  );
}

/**
 * Entidad de dominio de una orden. Es agnóstica de transporte y persistencia:
 * su estado solo cambia mediante reglas explícitas del propio agregado.
 */
export class Order {
  public readonly orderId: string;

  private _customerId: string;
  private _status: OrderStatus;
  private _items: OrderItem[];
  private _totalAmount: number;
  private readonly _createdAt: Date;
  private _updatedAt: Date;

  constructor(props: OrderProps) {
    this.orderId = normalizeIdentifier(props.orderId, 'orderId');
    this._customerId = normalizeIdentifier(props.customerId, 'customerId');
    this._status = normalizeOrderStatus(props.status);
    this._items = copyItems(normalizeOrderItems(props.items));
    this._totalAmount = calculateTotalAmount(this._items);
    this._createdAt = toValidDate(props.createdAt, 'createdAt');
    this._updatedAt = toValidDate(props.updatedAt, 'updatedAt');
  }

  public static rehydrate(props: OrderProps): Order {
    return new Order(props);
  }

  public static reconstitute(props: OrderProps): Order {
    return new Order(props);
  }

  public static fromPersistence(props: OrderProps): Order {
    return new Order(props);
  }

  public static fromSnapshot(snapshot: OrderSnapshot): Order {
    return new Order(snapshot);
  }

  public static fromPrimitives(snapshot: OrderSnapshot): Order {
    return new Order(snapshot);
  }

  public get customerId(): string {
    return this._customerId;
  }

  public get status(): OrderStatus {
    return this._status;
  }

  public get items(): readonly OrderItem[] {
    return this._items.map((item) => ({ ...item }));
  }

  public get totalAmount(): number {
    return this._totalAmount;
  }

  public get total(): number {
    return this._totalAmount;
  }

  public get createdAt(): Date {
    return new Date(this._createdAt.getTime());
  }

  public get updatedAt(): Date {
    return new Date(this._updatedAt.getTime());
  }

  public get itemCount(): number {
    return this._items.length;
  }

  public get id(): string {
    return this.orderId;
  }

  public changeStatus(status: OrderStatus, now: Date | string = new Date()): this {
    this._status = normalizeOrderStatus(status);
    this._updatedAt = this.nextUpdatedAt(now);
    return this;
  }

  public updateStatus(status: OrderStatus, now: Date | string = new Date()): this {
    return this.changeStatus(status, now);
  }

  public hasStatus(status: OrderStatus): boolean {
    return this._status === status;
  }

  public recalculateTotal(): number {
    this._totalAmount = calculateTotalAmount(this._items);
    return this._totalAmount;
  }

  public toSnapshot(): OrderSnapshot {
    return {
      orderId: this.orderId,
      customerId: this._customerId,
      status: this._status,
      items: this._items.map((item) => ({ ...item })),
      totalAmount: this._totalAmount,
      createdAt: this._createdAt.toISOString(),
      updatedAt: this._updatedAt.toISOString(),
    };
  }

  public toPrimitives(): OrderSnapshot {
    return this.toSnapshot();
  }

  public toPersistence(): OrderSnapshot {
    return this.toSnapshot();
  }

  public toSummary(): OrderSummarySnapshot {
    return {
      orderId: this.orderId,
      customerId: this._customerId,
      status: this._status,
      totalAmount: this._totalAmount,
      createdAt: this._createdAt.toISOString(),
    };
  }

  public toOrderSummary(): OrderSummarySnapshot {
    return this.toSummary();
  }

  public toJSON(): OrderSnapshot {
    return this.toSnapshot();
  }

  public equals(other: Order): boolean {
    return other instanceof Order && other.orderId === this.orderId;
  }

  private nextUpdatedAt(value: Date | string): Date {
    const candidate = toValidDate(value, 'updatedAt');
    const minimumTime = this._updatedAt.getTime() + 1;
    return candidate.getTime() >= minimumTime ? candidate : new Date(minimumTime);
  }
}