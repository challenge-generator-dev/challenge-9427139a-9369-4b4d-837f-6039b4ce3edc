# Implementación de operaciones CRUD de ordenes en DynamoDB

El sistema debe permitir la creación, lectura, actualización y eliminación de ordenes en una tabla DynamoDB. Cada orden tiene un identificador único, un estado, un monto y una fecha de creación. El sistema debe exponer estas operaciones a través de una API REST. Los datos deben ser persistidos de manera segura y eficiente, asegurando la consistencia y disponibilidad de la información.

## Informacion General

| Campo | Valor |
|-------|-------|
| **Tema** | CRUD de ordenes sobre DynamoDB |
| **Nivel** | advanced-l2 |
| **Tipo** | practical |
| **Tiempo estimado** | 10 horas |

## Fases del Reto

### Fase 0: Configuración del Proyecto

**Objetivo:** Tener el proyecto base del reto funcionando en tu máquina: clonar el repositorio, instalar las herramientas y ejecutar el comando de verificación antes de empezar a practicar.

**Tiempo estimado:** 15-30 minutos

**Instrucciones:**

- Instala las herramientas para ejecutar el proyecto: Node.js 18+ y npm · Terraform 1.5+.
- Clona el repositorio del reto (el enlace viene en la entrega del reto y en la sección "Repositorio del Proyecto" del PDF) y ábrelo en tu IDE.
- Instala las dependencias y ejecuta `(cd app && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders-table init -backend=false && terraform validate && terraform -chdir=modules/orders-table validate) && docker compose config -q` en la raíz del repositorio.
- Si el comando falla, revisa el mensaje: puede deberse a bloques de práctica (`TODO(reto)`) todavía vacíos; el resto del repositorio no debería romperlo.
- Ubica los archivos de práctica: son los que contienen `TODO(reto)` (búscalos en el repositorio). Lee el README.md y el AGENTS.md antes de empezar.

**Entregable:** Ejecuta `(cd app && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders-table init -backend=false && terraform validate && terraform -chdir=modules/orders-table validate) && docker compose config -q`; debe terminar sin errores. Si falla, revisa el mensaje antes de tocar código.

<details>
<summary>Pistas de conocimiento</summary>

- Los archivos con `TODO(reto)` son el ejercicio: el resto del repositorio ya está resuelto y no hace falta tocarlo.
- Si el comando de verificación falla, revisa la versión de las herramientas instaladas antes de modificar código.
- AGENTS.md describe el reto, el comando de verificación y las reglas del repositorio.

</details>

### Fase 1: Configuración inicial y creación de la tabla DynamoDB

**Objetivo:** Configurar el entorno de desarrollo y crear la tabla DynamoDB para almacenar las ordenes.

**Tiempo estimado:** 2 horas

**Instrucciones:**

- Configurar el entorno de desarrollo con las herramientas necesarias.
- Crear una tabla DynamoDB con las columnas necesarias para almacenar las ordenes.
- Verificar que la tabla se ha creado correctamente y que se pueden realizar operaciones básicas de lectura y escritura.

**Entregable:** Tabla DynamoDB creada y configurada para almacenar ordenes.

<details>
<summary>Pistas de conocimiento</summary>

- Utiliza Terraform para gestionar la infraestructura como código.
- Asegúrate de que la tabla DynamoDB tenga las columnas necesarias para almacenar los datos de las ordenes.

</details>

### Fase 2: Implementación de la API REST para operaciones CRUD

**Objetivo:** Implementar la API REST que expone las operaciones CRUD sobre la tabla DynamoDB.

**Tiempo estimado:** 4 horas

**Instrucciones:**

- Crear las rutas y controladores necesarios para las operaciones CRUD en Express.
- Implementar la lógica de negocio para validar y procesar las solicitudes de la API.
- Asegurar que la API REST devuelva los datos correctos y maneje los errores adecuadamente.

**Entregable:** API REST implementada y funcional para operaciones CRUD sobre la tabla DynamoDB.

<details>
<summary>Pistas de conocimiento</summary>

- Utiliza Express para crear las rutas y controladores de la API REST.
- Asegúrate de que la API REST devuelva los datos correctos y maneje los errores adecuadamente.

</details>

### Fase 3: Pruebas y optimización de la API REST

**Objetivo:** Realizar pruebas unitarias y de integración de la API REST y optimizar su rendimiento.

**Tiempo estimado:** 4 horas

**Instrucciones:**

- Reancle las pruebas de la fase a los acceptanceCases de p6, p7 y p8, ejecutando tanto los flujos exitosos como los de cursor inválido, parámetros inválidos y fallo del colaborador.
- Implemente p6, p7 y p8 para leer páginas con Limit y ExclusiveStartKey, proyectar únicamente los atributos necesarios y validar limit y cursor antes de consultar.
- Compare el listado completo de f2 con el nuevo listado usando el mismo conjunto de ordenes y registre items leídos, items devueltos y latencia, sin modificar el contrato CRUD existente.

