// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { ValidationError } from '../../domain/orders/errors';
import { OrderPage } from '../../domain/orders/OrderPage';
import { OrderPageQuery, OrderPageRepository } from '../../domain/orders/OrderPageRepository';
import { OrderQueryServicePort } from './OrderQueryServicePort';

export class OrderQueryService implements OrderQueryServicePort {
  private static readonly DEFAULT_LIMIT = 20;
  private static readonly MIN_LIMIT = 1;
  private static readonly MAX_LIMIT = 100;

  public constructor(private readonly repository: OrderPageRepository) {}

  public async list(query?: OrderPageQuery): Promise<OrderPage> {
    throw new Error('TODO(reto): list');
  }

  private resolveLimit(limit: number | null | undefined): number {
    throw new Error('TODO(reto): resolveLimit');
  }
}