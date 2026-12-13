import { OrderQueryService } from '../application/orders/OrderQueryService';
import { InvalidCursorError, ValidationError } from '../domain/orders/errors';
import { OrderPage, OrderSummarySnapshot } from '../domain/orders/OrderPage';
import { OrderPageQuery, OrderPageRepository } from '../domain/orders/OrderPageRepository';
import { DynamoOrderPageRepository } from '../infrastructure/dynamodb/DynamoOrderPageRepository';

function summary(orderId: string): OrderSummarySnapshot {
  return {
    orderId,
    customerId: 'customer-1',
    status: 'PENDING',
    totalAmount: 250,
    createdAt: '2026-01-01T00:00:00.000Z',
  };
}

interface CapturedCommand {
  readonly input: Record<string, any>;
}

function createDynamoDouble(handler: (command: CapturedCommand) => unknown): {
  documentClient: unknown;
  commands: CapturedCommand[];
} {
  const commands: CapturedCommand[] = [];
  const documentClient = {
    send: async (command: CapturedCommand): Promise<unknown> => {
      commands.push(command);
      return handler(command);
    },
  };
  return { documentClient, commands };
}

function createQueryRepositoryDouble(
  handler: (query: OrderPageQuery) => OrderPage | Promise<OrderPage>,
): { repository: OrderPageRepository; fetchPage: jest.Mock } {
  const fetchPage = jest.fn(async (query: OrderPageQuery): Promise<OrderPage> => handler(query));
  return {
    repository: { fetchPage } as unknown as OrderPageRepository,
    fetchPage,
  };
}

describe('DynamoOrderPageRepository', () => {
  it('lee solo la primera página solicitada', async () => {
    const double = createDynamoDouble(() => ({
      Items: [summary('order-1'), summary('order-2')],
      LastEvaluatedKey: { orderId: 'order-2' },
    }));
    const repository = new DynamoOrderPageRepository(double.documentClient as never, 'Orders');

    const page = await repository.fetchPage({ limit: 2 });

    expect(double.commands).toHaveLength(1);
    const input = double.commands[0].input;
    expect(input.TableName).toBe('Orders');
    expect(input.Limit).toBe(2);
    expect(input.ExclusiveStartKey).toBeUndefined();
    expect(input.ProjectionExpression).toContain('orderId');
    expect(input.ProjectionExpression).toContain('customerId');
    expect(input.ProjectionExpression).toContain('totalAmount');
    expect(input.ProjectionExpression).toContain('createdAt');
    expect(input.ProjectionExpression).toContain('#status');
    expect(input.ExpressionAttributeNames).toEqual({ '#status': 'status' });
    expect(page.items).toHaveLength(2);
    expect(page.items.map((item) => item.orderId)).toEqual(['order-1', 'order-2']);
    expect(typeof page.nextCursor).toBe('string');
    expect(page.nextCursor).not.toBe('');
  });

  it('continúa desde el cursor sin repetir su clave', async () => {
    const cursor = OrderPage.encodeCursor({ orderId: 'order-2' });
    const double = createDynamoDouble(() => ({
      Items: [summary('order-3')],
    }));
    const repository = new DynamoOrderPageRepository(double.documentClient as never, 'Orders');

    const page = await repository.fetchPage({ limit: 2, cursor });

    expect(double.commands[0].input.ExclusiveStartKey).toEqual({ orderId: 'order-2' });
    expect(page.items.map((item) => item.orderId)).toEqual(['order-3']);
  });

  it('omite nextCursor cuando no hay más datos', async () => {
    const double = createDynamoDouble(() => ({
      Items: [summary('order-1')],
    }));
    const repository = new DynamoOrderPageRepository(double.documentClient as never, 'Orders');

    const page = await repository.fetchPage({ limit: 2 });

    expect(page.items).toHaveLength(1);
    expect(page.nextCursor).toBeNull();
  });

  it('rechaza un cursor malformado antes de consultar', async () => {
    const double = createDynamoDouble(() => ({ Items: [] }));
    const repository = new DynamoOrderPageRepository(double.documentClient as never, 'Orders');

    await expect(repository.fetchPage({ limit: 2, cursor: '%%%' })).rejects.toBeInstanceOf(
      InvalidCursorError,
    );
    expect(double.commands).toHaveLength(0);
  });

  it('no convierte un fallo de DynamoDB en una página vacía', async () => {
    const double = createDynamoDouble(() => {
      throw new Error('DynamoDB unavailable');
    });
    const repository = new DynamoOrderPageRepository(double.documentClient as never, 'Orders');

    await expect(repository.fetchPage({ limit: 2 })).rejects.toThrow('DynamoDB unavailable');
  });
});

describe('OrderQueryService', () => {
  it('usa el límite por defecto', async () => {
    const page = new OrderPage([summary('order-1')], null);
    const double = createQueryRepositoryDouble(() => page);
    const service = new OrderQueryService(double.repository);

    const result = await service.list();

    expect(double.fetchPage).toHaveBeenCalledTimes(1);
    expect(double.fetchPage.mock.calls[0][0].limit).toBe(20);
    expect(result).toBe(page);
  });

  it('respeta un límite y cursor válidos', async () => {
    const page = new OrderPage([summary('order-2')], null);
    const double = createQueryRepositoryDouble(() => page);
    const service = new OrderQueryService(double.repository);

    const result = await service.list({ limit: 25, cursor: 'cursor-opaco' });

    expect(double.fetchPage).toHaveBeenCalledWith({ limit: 25, cursor: 'cursor-opaco' });
    expect(result).toBe(page);
  });

  it('rechaza un límite fuera de rango sin consultar', async () => {
    for (const limit of [0, 101]) {
      const double = createQueryRepositoryDouble(() => OrderPage.empty());
      const service = new OrderQueryService(double.repository);

      await expect(service.list({ limit })).rejects.toBeInstanceOf(ValidationError);
      expect(double.fetchPage).not.toHaveBeenCalled();
    }
  });

  it('rechaza un límite no entero', async () => {
    const double = createQueryRepositoryDouble(() => OrderPage.empty());
    const service = new OrderQueryService(double.repository);

    await expect(service.list({ limit: 1.5 })).rejects.toBeInstanceOf(ValidationError);
    expect(double.fetchPage).not.toHaveBeenCalled();
  });

  it('propaga cursor inválido y fallos del repositorio', async () => {
    const cursorError = new InvalidCursorError();
    const invalidCursorDouble = createQueryRepositoryDouble(() => {
      throw cursorError;
    });
    const serviceWithInvalidCursor = new OrderQueryService(invalidCursorDouble.repository);

    await expect(serviceWithInvalidCursor.list({ cursor: 'cursor-invalido' })).rejects.toBe(
      cursorError,
    );

    const outage = new Error('DynamoDB unavailable');
    const outageDouble = createQueryRepositoryDouble(() => {
      throw outage;
    });
    const serviceWithOutage = new OrderQueryService(outageDouble.repository);

    await expect(serviceWithOutage.list({ limit: 10 })).rejects.toBe(outage);
  });
});