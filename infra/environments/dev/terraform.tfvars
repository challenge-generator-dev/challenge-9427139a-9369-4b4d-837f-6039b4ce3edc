# Valores del entorno de desarrollo para aprovisionar la tabla de órdenes.
# Este archivo contiene únicamente configuración no sensible: las credenciales
# deben provenir del entorno de ejecución, del perfil local de AWS o del rol IAM
# asignado al pipeline. No agregar access keys, tokens ni secretos en este archivo.

region = "us-east-1"

# Nombre físico de la tabla utilizado por la aplicación en desarrollo.
table_name      = "pragma-orders-dev"
environment     = "dev"
application_name = "pragma-orders"
managed_by      = "terraform"

# En desarrollo se permite destruir y volver a crear la tabla para facilitar
# pruebas aisladas. Los entornos persistentes deben habilitar esta protección.
deletion_protection_enabled = false

# Etiquetas adicionales para identificar responsabilidad, finalidad y ciclo de
# vida del recurso. El módulo agrega Application, Environment y ManagedBy.
tags = {
  Owner              = "pragma-engineering"
  Purpose            = "desarrollo-crud-ordenes-dynamodb"
  CostCenter         = "engineering"
  DataClassification = "internal"
  Lifecycle          = "ephemeral"
  Repository         = "pragma-orders-dynamodb"
}