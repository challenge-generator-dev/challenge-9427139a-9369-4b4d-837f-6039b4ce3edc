import express from 'express';
import request from 'supertest';

import { createOrdersRouter } from '../adapters/inbound/http/orders/createOrdersRouter';
import { OrderService } from '../application/orders/OrderService';
import { OrderServicePort } from '../application/orders/OrderServicePort';
import { CreateOrderInput, OrderItemInput, UpdateOrderInput } from '../domain/orders/OrderInput';
import { Order } from '../domain/orders/Order';
import { OrderRepository } from '../domain/orders/OrderRepository';
import {
  DomainError,
  OrderConflictError,
  OrderNotFoundError,
  ValidationError,
} from '../domain/orders/errors';
import { DynamoOrderRepository } from '../infrastructure/dynamodb/DynamoOrderRepository';

const NOW = new Date('2026-01-02T03:04:05.000Z');

function buildOrder(orderId: string, customerId: string, items: OrderItemInput[]): Order {
  return Order.create({ customerId, items }, { orderId, now: NOW });
}

function conditionalCheckFailed(): Error {
  const error = new Error('The conditional request failed');
  error.name = 'ConditionalCheckFailedException';
  return error;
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

function createRepositoryDouble(overrides: {
  create?: (order: Order) => Promise<unknown>;
  findById?: (orderId: string) => Promise<Order | null>;
  update?: (order: Order) => Promise<unknown>;
  delete?: (orderId: string) => Promise<unknown>;
} = {}) {
  const store = new Map<string, Order>();
  const create = jest.fn(async (order: Order): Promise<unknown> => {
    if (overrides.create) {
      return overrides.create(order);
    }
    store.set(order.orderId, order);
    return undefined;
  });
  const findById = jest.fn(async (orderId: string): Promise<Order | null> => {
    if (overrides.findById) {
      return overrides.findById(orderId);
    }
    return store.get(orderId) ?? null;
  });
  const update = jest.fn(async (order: Order): Promise<unknown> => {
    if (overrides.update) {
      return overrides.update(order);
    }
    store.set(order.orderId, order);
    return undefined;
  });
  const remove = jest.fn(async (orderId: string): Promise<unknown> => {
    if (overrides.delete) {
      return overrides.delete(orderId);
    }
    return store.delete(orderId);
  });

  const repository = {
    create,
    findById,
    update,
    delete: remove,
  } as unknown as OrderRepository;

  return { repository, store, create, findById, update, delete: remove };
}

function createHttpServiceDouble(overrides: {
  create?: (input: CreateOrderInput) => Promise<Order>;
  getById?: (orderId: string) => Promise<Order>;
  update?: (orderId: string, input: UpdateOrderInput) => Promise<Order>;
  delete?: (orderId: string) => Promise<void>;
} = {}) {
  const defaultOrder = buildOrder('order-1', 'customer-1', [
    { productId: 'product-1', quantity: 2, unitPrice: 100 },
  ]);

  const create = jest.fn(async (input: CreateOrderInput): Promise<Order> => {
    return overrides.create ? overrides.create(input) : defaultOrder;
  });
  const getById = jest.fn(async (orderId: string): Promise<Order> => {
    return overrides.getById ? overrides.getById(orderId) : defaultOrder;
  });
  const update = jest.fn(async (orderId: string, input: UpdateOrderInput): Promise<Order> => {
    return overrides.update ? overrides.update(orderId, input) : defaultOrder;
  });
  const remove = jest.fn(async (orderId: string): Promise<void> => {
    if (overrides.delete) {
      await overrides.delete(orderId);
    }
  });

  const port = {
    create,
    getById,
    update,
    delete: remove,
  } as unknown as OrderServicePort;

  return { port, create, getById, update, delete: remove };
}

function httpApp(service: OrderServicePort): express.Express {
  const app = express();
  app.use(createOrdersRouter(service));
  return app;
}

describe('DynamoOrderRepository', () => {
  it('persiste una orden nueva con escritura condicional', async () => {
    const order = buildOrder('order-1', 'customer-1', [
      { productId: 'product-1', quantity: 2, unitPrice: 100 },
    ]);
    const double = createDynamoDouble(() => ({}));
    const repository = new DynamoOrderRepository(double.documentClient as never, 'Orders');

    const result = await repository.create(order);

    expect(double.commands).toHaveLength(1);
    const input = double.commands[0].input;
    expect(input.TableName).toBe('Orders');
    expect(input.ConditionExpression).toBe('attribute_not_exists(orderId)');
    expect(input.Item).toMatchObject({
      orderId: 'order-1',
      customerId: 'customer-1',
      totalAmount: 200,
    });
    expect(result.orderId).toBe('order-1');
  });

  it('lee una orden existente por su clave', async () => {
    const stored = buildOrder('order-1', 'customer-1', [
      { productId: 'product-1', quantity: 1, unitPrice: 100 },
    ]);
    const double = createDynamoDouble(() => ({ Item: stored.toPersistence() }));
    const repository = new DynamoOrderRepository(double.documentClient as never, 'Orders');

    const found = await repository.findById('order-1');

    expect(found?.orderId).toBe('order-1');
    expect(double.commands[0].input.Key).toEqual({ orderId: 'order-1' });
  });

  it('devuelve null cuando la orden no existe', async () => {
    const double = createDynamoDouble(() => ({}));
    const repository = new DynamoOrderRepository(double.documentClient as never, 'Orders');

    await expect(repository.findById('missing')).resolves.toBeNull();
  });

  it('actualiza una orden existente', async () => {
    const order = buildOrder('order-1', 'customer-1', [
      { productId: 'product-1', quantity: 3, unitPrice: 100 },
    ]);
    const double = createDynamoDouble(() => ({}));
    const repository = new DynamoOrderRepository(double.documentClient as never, 'Orders');

    const result = await repository.update(order);

    expect(result).not.toBeNull();
    expect(double.commands[0].input.ConditionExpression).toBe('attribute_exists(orderId)');
  });

  it('no actualiza una orden inexistente', async () => {
    const order = buildOrder('missing', 'customer-1', [
      { productId: 'product-1', quantity: 1, unitPrice: 100 },
    ]);
    const double = createDynamoDouble(() => {
      throw conditionalCheckFailed();
    });
    const repository = new DynamoOrderRepository(double.documentClient as never, 'Orders');

    await expect(repository.update(order)).resolves.toBeNull();
  });

  it('elimina solo una orden existente', async () => {
    const existing = createDynamoDouble(() => ({}));
    const existingRepository = new DynamoOrderRepository(existing.documentClient as never, 'Orders');

    await expect(existingRepository.delete('order-1')).resolves.toBe(true);
    expect(existing.commands[0].input.ConditionExpression).toBe('attribute_exists(orderId)');

    const missing = createDynamoDouble(() => {
      throw conditionalCheckFailed();
    });
    const missingRepository = new DynamoOrderRepository(missing.documentClient as never, 'Orders');

    await expect(missingRepository.delete('missing')).resolves.toBe(false);
  });

  it('rechaza una creación duplicada como conflicto', async () => {
    const order = buildOrder('order-1', 'customer-1', [
      { productId: 'product-1', quantity: 1, unitPrice: 100 },
    ]);
    const double = createDynamoDouble(() => {
      throw conditionalCheckFailed();
    });
    const repository = new DynamoOrderRepository(double.documentClient as never, 'Orders');

    await expect(repository.create(order)).rejects.toBeInstanceOf(OrderConflictError);
  });

  it('propaga un fallo del cliente sin convertirlo en ausencia', async () => {
    const failure = new Error('DynamoDB unavailable');
    const double = createDynamoDouble(() => {
      throw failure;
    });
    const repository = new DynamoOrderRepository(double.documentClient as never, 'Orders');

    await expect(repository.findById('order-1')).rejects.toThrow();
    await expect(repository.delete('order-1')).rejects.toThrow();
  });
});

describe('OrderService', () => {
  const validInput: CreateOrderInput = {
    customerId: 'customer-1',
    items: [
      { productId: 'product-1', quantity: 2, unitPrice: 100 },
      { productId: 'product-2', quantity: 3, unitPrice: 50 },
    ],
  };

  it('crea una orden válida y calcula su total', async () => {
    const double = createRepositoryDouble();
    const service = new OrderService(double.repository, {
      idGenerator: () => 'order-1',
      clock: () => NOW,
    });

    const order = await service.create(validInput);

    expect(order.orderId).toBe('order-1');
    expect(order.totalAmount).toBe(350);
    expect(order.createdAt.toISOString()).toBe(NOW.toISOString());
    expect(double.create).toHaveBeenCalledTimes(1);
    expect((double.create.mock.calls[0][0] as Order).totalAmount).toBe(350);
  });

  it('rechaza items vacíos sin escribir', async () => {
    const double = createRepositoryDouble();
    const service = new OrderService(double.repository);

    await expect(service.create({ customerId: 'customer-1', items: [] })).rejects.toBeInstanceOf(
      DomainError,
    );
    expect(double.create).not.toHaveBeenCalled();
  });

  it('rechaza cantidades o precios inválidos', async () => {
    const double = createRepositoryDouble();
    const service = new OrderService(double.repository);

    await expect(
      service.create({
        customerId: 'customer-1',
        items: [{ productId: 'product-1', quantity: 0, unitPrice: 100 }],
      }),
    ).rejects.toBeInstanceOf(DomainError);
    await expect(
      service.create({
        customerId: 'customer-1',
        items: [{ productId: 'product-1', quantity: 1, unitPrice: -1 }],
      }),
    ).rejects.toBeInstanceOf(DomainError);
    expect(double.create).not.toHaveBeenCalled();
  });

  it('consulta una orden existente', async () => {
    const stored = buildOrder('order-1', 'customer-1', [
      { productId: 'product-1', quantity: 1, unitPrice: 100 },
    ]);
    const double = createRepositoryDouble();
    double.store.set(stored.orderId, stored);
    const service = new OrderService(double.repository);

    await expect(service.getById('order-1')).resolves.toBe(stored);
  });

  it('informa una orden inexistente', async () => {
    const double = createRepositoryDouble();
    const service = new OrderService(double.repository);

    await expect(service.getById('missing')).rejects.toBeInstanceOf(OrderNotFoundError);
  });

  it('actualiza una orden existente y recalcula el total', async () => {
    const existing = buildOrder('order-1', 'customer-1', [
      { productId: 'product-1', quantity: 1, unitPrice: 100 },
    ]);
    const double = createRepositoryDouble();
    double.store.set(existing.orderId, existing);
    const service = new OrderService(double.repository, {
      idGenerator: () => 'order-1',
      clock: () => NOW,
    });

    const updated = await service.update('order-1', {
      customerId: 'customer-1',
      status: 'CONFIRMED',
      items: [
        { productId: 'product-1', quantity: 2, unitPrice: 100 },
        { productId: 'product-2', quantity: 1, unitPrice: 25 },
      ],
    });

    expect(updated.orderId).toBe('order-1');
    expect(updated.totalAmount).toBe(225);
    expect(double.update).toHaveBeenCalledTimes(1);
    expect((double.update.mock.calls[0][0] as Order).totalAmount).toBe(225);
  });

  it('no actualiza ni elimina una orden inexistente', async () => {
    const existing = buildOrder('order-1', 'customer-1', [
      { productId: 'product-1', quantity: 1, unitPrice: 100 },
    ]);
    const updateDouble = createRepositoryDouble({ update: async () => null });
    updateDouble.store.set(existing.orderId, existing);
    const updateService = new OrderService(updateDouble.repository);

    await expect(
      updateService.update('order-1', {
        customerId: 'customer-1',
        status: 'CONFIRMED',
        items: [{ productId: 'product-1', quantity: 1, unitPrice: 100 }],
      }),
    ).rejects.toBeInstanceOf(OrderNotFoundError);

    const deleteDouble = createRepositoryDouble({ delete: async () => false });
    const deleteService = new OrderService(deleteDouble.repository);

    await expect(deleteService.delete('missing')).rejects.toBeInstanceOf(OrderNotFoundError);
  });
});

describe('createOrdersRouter', () => {
  const validBody = {
    customerId: 'customer-1',
    items: [{ productId: 'product-1', quantity: 2, unitPrice: 100 }],
  };

  it('crea una orden por HTTP', async () => {
    const service = createHttpServiceDouble();
    const response = await request(httpApp(service.port)).post('/orders').send(validBody);

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({
      orderId: 'order-1',
      customerId: 'customer-1',
      totalAmount: 200,
    });
    expect(service.create).toHaveBeenCalledTimes(1);
    const received = service.create.mock.calls[0][0] as CreateOrderInput;
    expect(received.customerId).toBe('customer-1');
    expect(received.items).toHaveLength(1);
  });

  it('consulta una orden por id', async () => {
    const service = createHttpServiceDouble();
    const response = await request(httpApp(service.port)).get('/orders/order-1');

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ orderId: 'order-1' });
    expect(service.getById).toHaveBeenCalledWith('order-1');
  });

  it('devuelve 404 al consultar una orden inexistente', async () => {
    const service = createHttpServiceDouble({
      getById: async () => {
        throw new OrderNotFoundError('missing');
      },
    });
    const response = await request(httpApp(service.port)).get('/orders/missing');

    expect(response.status).toBe(404);
    expect(response.body).not.toHaveProperty('stack');
    expect(JSON.stringify(response.body)).not.toContain(' at ');
  });

  it('devuelve 400 cuando la orden es inválida', async () => {
    const service = createHttpServiceDouble({
      create: async () => {
        throw new ValidationError('Los items de la orden no son válidos.');
      },
    });
    const response = await request(httpApp(service.port)).post('/orders').send(validBody);

    expect(response.status).toBe(400);
    expect(JSON.stringify(response.body)).toContain('items');
  });

  it('devuelve 409 ante una creación duplicada', async () => {
    const service = createHttpServiceDouble({
      create: async () => {
        throw new OrderConflictError('La orden ya existe.');
      },
    });
    const response = await request(httpApp(service.port)).post('/orders').send(validBody);

    expect(response.status).toBe(409);
  });

  it('actualiza y elimina con estados HTTP correctos', async () => {
    const service = createHttpServiceDouble();
    const app = httpApp(service.port);

    const putResponse = await request(app)
      .put('/orders/order-1')
      .send({
        customerId: 'customer-1',
        status: 'CONFIRMED',
        items: [{ productId: 'product-1', quantity: 2, unitPrice: 100 }],
      });
    expect(putResponse.status).toBe(200);
    expect(putResponse.body).toMatchObject({ orderId: 'order-1' });
    expect(service.update).toHaveBeenCalledWith('order-1', expect.any(Object));

    const deleteResponse = await request(app).delete('/orders/order-1');
    expect(deleteResponse.status).toBe(204);
    expect(deleteResponse.text ?? '').toBe('');
    expect(service.delete).toHaveBeenCalledWith('order-1');
  });

  it('oculta fallos internos', async () => {
    const service = createHttpServiceDouble({
      getById: async () => {
        throw new Error('dynamodb secret stack');
      },
    });
    const response = await request(httpApp(service.port)).get('/orders/order-1');

    expect(response.status).toBe(500);
    expect(response.body).not.toHaveProperty('stack');
    const serialized = JSON.stringify(response.body);
    expect(serialized).not.toContain('dynamodb secret stack');
    expect(serialized).not.toContain(' at ');
  });
});