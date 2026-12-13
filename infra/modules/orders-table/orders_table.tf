# Tabla de órdenes para el entorno que invoca el módulo.
# La clave de partición coincide con el atributo orderId que utiliza la API.
locals {
  base_tags = {
    Application = var.application_name
    Environment = var.environment
    ManagedBy   = var.managed_by
  }
}

resource "aws_dynamodb_table" "orders" {
  name         = var.table_name
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "orderId"

  attribute {
    name = "orderId"
    type = "S"
  }

  # El cifrado del lado del servidor protege los datos almacenados en reposo.
  server_side_encryption {
    enabled = true
  }

  # La recuperación a un punto en el tiempo permite restaurar la tabla ante
  # escrituras o eliminaciones accidentales dentro de la ventana soportada.
  point_in_time_recovery {
    enabled = true
  }

  # En ambientes efímeros puede desactivarse para permitir su destrucción;
  # en producción debe mantenerse habilitada junto con el control de cambios.
  deletion_protection_enabled = var.deletion_protection_enabled

  # Las etiquetas adicionales se combinan con las obligatorias del módulo.
  tags = merge(local.base_tags, var.tags)
}