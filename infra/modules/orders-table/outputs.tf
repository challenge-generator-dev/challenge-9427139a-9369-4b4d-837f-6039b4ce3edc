# Estas salidas permiten que el entorno raíz publique los datos necesarios
# para configurar la aplicación sin duplicar nombres ni construir ARN manualmente.
output "orders_table_name" {
  description = "Nombre físico de la tabla de órdenes para la variable de entorno de la aplicación."
  value       = aws_dynamodb_table.orders.name
}

output "orders_table_arn" {
  description = "ARN de la tabla de órdenes para construir permisos IAM de mínimo privilegio."
  value       = aws_dynamodb_table.orders.arn
}

output "orders_table_hash_key" {
  description = "Nombre de la clave de partición que la API debe enviar en cada operación."
  value       = aws_dynamodb_table.orders.hash_key
}

output "orders_table_id" {
  description = "Identificador asignado por DynamoDB, útil para referencias y verificaciones del aprovisionamiento."
  value       = aws_dynamodb_table.orders.id
}

output "orders_table_billing_mode" {
  description = "Modo de facturación efectivo de la tabla para comprobar que se mantiene bajo demanda."
  value       = aws_dynamodb_table.orders.billing_mode
}

output "orders_table_deletion_protection_enabled" {
  description = "Estado efectivo de la protección contra eliminación aplicado a la tabla."
  value       = aws_dynamodb_table.orders.deletion_protection_enabled
}