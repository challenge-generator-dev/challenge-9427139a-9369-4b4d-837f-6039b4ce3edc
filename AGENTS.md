# AGENTS.md

Instrucciones para el agente de IA que abra este repositorio (Claude Code, Cursor, Codex, Copilot, Gemini). Se cargan solas: no hay que pegar nada en ningun chat.

## Que es este repositorio

Es el codigo base de un reto de aprendizaje de Pragma: **Implementación de operaciones CRUD de ordenes en DynamoDB**.

| | |
|---|---|
| Tema | CRUD de ordenes sobre DynamoDB |
| Nivel | advanced-l2 |
| Chapter | Backend |
| Especialidad | Node |
| Stack | TypeScript / Express 4.21 |
| Patron arquitectonico | arquitectura hexagonal modular por capacidad, con dominio y casos de uso independientes de Express y DynamoDB, adaptadores de entrada HTTP y adaptadores de salida DynamoDB |
| Tiempo estimado | 10 horas |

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

## Receta del stack

Esqueleto obligatorio:

- `package.json y tsconfig.json en la raiz`
- `src/main.ts como bootstrap`
- `src/domain con entidades y puertos`
- `src/application con casos de uso`
- `src/infrastructure con repositorios y controller`
- `Express como framework (vinculante: no mezcles otro framework del mismo ecosistema)`

Trampas conocidas:

- No inventes versiones de npm. Usa rango con caret (`^5.7.2`) sobre una version que exista, o deja que el paquete la resuelva. Una version inexistente (ej. `@types/react-router-dom@6.19.0`) hace fallar `npm install` con ETARGET y el proyecto no instala.
- Los paquetes `@types/*` solo hacen falta para librerias que no traen sus propios tipos. React Router, NestJS y Prisma ya los traen: agregar `@types/` de esos rompe o sobra.
- El `tsconfig.json` es obligatorio: sin el, `tsc` no sabe que compilar.

Dependencias:

- @aws-sdk/client-dynamodb 3.1189.0
- @aws-sdk/lib-dynamodb 3.1189.0
- @types/supertest 7.2.1
- dotenv 18.0.10
- express 4.22.3
- supertest 7.3.2
- @types/express 4.17.25
- @types/node 22.20.5
- typescript 5.7.3
- jest 29.7.0
- ts-jest 29.2.5
- @types/jest 29.5.14

## Tu tarea

Dejar este proyecto en estado **verificable**: que el comando de verificacion corra sin errores. Escribi los archivos en disco, en este repositorio. No generes ZIPs ni archivos adjuntos.

En orden:

1. Segui el orden de arranque del mapa de componentes (infraestructura local primero) y corre `(cd app && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders-table init -backend=false && terraform validate && terraform -chdir=modules/orders-table validate) && docker compose config -q` desde la raiz: mira que falla.
2. Completa lo que falte de la lista de abajo: manifiesto de dependencias, punto de entrada, capa de interfaz y las capas del patron declarado.
3. Arregla SOLO los errores que impiden compilar o arrancar.
4. Volve a correr `(cd app && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders-table init -backend=false && terraform validate && terraform -chdir=modules/orders-table validate) && docker compose config -q` hasta que pase.
5. Pará ahí.

## Regla dura: las fases son trabajo del humano

**PROHIBIDO implementar los entregables de las fases.** El valor del reto esta en que la persona los resuelva. Tu trabajo es que tenga un proyecto que arranca; el hueco pedagogico se queda como esta.

No resuelvas nada de esto:

- **Fase 1 — Configuración inicial y creación de la tabla DynamoDB**: Tabla DynamoDB creada y configurada para almacenar ordenes.
- **Fase 2 — Implementación de la API REST para operaciones CRUD**: API REST implementada y funcional para operaciones CRUD sobre la tabla DynamoDB.
- **Fase 3 — Pruebas y optimización de la API REST**: Endpoint GET /orders con paginación y proyección, respaldado por pruebas de aceptación unitarias, de integración con DynamoDB local y e2e.

Distincion operativa:

- **Arreglar** (si): import faltante, tipo que no existe, dependencia sin declarar, error de sintaxis, archivo referenciado que no existe.
- **No tocar** (no): logica de negocio incompleta, validaciones ausentes, secretos hardcodeados, APIs deprecadas que funcionan, concurrencia insegura, patrones mejorables. Eso es lo que la persona tiene que encontrar.

## Superficie de practica (NO completes)

Estos archivos SON el ejercicio de la persona. No los implementes; deja stubs. No toques la logica que el reto pide completar.