**Entregable:** Endpoint GET /orders con paginación y proyección, respaldado por pruebas de aceptación unitarias, de integración con DynamoDB local y e2e.

<details>
<summary>Pistas de conocimiento</summary>

- Utiliza herramientas de testing para escribir pruebas unitarias y de integración.
- Aplica técnicas de caché y optimización de consultas para mejorar el rendimiento de la API REST.

</details>

## Dimensiones Evaluadas

- **queEs**: ¿Qué es una operación CRUD y cómo se implementa en una API REST?
- **paraQueSirve**: ¿Para qué sirve una tabla DynamoDB en el contexto de una API REST?
- **comoSeUsa**: ¿Cómo se usa Express para crear una API REST?
- **erroresComunes**: ¿Cuáles son los errores comunes al implementar una API REST y cómo se manejan?
- **queDecisionesImplica**: ¿Qué decisiones implica la optimización de una API REST y cómo se toman?

## Criterios de Evaluacion

- Configuración correcta del entorno de desarrollo y creación de la tabla DynamoDB.
- Implementación correcta de la API REST para operaciones CRUD.
- Pruebas unitarias y de integración efectivas para la API REST.
- Optimización adecuada del rendimiento de la API REST.

## Mapa de fases

La **Fase 0** es clonar el repositorio, instalar dependencias y correr las pruebas de aceptacion: todas fallan porque la logica de cada pieza esta pendiente.

| Fase | Pieza (skill) | Archivo:simbolo | Criterios | Prueba | Comando |
|------|---------------|-----------------|-----------|--------|---------|
| f1 — Configuración inicial y creación de la tabla DynamoDB | definición de una tabla DynamoDB como infraestructura reproducible | — | La configuración de Terraform valida y su plan declara una única tabla orders con orderId como clave de partición.; El arranque local crea la tabla solo cuando no existe, espera hasta que esté ACTIVE y no intenta recrearla cuando ya está disponible.; La configuración inválida, los fallos del cliente y el agotamiento de la espera se reportan como errores observables. | — | — |
| f1 — Configuración inicial y creación de la tabla DynamoDB | arranque local idempotente y manejo de estados de DynamoDB | `app/src/infrastructure/dynamodb/createOrdersTable.ts:createOrdersTable` | La configuración de Terraform valida y su plan declara una única tabla orders con orderId como clave de partición.; El arranque local crea la tabla solo cuando no existe, espera hasta que esté ACTIVE y no intenta recrearla cuando ya está disponible.; La configuración inválida, los fallos del cliente y el agotamiento de la espera se reportan como errores observables. | `app/src/acceptance/f1.test.ts` | `cd app && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f1.test.ts` |
| f2 — Implementación de la API REST para operaciones CRUD | persistencia DynamoDB con escrituras condicionales y traducción de conflictos | `app/src/infrastructure/dynamodb/DynamoOrderRepository.ts:DynamoOrderRepository` | La API permite crear, consultar por identificador, actualizar y eliminar una orden mediante POST, GET, PUT y DELETE.; Las escrituras DynamoDB impiden sobrescribir una orden nueva y detectan actualizaciones o eliminaciones sobre ordenes inexistentes.; La API responde 201, 200 y 204 en los flujos exitosos, y traduce validación, inexistencia y conflicto a 400, 404 y 409 respectivamente.; Los fallos inesperados del repositorio o del cliente DynamoDB producen una respuesta 500 sanitizada, sin detalles internos. | `app/src/acceptance/f2.test.ts` | `cd app && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f2.test.ts` |
| f2 — Implementación de la API REST para operaciones CRUD | validación de ordenes, cálculo de totales y coordinación del caso de uso | `app/src/application/orders/OrderService.ts:OrderService` | La API permite crear, consultar por identificador, actualizar y eliminar una orden mediante POST, GET, PUT y DELETE.; Las escrituras DynamoDB impiden sobrescribir una orden nueva y detectan actualizaciones o eliminaciones sobre ordenes inexistentes.; La API responde 201, 200 y 204 en los flujos exitosos, y traduce validación, inexistencia y conflicto a 400, 404 y 409 respectivamente.; Los fallos inesperados del repositorio o del cliente DynamoDB producen una respuesta 500 sanitizada, sin detalles internos. | `app/src/acceptance/f2.test.ts` | `cd app && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f2.test.ts` |
| f2 — Implementación de la API REST para operaciones CRUD | diseño del contrato REST y mapeo de errores de dominio a HTTP | `app/src/adapters/inbound/http/orders/createOrdersRouter.ts:createOrdersRouter` | La API permite crear, consultar por identificador, actualizar y eliminar una orden mediante POST, GET, PUT y DELETE.; Las escrituras DynamoDB impiden sobrescribir una orden nueva y detectan actualizaciones o eliminaciones sobre ordenes inexistentes.; La API responde 201, 200 y 204 en los flujos exitosos, y traduce validación, inexistencia y conflicto a 400, 404 y 409 respectivamente.; Los fallos inesperados del repositorio o del cliente DynamoDB producen una respuesta 500 sanitizada, sin detalles internos. | `app/src/acceptance/f2.test.ts` | `cd app && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f2.test.ts` |
| f3 — Pruebas y optimización de la API REST | paginación y proyección de lecturas DynamoDB | `app/src/infrastructure/dynamodb/DynamoOrderPageRepository.ts:DynamoOrderPageRepository` | GET /orders con un límite devuelve como máximo ese número de ordenes y un nextCursor cuando existen más resultados.; La siguiente página usa el cursor recibido y no repite la clave de la página anterior.; Un límite fuera de 1..100, un límite no entero o un cursor malformado producen 400 sin ejecutar una lectura DynamoDB.; Un fallo del repositorio produce 500 y nunca se presenta como una página vacía.; La suite de aceptación cubre las tres capas y la comparación antes/después demuestra la reducción de datos leídos. | `app/src/acceptance/f3.test.ts` | `cd app && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f3.test.ts` |
| f3 — Pruebas y optimización de la API REST | validación de consultas paginadas y protección del repositorio | `app/src/application/orders/OrderQueryService.ts:OrderQueryService` | GET /orders con un límite devuelve como máximo ese número de ordenes y un nextCursor cuando existen más resultados.; La siguiente página usa el cursor recibido y no repite la clave de la página anterior.; Un límite fuera de 1..100, un límite no entero o un cursor malformado producen 400 sin ejecutar una lectura DynamoDB.; Un fallo del repositorio produce 500 y nunca se presenta como una página vacía.; La suite de aceptación cubre las tres capas y la comparación antes/después demuestra la reducción de datos leídos. | `app/src/acceptance/f3.test.ts` | `cd app && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f3.test.ts` |
| f3 — Pruebas y optimización de la API REST | exposición HTTP de paginación y validación de parámetros de consulta | — | GET /orders con un límite devuelve como máximo ese número de ordenes y un nextCursor cuando existen más resultados.; La siguiente página usa el cursor recibido y no repite la clave de la página anterior.; Un límite fuera de 1..100, un límite no entero o un cursor malformado producen 400 sin ejecutar una lectura DynamoDB.; Un fallo del repositorio produce 500 y nunca se presenta como una página vacía.; La suite de aceptación cubre las tres capas y la comparación antes/después demuestra la reducción de datos leídos. | `app/src/acceptance/f3.test.ts` | `cd app && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f3.test.ts` |

