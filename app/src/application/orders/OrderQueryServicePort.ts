import { OrderPage } from '../../domain/orders/OrderPage';
import { OrderPageQuery } from '../../domain/orders/OrderPageRepository';

/**
 * Puerto de entrada que expone el caso de uso de consulta paginada de órdenes.
 *
 * Recibe criterios de lectura y devuelve una página del dominio, manteniendo
 * a los adaptadores HTTP y de persistencia fuera de la definición del contrato.
 */
export interface OrderQueryServicePort {
  list(query?: OrderPageQuery): Promise<OrderPage>;
}