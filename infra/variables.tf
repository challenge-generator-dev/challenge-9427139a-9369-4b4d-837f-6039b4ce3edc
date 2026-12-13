variable "aws_region" {
  description = "Región AWS de referencia para el entorno. El provider incluido fija us-east-1; si se parametriza en el futuro, ambos valores deben mantenerse alineados."
  type        = string
  default     = "us-east-1"
  nullable    = false

  validation {
    condition     = can(regex("^[a-z]{2}(-[a-z0-9]+)+-[0-9]+$", var.aws_region))
    error_message = "aws_region debe ser un identificador de región AWS válido, por ejemplo us-east-1, eu-west-1 o ap-southeast-2."
  }
}

variable "table_name" {
  description = "Nombre físico de la tabla DynamoDB donde se almacenan las órdenes. Debe coincidir con el nombre configurado en la aplicación."
  type        = string
  default     = "orders-dev"
  nullable    = false

  validation {
    condition     = can(regex("^[A-Za-z0-9_.-]{3,255}$", var.table_name))
    error_message = "El nombre de la tabla debe tener entre 3 y 255 caracteres y solo puede contener letras, números, guiones, guiones bajos y puntos."
  }
}

variable "environment" {
  description = "Nombre corto del ambiente, usado en las etiquetas y en la separación de los archivos de variables por entorno."
  type        = string
  default     = "dev"
  nullable    = false

  validation {
    condition     = can(regex("^[a-z0-9][a-z0-9-]{0,30}[a-z0-9]$", var.environment))
    error_message = "El ambiente debe tener entre 2 y 32 caracteres, usar minúsculas, números o guiones, y comenzar y terminar con un carácter alfanumérico."
  }
}

variable "application_name" {
  description = "Nombre de la aplicación publicado en la etiqueta obligatoria Application y usado para identificar el propietario lógico de la tabla."
  type        = string
  default     = "orders-service"
  nullable    = false

  validation {
    condition     = can(regex("^[A-Za-z0-9][A-Za-z0-9-]{1,62}[A-Za-z0-9]$", var.application_name))
    error_message = "El nombre de la aplicación debe tener entre 3 y 64 caracteres, usar letras, números o guiones, y comenzar y terminar con un carácter alfanumérico."
  }
}

variable "managed_by" {
  description = "Herramienta o equipo responsable del aprovisionamiento. Se publica en la etiqueta ManagedBy para distinguir recursos administrados por Terraform."
  type        = string
  default     = "terraform"
  nullable    = false

  validation {
    condition     = can(regex("^[A-Za-z0-9][A-Za-z0-9 ._/-]{0,62}[A-Za-z0-9]$", var.managed_by))
    error_message = "ManagedBy debe tener entre 2 y 64 caracteres, sin espacios al inicio o al final, y solo puede contener letras, números, espacios, puntos, guiones, barras y guiones bajos."
  }
}

variable "tags" {
  description = "Etiquetas adicionales para clasificar costos y propiedad. Se combinan con las etiquetas obligatorias Application, Environment y ManagedBy."
  type        = map(string)
  default     = {}
  nullable    = false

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
  description = "Controla la protección contra eliminación de DynamoDB. El valor false facilita recrear el entorno efímero de desarrollo; en ambientes persistentes debe establecerse en true."
  type        = bool
  default     = false
  nullable    = false
}