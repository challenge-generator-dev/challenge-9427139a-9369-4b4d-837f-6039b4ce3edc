# Salidas públicas de la composición raíz.
#
# Se reexportan las salidas del módulo para que una canalización o la ejecución
# del backend pueda obtener el nombre y el ARN sin reconstruir cadenas. El
# atributo de clave permite comprobar que el contrato de persistencia usa
# orderId como clave de partición, sin sort key ni índices adicionales.
#
# Ejemplos de consumo después de terraform apply:
#   terraform output orders_table_name
#   terraform output orders_table_arn
#   terraform output -json

output "orders_table_name" {
  description = "Nombre físico de la tabla para configurar el acceso del backend sin duplicar identificadores."
  value       = module.orders_table.orders_table_name
}

output "orders_table_arn" {
  description = "ARN de la tabla para construir permisos IAM de mínimo privilegio para la ejecución del backend."
  value       = module.orders_table.orders_table_arn
}

output "orders_table_hash_key" {
  description = "Atributo de clave de partición de la tabla; debe coincidir con orderId en las operaciones de la API."
  value       = module.orders_table.orders_table_hash_key
}

output "orders_table_id" {
  description = "Identificador asignado por DynamoDB, útil para verificaciones posteriores al aprovisionamiento."
  value       = module.orders_table.orders_table_id
}

output "orders_table_billing_mode" {
  description = "Modo de facturación efectivo para confirmar que la tabla permanece bajo demanda."
  value       = module.orders_table.orders_table_billing_mode
}

output "orders_table_deletion_protection_enabled" {
  description = "Estado efectivo de la protección contra eliminación para validar la configuración del ambiente."
  value       = module.orders_table.orders_table_deletion_protection_enabled
}