## Pruebas de aceptacion

Las pruebas de aceptacion (columna "Prueba" de la tabla) son de **solo lectura**: definen que significa "listo". No las edites, no las borres y no les agregues `skip`; lo que se resuelve es el codigo de cada pieza.

## Mapa de componentes

El repo tiene una carpeta por componente. Cada uno se instala y verifica dentro de la suya.

| Componente | Carpeta | Rol | Capa | Track | Tecnologias |
|---|---|---|---|---|---|
| `app` | `app/` | practice, chapter | server | Node | Express, DynamoDB |
| `infra` | `infra/` | support | infra | Terraform (AWS) | Terraform |
| `infra-local` | (raiz) | support | infra | Compose local | DynamoDB |

## Orden de arranque

1. `docker compose up -d` (en la raiz) — levanta la infraestructura local.
2. `cd infra && terraform init -backend=false && terraform -chdir=modules/orders-table init -backend=false && terraform validate && terraform -chdir=modules/orders-table validate` — componente `infra` (support).
3. `cd app && npm install --no-audit --no-fund && npm run build` — componente `app` (practice, chapter).

### Contratos entre componentes

- `app` expone http (api: http://localhost:3000, health: http://localhost:3000/health):
  - `POST /orders`
  - `GET /orders/:orderId`
  - `PUT /orders/:orderId`
  - `DELETE /orders/:orderId`
  - `GET /orders`

## Verificacion

Ejecuta este comando; debe terminar sin errores. Si falla, revisa el mensaje antes de tocar codigo:

```bash
(cd app && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders-table init -backend=false && terraform validate && terraform -chdir=modules/orders-table validate) && docker compose config -q
```

---

*Reto generado automaticamente por Challenge Generator - Pragma*
