import type { Order } from '../../domain/orders/Order';
import type { OrderInput, UpdateOrderInput } from '../../domain/orders/OrderInput';

/**
 * Puerto de entrada para los casos de uso de ordenes.
 *
 * Los adaptadores de entrada dependen de este contrato y no de la
 * implementacion concreta, manteniendo la logica de aplicacion independiente
 * del transporte y de la persistencia.
 */
export interface OrderServicePort {
  /** Crea una orden valida y devuelve su estado persistido. */
  create(input: OrderInput): Promise<Order>;

  /** Recupera una orden por su identificador o propaga el error de negocio. */
  getById(orderId: string): Promise<Order>;

  /** Actualiza los datos editables de una orden existente. */
  update(orderId: string, input: UpdateOrderInput): Promise<Order>;

  /** Elimina una orden existente. */
  delete(orderId: string): Promise<void>;
}