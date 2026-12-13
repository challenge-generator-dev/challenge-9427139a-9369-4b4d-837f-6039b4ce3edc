import { OrderPage } from './OrderPage';

/**
 * Criterios de lectura paginada expresados en términos del dominio.
 *
 * El cursor es opaco para los consumidores: su codificación y la clave desde
 * la que continúa la lectura son responsabilidad del adaptador de persistencia.
 */
export interface OrderPageQuery {
  readonly limit?: number | null;
  readonly cursor?: string | null;
}

/**
 * Puerto de salida para consultas paginadas de órdenes.
 *
 * El dominio define este contrato y la infraestructura lo implementa. Los
 * consumidores no conocen detalles de DynamoDB, como claves de continuación,
 * expresiones de proyección o clientes del SDK.
 */
export interface OrderPageRepository {
  fetchPage(query: OrderPageQuery): Promise<OrderPage>;
}