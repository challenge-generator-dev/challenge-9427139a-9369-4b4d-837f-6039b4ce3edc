import {
  CreateTableCommand,
  DescribeTableCommand,
  DynamoDBClient,
} from '@aws-sdk/client-dynamodb';
import { createOrdersTable } from '../infrastructure/dynamodb/createOrdersTable';
import { OrdersTableConfig } from '../infrastructure/dynamodb/OrdersTableConfig';
import { OrdersTableProvisioningError } from '../infrastructure/dynamodb/OrdersTableProvisioningError';

function clientDouble(send: jest.Mock): DynamoDBClient {
  return { send } as unknown as DynamoDBClient;
}

function tableConfig(tableName: string): OrdersTableConfig {
  return { tableName } as OrdersTableConfig;
}

function resourceNotFound(): Error {
  return Object.assign(new Error('Table not found'), {
    name: 'ResourceNotFoundException',
  });
}

describe('createOrdersTable', () => {
  it('crea la tabla local cuando no existe', async () => {
    const send = jest
      .fn()
      .mockRejectedValueOnce(resourceNotFound())
      .mockResolvedValueOnce({})
      .mockResolvedValueOnce({ Table: { TableStatus: 'ACTIVE' } });
    const client = clientDouble(send);

    await createOrdersTable(client, tableConfig('Orders'));

    const commands = send.mock.calls.map((call) => call[0]);
    expect(commands[0]).toBeInstanceOf(DescribeTableCommand);
    expect(commands[1]).toBeInstanceOf(CreateTableCommand);

    const createInput = (commands[1] as CreateTableCommand).input;
    expect(createInput.TableName).toBe('Orders');
    expect(createInput.KeySchema).toEqual([{ AttributeName: 'orderId', KeyType: 'HASH' }]);
    expect(createInput.AttributeDefinitions).toEqual([
      { AttributeName: 'orderId', AttributeType: 'S' },
    ]);

    expect(commands[2]).toBeInstanceOf(DescribeTableCommand);
    expect((commands[2] as DescribeTableCommand).input.TableName).toBe('Orders');
  });

  it('no recrea una tabla activa', async () => {
    const send = jest.fn().mockResolvedValue({ Table: { TableStatus: 'ACTIVE' } });
    const client = clientDouble(send);

    await createOrdersTable(client, tableConfig('Orders'));

    expect(send).toHaveBeenCalledTimes(1);
    expect(send.mock.calls.some((call) => call[0] instanceof CreateTableCommand)).toBe(false);
  });

  it('rechaza una configuración sin nombre de tabla', async () => {
    const send = jest.fn();
    const client = clientDouble(send);

    await expect(createOrdersTable(client, tableConfig('   '))).rejects.toBeInstanceOf(
      OrdersTableProvisioningError,
    );
    expect(send).not.toHaveBeenCalled();
  });

  it('reporta un fallo del proveedor', async () => {
    const send = jest.fn().mockRejectedValue(new Error('connection refused'));
    const client = clientDouble(send);

    await expect(createOrdersTable(client, tableConfig('Orders'))).rejects.toBeInstanceOf(
      OrdersTableProvisioningError,
    );
    expect(send).toHaveBeenCalledTimes(1);
  });

  describe('con temporizadores controlados', () => {
    beforeEach(() => {
      jest.useFakeTimers();
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('agota la espera si la tabla nunca queda activa', async () => {
      const send = jest.fn().mockResolvedValue({ Table: { TableStatus: 'CREATING' } });
      const client = clientDouble(send);

      const promise = createOrdersTable(client, tableConfig('Orders'));
      const assertion = expect(promise).rejects.toBeInstanceOf(OrdersTableProvisioningError);

      await jest.advanceTimersByTimeAsync(30_000);

      await assertion;
    });
  });
});