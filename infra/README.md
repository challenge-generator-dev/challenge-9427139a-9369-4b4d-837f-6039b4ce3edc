# Aprovisionamiento de la tabla de órdenes

Este directorio contiene la infraestructura como código de la tabla DynamoDB utilizada por el CRUD de órdenes. La configuración usa Terraform 1.10, el proveedor AWS 5.100.0 y la región `us-east-1`. El módulo reutilizable está en `modules/orders-table` y el entorno de desarrollo se parametriza desde `environments/dev/terraform.tfvars`.

La tabla utiliza `orderId` como única clave de partición, no tiene clave de ordenación ni índices adicionales y trabaja con facturación `PAY_PER_REQUEST`. El cifrado del lado del servidor y la recuperación a un punto en el tiempo se habilitan desde el módulo. La protección contra eliminación se controla mediante una variable para permitir la destrucción de entornos efímeros sin debilitar la configuración de ambientes persistentes.

## Requisitos

- Terraform 1.10, compatible con la restricción `>= 1.9.0, < 2.0.0`.
- Acceso de red para descargar el proveedor durante `terraform init`.
- Para un plan o aprovisionamiento real: una identidad AWS temporal o permanente con permisos suficientes, configurada fuera del repositorio.
- Para validación de formato y sintaxis: no se requieren credenciales de AWS.

No se deben escribir access keys, secret keys, session tokens, perfiles personales ni credenciales dentro de archivos HCL, tfvars, variables de entorno versionadas o documentación.

## Variables de entrada

Los valores no sensibles del entorno de desarrollo se encuentran en `environments/dev/terraform.tfvars`. Todas las variables del módulo tienen valores por defecto, pero deben revisarse antes de aprovisionar un ambiente compartido:

- `table_name`: nombre físico de la tabla. Valor por defecto: `orders-dev`.
- `environment`: ambiente lógico, por ejemplo `dev`, `qa` o `prod`. Valor por defecto: `dev`.
- `application_name`: valor de la etiqueta `Application`. Valor por defecto: `orders-service`.
- `managed_by`: valor de la etiqueta `ManagedBy`. Valor por defecto: `terraform`.
- `tags`: mapa opcional de etiquetas adicionales. Se combina con `Application`, `Environment` y `ManagedBy`; no debe usar claves reservadas con prefijo `aws:`.
- `deletion_protection_enabled`: controla la protección contra eliminación. El valor por defecto es `false` para desarrollo. En ambientes persistentes debe evaluarse su activación y, para producción, debe habilitarse deliberadamente.

Las validaciones rechazan nombres con caracteres no permitidos, ambientes con formato inválido y etiquetas que excedan los límites definidos. No existe una variable para credenciales: cualquier valor secreto debe permanecer fuera de esta configuración.

## Validación local sin credenciales

Ejecute los siguientes comandos desde la raíz del proyecto:

    terraform fmt -check -recursive
    terraform init -backend=false
    terraform validate

El primer comando comprueba el formato sin modificar archivos. Si se desea aplicar el formato automáticamente, ejecute `terraform fmt -recursive` y revise el diff antes de continuar. `terraform init -backend=false` descarga los proveedores necesarios sin inicializar un backend remoto. `terraform validate` comprueba la consistencia de la configuración, pero no demuestra que una cuenta AWS acepte las credenciales ni que los permisos sean suficientes.

## Plan para el entorno de desarrollo

Con una identidad AWS real y autorizada, inicialice normalmente la configuración y genere un plan con el archivo del entorno:

    terraform init
    terraform plan -var-file=environments/dev/terraform.tfvars -out=tfplan

Revise el plan antes de aplicarlo. Debe mostrar la creación o actualización esperada de la tabla, el modo de facturación bajo demanda, las protecciones configuradas y las etiquetas. No apruebe el plan si contiene destrucciones o reemplazos que no hayan sido solicitados. El archivo `tfplan` es un artefacto local: no debe versionarse ni compartirse sin revisar su contenido.

El aprovisionamiento real se ejecuta únicamente después de esa revisión:

    terraform apply tfplan

Este paso crea o modifica recursos y puede generar costos. No forma parte de la validación automática ni de las pruebas con proveedor simulado. Después de aplicarlo, consulte las salidas con:

    terraform output

## Separación respecto de credenciales ficticias

Las credenciales ficticias no sirven para obtener un plan real exitoso. El proveedor AWS intenta autenticarse y normalmente responderá con un error como `InvalidClientTokenId`, aunque la configuración HCL sea sintácticamente correcta. Por ese motivo, un plan fallido por autenticación no debe interpretarse como una validación funcional de la infraestructura.

Para comprobar que el repositorio no depende de credenciales embebidas pueden definirse valores claramente ficticios en la sesión local y ejecutar el plan. El resultado esperado es que AWS rechace la identidad, sin crear recursos:

    AWS_ACCESS_KEY_ID=fake AWS_SECRET_ACCESS_KEY=fake terraform plan -var-file=environments/dev/terraform.tfvars

En Windows, esas variables deben definirse con el mecanismo equivalente del shell antes de ejecutar el mismo comando. No utilice credenciales ficticias en un pipeline como sustituto de un plan real. Las pruebas automatizadas de Terraform deben emplear un proveedor AWS simulado, validar el plan o la configuración y ejecutarse sin aplicar recursos ni contactar servicios reales.

## Salidas disponibles

El módulo publica las siguientes salidas para que el entorno raíz las exponga sin reconstruir nombres o ARN manualmente:

- `orders_table_name`: nombre físico de la tabla.
- `orders_table_arn`: ARN utilizado para acotar permisos IAM.
- `orders_table_hash_key`: clave de partición, cuyo valor esperado es `orderId`.
- `orders_table_id`: identificador asignado por DynamoDB.
- `orders_table_billing_mode`: modo de facturación efectivo.
- `orders_table_deletion_protection_enabled`: estado efectivo de la protección contra eliminación.

El nombre de la tabla debe entregarse a la aplicación mediante su configuración externa. Cuando `DYNAMODB_AUTO_CREATE_TABLE` es `false`, la aplicación no intenta crear la tabla y depende exclusivamente de este aprovisionamiento.

## Política IAM de referencia

El archivo `iam-policy.example.json` contiene una política de ejemplo y no incluye credenciales. Debe revisarse y adaptarse antes de adjuntarla a un rol de ejecución. Sustituya cualquier referencia de ejemplo por el ARN obtenido en `orders_table_arn` y limite las acciones a las operaciones que realmente necesite la aplicación.

Los permisos de ejecución de la aplicación deben separarse de los permisos necesarios para aprovisionar, modificar o eliminar la tabla. No adjunte esta política a usuarios root ni incruste claves en la aplicación. Para ambientes compartidos, utilice roles con credenciales temporales y el principio de mínimo privilegio.