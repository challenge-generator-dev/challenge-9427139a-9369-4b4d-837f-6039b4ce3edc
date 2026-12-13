# Composición raíz del aprovisionamiento de DynamoDB.
#
# La definición de la tabla no se repite en este archivo: la composición
# únicamente conecta las variables del entorno con el módulo reutilizable
# orders-table. Así, el mismo módulo puede consumirse desde otro ambiente
# sin copiar recursos ni reconstruir nombres o ARN manualmente.
#
# Flujo de ejecución desde este directorio:
#   terraform init
#   terraform plan -var="table_name=orders-dev" -var="environment=dev"
#   terraform apply
#
# Las credenciales se resuelven mediante la cadena estándar del proveedor de
# AWS: variables de entorno, perfil compartido o rol de ejecución. No se
# declaran access keys, secretos ni perfiles personales en este código.

module "orders_table" {
  source = "./modules/orders-table"

  # Identidad física de la tabla y metadatos obligatorios del aprovisionamiento.
  table_name       = var.table_name
  environment      = var.environment
  application_name = var.application_name
  managed_by       = var.managed_by

  # El módulo combina estas etiquetas adicionales con Application,
  # Environment y ManagedBy. En desarrollo el mapa puede permanecer vacío.
  tags = var.tags

  # El valor por defecto permite destruir entornos efímeros. Para ambientes
  # persistentes debe activarse mediante -var o las variables de la canalización,
  # evitando que una destrucción accidental elimine la tabla de órdenes.
  deletion_protection_enabled = var.deletion_protection_enabled
}