- [ ] `app/src/infrastructure/dynamodb/createOrdersTable.ts` — La pieza p2 (arranque local idempotente y manejo de estados de DynamoDB, fase f1) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `app/src/infrastructure/dynamodb/DynamoOrderRepository.ts` — La pieza p3 (persistencia DynamoDB con escrituras condicionales y traducción de conflictos, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `app/src/application/orders/OrderService.ts` — La pieza p4 (validación de ordenes, cálculo de totales y coordinación del caso de uso, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `app/src/adapters/inbound/http/orders/createOrdersRouter.ts` — La pieza p5 (diseño del contrato REST y mapeo de errores de dominio a HTTP, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `app/src/infrastructure/dynamodb/DynamoOrderPageRepository.ts` — La pieza p6 (paginación y proyección de lecturas DynamoDB, fase f3) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `app/src/application/orders/OrderQueryService.ts` — La pieza p7 (validación de consultas paginadas y protección del repositorio, fase f3) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `app/src/infrastructure/dynamodb/dynamoClients.ts` — absorbida: fuga de la pieza p2
- [ ] `app/src/app.ts` — absorbida: fuga de la pieza p4
- [ ] `app/src/adapters/inbound/http/orders/createOrderQueryRouter.ts` — absorbida: fuga de la pieza p5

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

## Pruebas de aceptacion y ubicacion de la logica

Las pruebas de aceptacion (columna "Prueba" de la tabla) son de **solo lectura**: definen que significa "listo". No las edites, no las borres y no les agregues `skip`; lo que se resuelve es el codigo de cada pieza.

La logica de cada pieza va en su archivo; no la muevas a otro.

## Lo que falta y tenes que completar

### 1. Referencias colgando (3)

Salieron de un analisis estatico del codigo que SI esta en el repo. Cada una rompe la compilacion:

- [ ] `app/src/infrastructure/dynamodb/DynamoOrderRepository.ts` — `OrdersTableConfig.trim`
      Se invoca `trim` sobre `OrdersTableConfig`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `app/src/infrastructure/dynamodb/DynamoOrderPageRepository.ts` — `OrdersTableConfig.trim`
      Se invoca `trim` sobre `OrdersTableConfig`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `app/src/server.ts` — `Express.listen`
      Se invoca `listen` sobre `Express`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.

### Presentes (41)

- `app/package.json`
- `app/tsconfig.json`
- `app/src/config/environment.ts`
- `app/src/domain/orders/Order.ts`
- `app/src/domain/orders/OrderInput.ts`
- `app/src/domain/orders/errors.ts`
- `app/src/domain/orders/OrderRepository.ts`
- `app/src/domain/orders/OrderPage.ts`
- `app/src/infrastructure/dynamodb/createOrdersTable.ts`
- `app/src/infrastructure/dynamodb/DynamoOrderRepository.ts`
- `app/src/application/orders/OrderService.ts`
- `app/src/adapters/inbound/http/orders/createOrdersRouter.ts`
- `app/src/infrastructure/dynamodb/DynamoOrderPageRepository.ts`
- `app/src/application/orders/OrderQueryService.ts`
- `app/src/acceptance/f1.test.ts`
- `app/src/acceptance/f2.test.ts`
- `app/src/acceptance/f3.test.ts`
- `app/src/domain/orders/OrderPageRepository.ts`
- `app/src/application/orders/OrderQueryServicePort.ts`
- `app/src/infrastructure/dynamodb/OrdersTableConfig.ts`
- `app/src/infrastructure/dynamodb/OrdersTableProvisioningError.ts`
- `app/src/infrastructure/dynamodb/dynamoClients.ts`
- `app/src/adapters/inbound/http/orders/createOrderQueryRouter.ts`
- `app/src/application/orders/OrderServicePort.ts`
- `app/src/app.ts`
- `app/src/server.ts`
- `app/src/main.ts`
- `infra/versions.tf`
- `infra/providers.tf`
- `infra/modules/orders-table/orders_table.tf`
- `infra/modules/orders-table/variables.tf`
- `infra/modules/orders-table/outputs.tf`
- `infra/variables.tf`
- `infra/iam-policy.example.json`
- `infra/README.md`
- `infra/environments/dev/terraform.tfvars`
- `infra/main.tf`
- `infra/outputs.tf`
- `docker-compose.yml`
- `infra-local/README.md`
- `infra-local/dynamodb/create-tables.sh`

### Capas del patron declarado

Son las capas que la propuesta arquitectonica plantea, marcadas segun existan hoy en el repo. Orientan donde poner el codigo nuevo; no son una condicion para compilar.

- `app` (presente)
- `app/src` (presente)
- `app/src/adapters/inbound/http/orders` (presente)
- `app/src/application/orders` (presente)
- `app/src/config` (presente)
- `app/src/domain/orders` (presente)
- `app/src/infrastructure/dynamodb` (presente)
- `app/tests/reference` (ausente)
- `infra` (presente)
- `infra/.` (ausente)
- `infra/modules/orders-table` (presente)
- `infra/environments/dev` (presente)

## Verificacion

```bash
(cd app && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders-table init -backend=false && terraform validate && terraform -chdir=modules/orders-table validate) && docker compose config -q
```

El comando tiene que pasar SIN implementar los archivos de la superficie de practica: solo andamiaje.

Ese comando pasando es la definicion de "terminado" para vos.

## Convenciones que tenes que respetar

- Un solo ecosistema: no declares librerias de otro lenguaje ni mezcles gestores de paquetes.
- Toda libreria que uses tiene que estar declarada en el manifiesto de dependencias.
- Todo import declarado tiene que usarse; todo tipo usado tiene que existir o venir de una dependencia declarada.
- Cada componente vive en su carpeta: instala y compila dentro de ella, y no muevas archivos entre componentes.
- Respeta los contratos entre componentes (endpoints, topics) tal como estan declarados en el mapa de componentes.
- El patron es **arquitectura hexagonal modular por capacidad, con dominio y casos de uso independientes de Express y DynamoDB, adaptadores de entrada HTTP y adaptadores de salida DynamoDB**: los contratos (interfaces, puertos) los define la capa interna y los implementa la externa, nunca al revés.
- Los archivos que crees llevan implementacion real, no stubs: sin `TODO`, sin cuerpos vacios, sin `// getters y setters`.

## Contexto del candidato

Sirve para calibrar el nivel del codigo, no para resolver las fases.

- Perfil: Chapter Backend, Especialidad Desarrollador, Tecnología Node, Advanced L2
- Brecha que el reto ataca: CRUD de ordenes en DynamoDB expuesto por una API REST (corrida e2e matriz-6)
- Mision: Persistir y consultar ordenes

---

*Generado por Challenge Generator — Pragma. `README.md` tiene el enunciado completo del reto para la persona. `PROMPT_MEJORA.md` es la variante para pegar en un chat, si se prefiere ese flujo.*
