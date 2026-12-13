variable "table_name" {
  description = "Nombre físico de la tabla DynamoDB donde se almacenan las órdenes."
  type        = string
  default     = "orders-dev"

  validation {
    condition     = can(regex("^[A-Za-z0-9_.-]{3,255}$", var.table_name))
    error_message = "El nombre de la tabla debe tener entre 3 y 255 caracteres y solo puede contener letras, números, guiones, guiones bajos y puntos."
  }
}

variable "environment" {
  description = "Nombre del ambiente en el que se aprovisiona la tabla, por ejemplo dev, qa o prod."
  type        = string
  default     = "dev"

  validation {
    condition     = can(regex("^[a-z0-9][a-z0-9-]{0,30}[a-z0-9]$", var.environment))
    error_message = "El ambiente debe tener entre 2 y 32 caracteres, usar minúsculas, números o guiones, y comenzar y terminar con un carácter alfanumérico."
  }
}

variable "application_name" {
  description = "Nombre de la aplicación que se publica en la etiqueta obligatoria Application."
  type        = string
  default     = "orders-service"

  validation {
    condition     = can(regex("^[A-Za-z0-9][A-Za-z0-9-]{1,62}[A-Za-z0-9]$", var.application_name))
    error_message = "El nombre de la aplicación debe tener entre 3 y 64 caracteres, usar letras, números o guiones, y comenzar y terminar con un carácter alfanumérico."
  }
}

variable "managed_by" {
  description = "Herramienta o equipo responsable del aprovisionamiento, publicado en la etiqueta ManagedBy."
  type        = string
  default     = "terraform"

  validation {
    condition     = can(regex("^[A-Za-z0-9][A-Za-z0-9 ._/-]{0,62}[A-Za-z0-9]$", var.managed_by))
    error_message = "ManagedBy debe tener entre 2 y 64 caracteres, sin espacios al inicio o al final, y solo puede contener letras, números, espacios, puntos, guiones, barras y guiones bajos."
  }
}

variable "tags" {
  description = "Etiquetas adicionales para la tabla. Se combinan con Application, Environment y ManagedBy."
  type        = map(string)
  default     = {}

  validation {
    condition = length(var.tags) <= 50 && alltrue([
      for tag_key, tag_value in var.tags :
      length(tag_key) >= 1 &&
      length(tag_key) <= 128 &&
      length(tag_value) <= 256 &&
      length(trimspace(tag_key)) == length(tag_key) &&
      !startswith(tag_key, "aws:")
    ])
    error_message = "Se permiten hasta 50 etiquetas adicionales; cada clave debe tener entre 1 y 128 caracteres, sin espacios externos ni prefijo aws:, y cada valor hasta 256 caracteres."
  }
}

variable "deletion_protection_enabled" {
  description = "Indica si DynamoDB debe rechazar la eliminación de la tabla. Debe habilitarse en ambientes persistentes."
  type        = bool
  default     = false
}