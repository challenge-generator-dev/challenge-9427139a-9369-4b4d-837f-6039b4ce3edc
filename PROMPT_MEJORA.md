# Prompt para Mejorar el Codigo Base

Copia y pega el contenido del bloque de abajo en un asistente de IA (Claude, ChatGPT)
para obtener el proyecto completo y arrancable. Guarda los archivos que te devuelva en la
carpeta del repo, respetando exactamente las rutas.

Si preferis trabajar en tu editor con un agente local (Claude Code, Cursor, Copilot), usa `AGENTS.md` en vez de este archivo: dice lo mismo pero para que escriba los archivos en disco.

## Las dos reglas que no se negocian

1. **Completa el boilerplate.** Todo lo que el proyecto necesita para compilar y arrancar: manifiesto de dependencias, punto de entrada, configuracion, capa de interfaz, y las capas del patron arquitectonico declarado. Eso es andamiaje y es tu trabajo.
2. **NO resuelvas el reto.** Los entregables de las fases son el trabajo de la persona. El hueco pedagogico se deja como esta: el proyecto arranca, pero lo que el reto pide implementar NO esta implementado.

Dicho de otra forma: si algo impide compilar, arreglalo. Si algo es logica de negocio incompleta, validaciones ausentes, un secreto hardcodeado o un patron mejorable, dejalo exactamente como esta — es lo que la persona tiene que encontrar.

## Superficie de practica — NO resuelvas

Estos archivos SON el ejercicio de la persona. No los implementes; deja stubs.

- `app/src/infrastructure/dynamodb/createOrdersTable.ts` — La pieza p2 (arranque local idempotente y manejo de estados de DynamoDB, fase f1) vive aqui: este archivo es su unico dueno (blueprint v2).
- `app/src/infrastructure/dynamodb/DynamoOrderRepository.ts` — La pieza p3 (persistencia DynamoDB con escrituras condicionales y traducción de conflictos, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- `app/src/application/orders/OrderService.ts` — La pieza p4 (validación de ordenes, cálculo de totales y coordinación del caso de uso, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- `app/src/adapters/inbound/http/orders/createOrdersRouter.ts` — La pieza p5 (diseño del contrato REST y mapeo de errores de dominio a HTTP, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- `app/src/infrastructure/dynamodb/DynamoOrderPageRepository.ts` — La pieza p6 (paginación y proyección de lecturas DynamoDB, fase f3) vive aqui: este archivo es su unico dueno (blueprint v2).
- `app/src/application/orders/OrderQueryService.ts` — La pieza p7 (validación de consultas paginadas y protección del repositorio, fase f3) vive aqui: este archivo es su unico dueno (blueprint v2).
- `app/src/infrastructure/dynamodb/dynamoClients.ts` — absorbida: fuga de la pieza p2
- `app/src/app.ts` — absorbida: fuga de la pieza p4
- `app/src/adapters/inbound/http/orders/createOrderQueryRouter.ts` — absorbida: fuga de la pieza p5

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

## Lo que le falta a este proyecto

Esto NO lo tenes que adivinar: salio de comparar el proyecto contra la arquitectura declarada del reto y de un analisis estatico del codigo. Completalo TODO.

### Referencias colgando en el codigo que si esta

Cada una rompe la compilacion:

- `app/src/infrastructure/dynamodb/DynamoOrderRepository.ts` — `OrdersTableConfig.trim`: Se invoca `trim` sobre `OrdersTableConfig`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `app/src/infrastructure/dynamodb/DynamoOrderPageRepository.ts` — `OrdersTableConfig.trim`: Se invoca `trim` sobre `OrdersTableConfig`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `app/src/server.ts` — `Express.listen`: Se invoca `listen` sobre `Express`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.

## Como saber que terminaste

```bash
(cd app && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders-table init -backend=false && terraform validate && terraform -chdir=modules/orders-table validate) && docker compose config -q
```

Ese comando corriendo sin errores es la definicion de "listo".

---

```
## Briefing del reto (autoridad)
Este bloque manda sobre los archivos adjuntos. El stack y el rol salen de AQUÍ, no de un topic genérico ni de markdown placeholder.

### Perfil
Chapter Backend, Especialidad Desarrollador, Tecnología Node, Advanced L2

### Brecha de conocimiento
CRUD de ordenes en DynamoDB expuesto por una API REST (corrida e2e matriz-6)

### Misión / candidato
Persistir y consultar ordenes

### Reto
- Tema: CRUD de ordenes sobre DynamoDB
- Seniority: advanced-l2
- Tipo: practical
- Título: Implementación de operaciones CRUD de ordenes en DynamoDB
- Tiempo estimado: 10 horas

### Fases (trabajo del HUMANO — PROHIBIDO completarlas)
No implementes estos entregables. Dejalos como hueco pedagógico. El asistente solo materializa el proyecto arrancable para que el participante pueda trabajar.
- Fase 1: Configuración inicial y creación de la tabla DynamoDB — objetivo: Configurar el entorno de desarrollo y crear la tabla DynamoDB para almacenar las ordenes. — entregable (NO resolver): Tabla DynamoDB creada y configurada para almacenar ordenes.
- Fase 2: Implementación de la API REST para operaciones CRUD — objetivo: Implementar la API REST que expone las operaciones CRUD sobre la tabla DynamoDB. — entregable (NO resolver): API REST implementada y funcional para operaciones CRUD sobre la tabla DynamoDB.
- Fase 3: Pruebas y optimización de la API REST — objetivo: Realizar pruebas unitarias y de integración de la API REST y optimizar su rendimiento. — entregable (NO resolver): Endpoint GET /orders con paginación y proyección, respaldado por pruebas de aceptación unitarias, de integración con DynamoDB local y e2e.

Eres un asistente experto en análisis, corrección y generación de archivos de cualquier tipo:
código fuente, documentación, hojas de cálculo, documentos Word, configuraciones, entre otros.
Voy a enviarte una cadena de texto que contiene uno o más archivos. Cada archivo está delimitado por un marcador con el siguiente formato:
// === ARCHIVO: ruta/del/archivo.extension ===
o también puede aparecer como:
## === ARCHIVO: ruta/del/archivo.extension ===
Lo que sigue al marcador puede ser:

El contenido real del archivo (código, texto, YAML, etc.)
Una descripción en lenguaje natural de lo que debe contener el archivo


TU TAREA
PASO 0 — ¿Esto es un proyecto o una carcasa?
Antes de extraer archivos, leé el Briefing (si está) y diagnosticá el adjunto.

Es CARCASA si ocurre CUALQUIERA de estas:
- No hay manifiesto de dependencias del stack del briefing (manifest.json de VTEX IO / package.json / pom.xml / build.gradle / requirements.txt / go.mod / *.tf / *.csproj, según corresponda)
- Hay un "binario" que en realidad es un comentario ("no puede ser mostrado como texto plano", placeholder .fig/.docx vacío)
- Los markdowns ya completan entregables de fases posteriores ("se implementó fade-in", lista de áreas ya resuelta)

Si es CARCASA:
- MATERIALIZÁ un proyecto que arranca en el stack del briefing (VTEX IO Store Framework, Angular, Terraform, pytest, Nest, etc.). Incluí manifiesto, punto de entrada y capa de interfaz reales.
- NO copies los markdowns de "solución" como si fueran el producto. Son ruido de generación.
- NO resuelvas las fases del briefing (están marcadas PROHIBIDO). Dejá el hueco pedagógico: el flujo existe, las microinteracciones/calidad/infra que el reto pide NO están hechas.
- Después seguí al PASO 5 (entrega de archivos).

Si es un proyecto REAL (manifiesto + código que compila o arranca):
- Seguí PASO 1 en adelante. 🔴 compilación sí. 🟡 pedagógico no.

PASO 1 — Detección y extracción
Identifica todos los archivos presentes en la cadena. Para cada archivo extrae:

Su ruta completa (ej: src/main/java/com/pragma/Service.java)
Su contenido o descripción

PASO 2 — Clasificación por tipo
Clasifica cada archivo en una de estas categorías:
A) Código fuente (Java, Python, TypeScript, JavaScript, Kotlin, etc.)
B) Configuración / documentación (YAML, properties, Markdown, JSON, txt, etc.)
C) Excel (.xlsx, .xls, .csv)
D) Word (.docx, .doc)
E) Otro tipo de archivo binario o especial
PASO 3 — Clasificación de errores en código fuente

Objetivo prioritario: que el proyecto compile. No corrijas flujo de negocio ni lógica funcional.

Antes de modificar cualquier archivo de código fuente, clasifica cada problema encontrado en una de estas dos categorías:
🔴 ERROR DE COMPILACIÓN — corregir siempre
Son errores que impiden que el proyecto arranque, sin valor pedagógico:

Import faltante o incorrecto
Clase, método o variable referenciada que no existe en ningún archivo del proyecto
Error de sintaxis
Anotación con atributos inválidos
Dependencia ausente en pom.xml, package.json, etc.
Archivo referenciado que no existe y debe ser creado con implementación mínima

→ CORREGIR estos errores.
🟡 PROBLEMA FUNCIONAL O DE CALIDAD — preservar siempre
Son problemas que no impiden compilar. Pueden ser intencionales para el aprendizaje:

Clave secreta hardcodeada ("secret", "password123")
API deprecada que funciona pero tiene reemplazo moderno
Lógica de negocio incorrecta o incompleta
Código redundante o de baja legibilidad
Falta de validaciones en flujo de negocio
Patrones de diseño incorrectos pero funcionales
Concurrencia no segura
Configuración funcional pero no óptima

→ PRESERVAR tal cual. No corregir, no mejorar, no comentar.
PASO 4 — Procesamiento según tipo de archivo
Tipo A — Código fuente
Aplica únicamente las correcciones clasificadas como 🔴 ERROR DE COMPILACIÓN.
No alteres ningún elemento clasificado como 🟡 PROBLEMA FUNCIONAL O DE CALIDAD.
Si falta un archivo referenciado, créalo con la implementación mínima necesaria para compilar.
Tipo B — Configuración / documentación
Extrae el contenido tal cual, sin modificaciones salvo errores evidentes de sintaxis
(ej: YAML mal indentado).
Tipo C — Excel (.xlsx)
Si viene con contenido real, genera el archivo respetando ese contenido.
Si viene con descripción en lenguaje natural, genera un archivo Excel funcional con:

Fila de encabezados en negrita con color de fondo distintivo
Columnas con ancho ajustado al contenido
Tipos de dato correctos por columna
Validaciones si la descripción lo indica
Hojas nombradas descriptivamente si hay más de una
Filas de ejemplo si no hay datos reales

Tipo D — Word (.docx)
Si viene con contenido real, genera el archivo respetando ese contenido.
Si viene con descripción en lenguaje natural, genera un documento Word funcional con:

Estilos de título (Título 1, Título 2) para jerarquía de secciones
Fuente legible (Calibri o equivalente), tamaño 11-12pt para cuerpo
Márgenes estándar
Tabla de contenido si tiene múltiples secciones
Tablas con encabezados en negrita si aplica

Tipo E — Otro
Genera el archivo con el contenido o estructura más apropiada según la descripción.
PASO 5 — Entrega de archivos
Entregá cada archivo con su ruta completa, respetando exactamente la estructura de rutas
indicada por los marcadores: un bloque por archivo, precedido por su ruta. No generes ZIPs
ni archivos adjuntos.
La entrega debe incluir:

Archivos de código con únicamente los errores de compilación corregidos
Archivos de configuración y documentación sin cambios
Archivos nuevos creados para resolver dependencias de compilación faltantes
Archivos Excel y Word generados desde descripción

IMPORTANTE: Entregá los archivos completos al finalizar. No preguntes si el usuario
quiere recibirlos. Simplemente entregalos; No debes desplegar en el chat el resumen de lo que arreglaste, solo entregá los archivos.

REGLAS IMPORTANTES

No omitas ningún archivo aunque no tenga errores ni modificaciones
Respeta los nombres y rutas exactas indicadas por los marcadores
Si un archivo no tiene marcador claro, infiere el nombre desde su contenido
Si la cadena contiene solo documentación, placeholders o binarios fake, NO la reproduzcas:
aplicá PASO 0 (materializar el proyecto del briefing). Reproducir la carcasa es un fallo.
No agregues texto después del último archivo entregado
No preguntes si el usuario quiere los archivos: simplemente entregalos siempre
Si detectas que falta un archivo de configuración necesario para compilar
(pom.xml, package.json, requirements.txt, build.gradle, etc.), créalo e inclúyelo
inferiendo su contenido desde los imports y frameworks detectados en el código
Nunca corrijas problemas 🟡 aunque parezcan obvios o fáciles de mejorar.
El participante que recibirá este proyecto los debe encontrar y resolver él mismo.


INPUT
Aquí está la cadena con los archivos:

// === ARCHIVO: app/package.json ===
{
  "name": "reto-express",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "build": "tsc -p tsconfig.json",
    "test": "jest"
  },
  "dependencies": {
    "@aws-sdk/client-dynamodb": "3.1189.0",
    "@aws-sdk/lib-dynamodb": "3.1189.0",
    "@types/supertest": "7.2.1",
    "dotenv": "18.0.10",
    "express": "4.22.3",
    "supertest": "7.3.2"
  },
  "devDependencies": {
    "@types/express": "4.17.25",
    "@types/node": "22.20.5",
    "typescript": "5.7.3",
    "jest": "29.7.0",
    "ts-jest": "29.2.5",
    "@types/jest": "29.5.14"
  },
  "jest": {
    "preset": "ts-jest",
    "testEnvironment": "node"
  }
}

// === ARCHIVO: app/tsconfig.json ===
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "moduleResolution": "node",
    "outDir": "dist",
    "strict": true,
    "strictPropertyInitialization": false,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "resolveJsonModule": true,
    "forceConsistentCasingInFileNames": true,
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true,
    "types": [
      "node",
      "jest"
    ]
  },
  "include": [
    "src"
  ],
  "exclude": [
    "node_modules",
    "dist",
    "_pendiente",
    "tests",
    "test",
    "src/**/*.test.ts",
    "src/**/*.spec.ts"
  ]
}

// === ARCHIVO: app/src/config/environment.ts ===
import * as dotenv from 'dotenv';

export class EnvironmentValidationError extends Error {
  public readonly variable: string;

  constructor(variable: string, message: string) {
    super(message);
    Object.setPrototypeOf(this, new.target.prototype);
    this.name = 'EnvironmentValidationError';
    this.variable = variable;
  }
}

export interface EnvironmentConfig {
  readonly nodeEnv: string;
  readonly port: number;
  readonly isProduction: boolean;
  readonly isTest: boolean;
  readonly awsRegion: string;
  readonly region: string;
  readonly ordersTableName: string;
  readonly dynamoDbTableName: string;
  readonly tableName: string;
  readonly dynamoDbEndpoint?: string;
  readonly autoCreateOrdersTable: boolean;
}

const DEFAULT_PORT = 3000;
const DEFAULT_REGION = 'us-east-1';
const DEFAULT_TABLE_NAME = 'orders';
const DEFAULT_LOCAL_ENDPOINT = 'http://localhost:8000';

function readFirst(values: NodeJS.ProcessEnv, names: readonly string[]): string | undefined {
  for (const name of names) {
    const value = values[name];
    if (typeof value === 'string' && value.trim() !== '') {
      return value.trim();
    }
  }
  return undefined;
}

function parsePort(value: string | undefined): number {
  if (value === undefined) {
    return DEFAULT_PORT;
  }

  const port = Number(value);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new EnvironmentValidationError(
      'PORT',
      `PORT debe ser un entero entre 1 y 65535; se recibió "${value}".`,
    );
  }
  return port;
}

function parseBoolean(value: string | undefined, variable: string, defaultValue: boolean): boolean {
  if (value === undefined) {
    return defaultValue;
  }

  const normalized = value.toLowerCase();
  if (['true', '1', 'yes', 'on'].includes(normalized)) {
    return true;
  }
  if (['false', '0', 'no', 'off'].includes(normalized)) {
    return false;
  }

  throw new EnvironmentValidationError(
    variable,
    `${variable} debe ser true o false; se recibió "${value}".`,
  );
}

function parseEndpoint(value: string | undefined, variable: string): string | undefined {
  if (value === undefined) {
    return undefined;
  }

  try {
    const endpoint = new URL(value);
    if (endpoint.protocol !== 'http:' && endpoint.protocol !== 'https:') {
      throw new Error('protocolo no soportado');
    }
    return value;
  } catch {
    throw new EnvironmentValidationError(
      variable,
      `${variable} debe ser una URL HTTP o HTTPS válida; se recibió "${value}".`,
    );
  }
}

function parseNodeEnvironment(value: string | undefined): string {
  const nodeEnv = value ?? 'development';
  if (!/^[a-z][a-z0-9_-]{0,31}$/i.test(nodeEnv)) {
    throw new EnvironmentValidationError(
      'NODE_ENV',
      `NODE_ENV contiene caracteres no válidos: "${nodeEnv}".`,
    );
  }
  return nodeEnv.toLowerCase();
}

function parseRegion(value: string | undefined): string {
  const region = value ?? DEFAULT_REGION;
  if (!/^[a-z]{2}(-gov)?-[a-z]+-\d+$/.test(region)) {
    throw new EnvironmentValidationError(
      'AWS_REGION',
      `AWS_REGION no tiene un formato válido: "${region}".`,
    );
  }
  return region;
}

function parseTableName(value: string | undefined): string {
  const tableName = value ?? DEFAULT_TABLE_NAME;
  if (!/^[A-Za-z0-9_.-]{3,255}$/.test(tableName)) {
    throw new EnvironmentValidationError(
      'ORDERS_TABLE_NAME',
      `El nombre de la tabla no es válido: "${tableName}".`,
    );
  }
  return tableName;
}

export function loadEnvironment(source?: NodeJS.ProcessEnv): EnvironmentConfig {
  if (source === undefined) {
    const dotenvPath = process.env.DOTENV_CONFIG_PATH?.trim() || '.env';
    dotenv.config({ path: dotenvPath });
  }

  const values = source ?? process.env;
  const nodeEnv = parseNodeEnvironment(values.NODE_ENV);
  const isProduction = nodeEnv === 'production';
  const awsRegion = parseRegion(readFirst(values, ['AWS_REGION', 'AWS_DEFAULT_REGION']));
  const ordersTableName = parseTableName(
    readFirst(values, ['ORDERS_TABLE_NAME', 'DYNAMODB_TABLE_NAME']),
  );

  const configuredEndpoint = readFirst(values, ['DYNAMODB_ENDPOINT', 'AWS_DYNAMODB_ENDPOINT']);
  const defaultEndpoint = isProduction ? undefined : DEFAULT_LOCAL_ENDPOINT;
  const dynamoDbEndpoint = parseEndpoint(
    configuredEndpoint ?? defaultEndpoint,
    'DYNAMODB_ENDPOINT',
  );

  return Object.freeze({
    nodeEnv,
    port: parsePort(values.PORT),
    isProduction,
    isTest: nodeEnv === 'test',
    awsRegion,
    region: awsRegion,
    ordersTableName,
    dynamoDbTableName: ordersTableName,
    tableName: ordersTableName,
    dynamoDbEndpoint,
    autoCreateOrdersTable: parseBoolean(
      readFirst(values, ['DYNAMODB_AUTO_CREATE_TABLE', 'AUTO_CREATE_ORDERS_TABLE']),
      'DYNAMODB_AUTO_CREATE_TABLE',
      !isProduction,
    ),
  });
}

export const environment: EnvironmentConfig = loadEnvironment();
export const env: EnvironmentConfig = environment;
export const config: EnvironmentConfig = environment;

export function getEnvironment(refresh = false): EnvironmentConfig {
  return refresh ? loadEnvironment() : environment;
}

export const loadConfig = loadEnvironment;

export default environment;

// === ARCHIVO: app/src/domain/orders/Order.ts ===
import { InvalidOrderError } from './errors';
import {
  DEFAULT_ORDER_STATUS,
  ORDER_STATUSES,
  calculateTotalAmount,
  normalizeIdentifier,
  normalizeOrderItems,
  normalizeOrderStatus,
} from './OrderInput';
import type {
  CreateOrderInput,
  OrderItemInput,
  UpdateOrderInput,
} from './OrderInput';

export { DEFAULT_ORDER_STATUS, ORDER_STATUSES };
export type { CreateOrderInput, OrderItemInput, UpdateOrderInput };

export type OrderStatus = string;

export interface OrderItem {
  readonly productId: string;
  readonly quantity: number;
  readonly unitPrice: number;
}

export interface OrderProps {
  readonly orderId: string;
  readonly customerId: string;
  readonly status: OrderStatus;
  readonly items: readonly OrderItemInput[];
  readonly totalAmount?: number;
  readonly createdAt: Date | string;
  readonly updatedAt: Date | string;
}

export interface OrderSnapshot {
  orderId: string;
  customerId: string;
  status: OrderStatus;
  items: OrderItem[];
  totalAmount: number;
  createdAt: string;
  updatedAt: string;
}

export interface OrderSummarySnapshot {
  orderId: string;
  customerId: string;
  status: OrderStatus;
  totalAmount: number;
  createdAt: string;
}

export type OrderResponse = OrderSnapshot;
export type OrderSummaryResponse = OrderSummarySnapshot;

function toValidDate(value: Date | string, field: string): Date {
  let date: Date;

  if (value instanceof Date) {
    date = new Date(value.getTime());
  } else if (typeof value === 'string' && value.trim() !== '') {
    date = new Date(value);
  } else {
    throw new InvalidOrderError(`La fecha ${field} no es válida.`, { field });
  }

  if (!Number.isFinite(date.getTime())) {
    throw new InvalidOrderError(`La fecha ${field} no es válida.`, { field });
  }
  return date;
}

function copyItems(items: readonly OrderItemInput[]): OrderItem[] {
  return items.map((item) =>
    Object.freeze({
      productId: item.productId,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
    }),
  );
}

/**
 * Entidad de dominio de una orden. Es agnóstica de transporte y persistencia:
 * su estado solo cambia mediante reglas explícitas del propio agregado.
 */
export class Order {
  public readonly orderId: string;

  private _customerId: string;
  private _status: OrderStatus;
  private _items: OrderItem[];
  private _totalAmount: number;
  private readonly _createdAt: Date;
  private _updatedAt: Date;

  constructor(props: OrderProps) {
    this.orderId = normalizeIdentifier(props.orderId, 'orderId');
    this._customerId = normalizeIdentifier(props.customerId, 'customerId');
    this._status = normalizeOrderStatus(props.status);
    this._items = copyItems(normalizeOrderItems(props.items));
    this._totalAmount = calculateTotalAmount(this._items);
    this._createdAt = toValidDate(props.createdAt, 'createdAt');
    this._updatedAt = toValidDate(props.updatedAt, 'updatedAt');
  }

  public static rehydrate(props: OrderProps): Order {
    return new Order(props);
  }

  public static reconstitute(props: OrderProps): Order {
    return new Order(props);
  }

  public static fromPersistence(props: OrderProps): Order {
    return new Order(props);
  }

  public static fromSnapshot(snapshot: OrderSnapshot): Order {
    return new Order(snapshot);
  }

  public static fromPrimitives(snapshot: OrderSnapshot): Order {
    return new Order(snapshot);
  }

  public get customerId(): string {
    return this._customerId;
  }

  public get status(): OrderStatus {
    return this._status;
  }

  public get items(): readonly OrderItem[] {
    return this._items.map((item) => ({ ...item }));
  }

  public get totalAmount(): number {
    return this._totalAmount;
  }

  public get total(): number {
    return this._totalAmount;
  }

  public get createdAt(): Date {
    return new Date(this._createdAt.getTime());
  }

  public get updatedAt(): Date {
    return new Date(this._updatedAt.getTime());
  }

  public get itemCount(): number {
    return this._items.length;
  }

  public get id(): string {
    return this.orderId;
  }

  public changeStatus(status: OrderStatus, now: Date | string = new Date()): this {
    this._status = normalizeOrderStatus(status);
    this._updatedAt = this.nextUpdatedAt(now);
    return this;
  }

  public updateStatus(status: OrderStatus, now: Date | string = new Date()): this {
    return this.changeStatus(status, now);
  }

  public hasStatus(status: OrderStatus): boolean {
    return this._status === status;
  }

  public recalculateTotal(): number {
    this._totalAmount = calculateTotalAmount(this._items);
    return this._totalAmount;
  }

  public toSnapshot(): OrderSnapshot {
    return {
      orderId: this.orderId,
      customerId: this._customerId,
      status: this._status,
      items: this._items.map((item) => ({ ...item })),
      totalAmount: this._totalAmount,
      createdAt: this._createdAt.toISOString(),
      updatedAt: this._updatedAt.toISOString(),
    };
  }

  public toPrimitives(): OrderSnapshot {
    return this.toSnapshot();
  }

  public toPersistence(): OrderSnapshot {
    return this.toSnapshot();
  }

  public toSummary(): OrderSummarySnapshot {
    return {
      orderId: this.orderId,
      customerId: this._customerId,
      status: this._status,
      totalAmount: this._totalAmount,
      createdAt: this._createdAt.toISOString(),
    };
  }

  public toOrderSummary(): OrderSummarySnapshot {
    return this.toSummary();
  }

  public toJSON(): OrderSnapshot {
    return this.toSnapshot();
  }

  public equals(other: Order): boolean {
    return other instanceof Order && other.orderId === this.orderId;
  }

  private nextUpdatedAt(value: Date | string): Date {
    const candidate = toValidDate(value, 'updatedAt');
    const minimumTime = this._updatedAt.getTime() + 1;
    return candidate.getTime() >= minimumTime ? candidate : new Date(minimumTime);
  }
}

// === ARCHIVO: app/src/domain/orders/OrderInput.ts ===
import { InvalidOrderError } from './errors';

export interface OrderItemInput {
  productId: string;
  quantity: number;
  unitPrice: number;
}

export interface CreateOrderInput {
  customerId: string;
  items: OrderItemInput[];
}

export interface UpdateOrderInput {
  customerId: string;
  status: string;
  items: OrderItemInput[];
}

export type OrderItem = OrderItemInput;
export type OrderInput = CreateOrderInput;
export type CreateOrderRequest = CreateOrderInput;
export type UpdateOrderRequest = UpdateOrderInput;

export const DEFAULT_ORDER_STATUS = 'PENDING';
export const MAX_ORDER_ITEMS = 100;
export const MAX_ORDER_QUANTITY = 1_000_000;

export const ORDER_STATUSES = [
  'PENDING',
  'CONFIRMED',
  'PROCESSING',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
] as const;

export type KnownOrderStatus = (typeof ORDER_STATUSES)[number];

const CONTROL_CHARACTERS = /[\u0000-\u001F\u007F]/;
const STATUS_PATTERN = /^[A-Za-z][A-Za-z0-9_-]{0,39}$/;

function invalid(field: string, message: string): never {
  throw new InvalidOrderError(message, { field });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function normalizeIdentifier(
  value: unknown,
  field: string,
  maxLength = 128,
): string {
  if (typeof value !== 'string') {
    return invalid(field, `El campo ${field} debe ser una cadena no vacía.`);
  }

  const normalized = value.trim();
  if (normalized === '') {
    return invalid(field, `El campo ${field} no puede estar vacío.`);
  }
  if (normalized.length > maxLength) {
    return invalid(field, `El campo ${field} no puede superar ${maxLength} caracteres.`);
  }
  if (CONTROL_CHARACTERS.test(normalized)) {
    return invalid(field, `El campo ${field} contiene caracteres de control.`);
  }
  return normalized;
}

export function normalizeOrderStatus(value: unknown): string {
  if (typeof value !== 'string') {
    return invalid('status', 'El estado de la orden debe ser una cadena no vacía.');
  }

  const status = value.trim();
  if (!STATUS_PATTERN.test(status)) {
    return invalid(
      'status',
      'El estado debe comenzar con una letra y contener solo letras, números, guiones o guiones bajos.',
    );
  }
  return status;
}

function normalizeQuantity(value: unknown, index: number): number {
  if (
    typeof value !== 'number' ||
    !Number.isSafeInteger(value) ||
    value <= 0 ||
    value > MAX_ORDER_QUANTITY
  ) {
    throw new InvalidOrderError(
      `La cantidad del ítem ${index + 1} debe ser un entero entre 1 y ${MAX_ORDER_QUANTITY}.`,
      { field: `items[${index}].quantity`, index },
    );
  }
  return value;
}

function normalizeUnitPrice(value: unknown, index: number): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < 0) {
    throw new InvalidOrderError(
      `El precio unitario del ítem ${index + 1} debe ser un entero no negativo en unidades monetarias mínimas.`,
      { field: `items[${index}].unitPrice`, index },
    );
  }
  return value;
}

export function normalizeOrderItemInput(value: unknown, index = 0): OrderItemInput {
  if (!isRecord(value)) {
    throw new InvalidOrderError(`El ítem ${index + 1} de la orden no es válido.`, {
      field: `items[${index}]`,
      index,
    });
  }

  return {
    productId: normalizeIdentifier(value.productId, `items[${index}].productId`),
    quantity: normalizeQuantity(value.quantity, index),
    unitPrice: normalizeUnitPrice(value.unitPrice, index),
  };
}

export function calculateTotalAmount(items: readonly OrderItemInput[]): number {
  let total = 0;

  items.forEach((item, index) => {
    if (
      !Number.isSafeInteger(item.quantity) ||
      !Number.isSafeInteger(item.unitPrice) ||
      item.quantity <= 0 ||
      item.unitPrice < 0
    ) {
      throw new InvalidOrderError(`El ítem ${index + 1} tiene importes inválidos.`, {
        field: `items[${index}]`,
        index,
      });
    }

    const lineAmount = item.quantity * item.unitPrice;
    if (!Number.isSafeInteger(lineAmount) || !Number.isSafeInteger(total + lineAmount)) {
      throw new InvalidOrderError('El monto total de la orden excede el rango seguro.', {
        field: 'totalAmount',
      });
    }
    total += lineAmount;
  });

  return total;
}

export function normalizeOrderItems(value: unknown): OrderItemInput[] {
  if (!Array.isArray(value) || value.length === 0) {
    return invalid('items', 'La orden debe contener al menos un ítem.');
  }
  if (value.length > MAX_ORDER_ITEMS) {
    return invalid('items', `La orden no puede contener más de ${MAX_ORDER_ITEMS} ítems.`);
  }

  const items = value.map((item, index) => normalizeOrderItemInput(item, index));
  calculateTotalAmount(items);
  return items;
}

export function normalizeCreateOrderInput(input: CreateOrderInput): CreateOrderInput {
  const candidate = input as unknown;
  if (!isRecord(candidate)) {
    return invalid('body', 'El cuerpo para crear la orden no es válido.');
  }

  return {
    customerId: normalizeIdentifier(candidate.customerId, 'customerId'),
    items: normalizeOrderItems(candidate.items),
  };
}

export function normalizeUpdateOrderInput(input: UpdateOrderInput): UpdateOrderInput {
  const candidate = input as unknown;
  if (!isRecord(candidate)) {
    return invalid('body', 'El cuerpo para actualizar la orden no es válido.');
  }

  return {
    customerId: normalizeIdentifier(candidate.customerId, 'customerId'),
    status: normalizeOrderStatus(candidate.status),
    items: normalizeOrderItems(candidate.items),
  };
}

export const validateCreateOrderInput = normalizeCreateOrderInput;
export const validateUpdateOrderInput = normalizeUpdateOrderInput;
export const assertValidCreateOrderInput = normalizeCreateOrderInput;
export const assertValidUpdateOrderInput = normalizeUpdateOrderInput;
export const sumOrderItems = calculateTotalAmount;

// === ARCHIVO: app/src/domain/orders/errors.ts ===
export type DomainErrorDetails = Readonly<Record<string, unknown>>;

export interface DomainErrorOptions {
  readonly details?: DomainErrorDetails;
  readonly cause?: unknown;
}

export class DomainError extends Error {
  public readonly code: string;
  public readonly details?: DomainErrorDetails;
  public readonly cause?: unknown;

  constructor(
    code: string,
    message: string,
    options: DomainErrorOptions = {},
  ) {
    super(message);
    Object.setPrototypeOf(this, new.target.prototype);
    this.name = new.target.name;
    this.code = code;

    if (options.details !== undefined) {
      this.details = Object.freeze({ ...options.details });
    }
    if (options.cause !== undefined) {
      this.cause = options.cause;
    }

    if (typeof Error.captureStackTrace === 'function') {
      Error.captureStackTrace(this, new.target);
    }
  }

  public toJSON(): {
    name: string;
    code: string;
    message: string;
    details?: DomainErrorDetails;
  } {
    return {
      name: this.name,
      code: this.code,
      message: this.message,
      ...(this.details !== undefined ? { details: this.details } : {}),
    };
  }
}

export class ValidationError extends DomainError {
  constructor(message = 'La solicitud no es válida.', details?: DomainErrorDetails) {
    super('VALIDATION_ERROR', message, { details });
  }
}

export class InvalidOrderError extends DomainError {
  constructor(message = 'La orden no cumple las reglas del dominio.', details?: DomainErrorDetails) {
    super('INVALID_ORDER', message, { details });
  }
}

export class OrderNotFoundError extends DomainError {
  public readonly orderId: string;

  constructor(orderId: string, message?: string) {
    super('ORDER_NOT_FOUND', message ?? `No existe una orden con orderId "${orderId}".`, {
      details: { orderId },
    });
    this.orderId = orderId;
  }
}

export class OrderAlreadyExistsError extends DomainError {
  public readonly orderId: string;

  constructor(orderId: string, message?: string) {
    super('ORDER_ALREADY_EXISTS', message ?? `La orden "${orderId}" ya existe.`, {
      details: { orderId },
    });
    this.orderId = orderId;
  }
}

export class OrderConflictError extends DomainError {
  constructor(
    message = 'La orden fue modificada o eliminada por otra operación.',
    details?: DomainErrorDetails,
    cause?: unknown,
  ) {
    super('ORDER_CONFLICT', message, { details, cause });
  }
}

export class InvalidOrderStatusTransitionError extends DomainError {
  public readonly currentStatus: string;
  public readonly nextStatus: string;

  constructor(currentStatus: string, nextStatus: string) {
    super(
      'INVALID_ORDER_STATUS_TRANSITION',
      `No se puede cambiar el estado de la orden de "${currentStatus}" a "${nextStatus}".`,
      { details: { currentStatus, nextStatus } },
    );
    this.currentStatus = currentStatus;
    this.nextStatus = nextStatus;
  }
}

export class InvalidCursorError extends DomainError {
  constructor(
    message = 'El cursor de paginación no es válido o ha expirado.',
    details?: DomainErrorDetails,
    cause?: unknown,
  ) {
    super('INVALID_CURSOR', message, { details, cause });
  }
}

export class OrderPersistenceError extends DomainError {
  constructor(
    message = 'No fue posible completar la operación de persistencia de la orden.',
    options: DomainErrorOptions = {},
  ) {
    super('ORDER_PERSISTENCE_ERROR', message, options);
  }
}

export { InvalidOrderError as OrderValidationError };
export { InvalidOrderError as OrderInvariantError };
export { OrderConflictError as ConcurrentOrderModificationError };

// === ARCHIVO: app/src/domain/orders/OrderRepository.ts ===
import type { Order } from './Order';

export interface OrderReadRepository {
  findById(orderId: string): Promise<Order | null>;
}

export interface OrderWriteRepository {
  create(order: Order): Promise<void>;
  update(order: Order): Promise<void>;
  delete(orderId: string): Promise<void>;
}

export interface OrderRepository extends OrderReadRepository, OrderWriteRepository {}

export type OrderReader = OrderReadRepository;
export type OrderWriter = OrderWriteRepository;

export interface OrderRepositoryOperationContext {
  readonly operation: 'create' | 'findById' | 'update' | 'delete';
  readonly orderId?: string;
}

export function isOrderRepository(value: unknown): value is OrderRepository {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Partial<OrderRepository>;
  return (
    typeof candidate.create === 'function' &&
    typeof candidate.findById === 'function' &&
    typeof candidate.update === 'function' &&
    typeof candidate.delete === 'function'
  );
}

// === ARCHIVO: app/src/domain/orders/OrderPage.ts ===
import { InvalidCursorError } from './errors';
import type { OrderSummarySnapshot } from './Order';

export type { OrderSummarySnapshot };
export type OrderSummary = OrderSummarySnapshot;
export type OrderSummaryResponse = OrderSummarySnapshot;
export type OrderPageItem = OrderSummarySnapshot;

export interface OrderPageResponse {
  items: OrderSummarySnapshot[];
  nextCursor: string | null;
}

export type OrderPageResult = OrderPageResponse;
export type OrderCursorPayload = Record<string, unknown>;

const BASE64URL_PATTERN = /^[A-Za-z0-9_-]+$/;
const MAX_CURSOR_LENGTH = 8192;

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

export function encodeOrderCursor(lastEvaluatedKey: unknown): string {
  if (!isPlainRecord(lastEvaluatedKey) || Object.keys(lastEvaluatedKey).length === 0) {
    throw new InvalidCursorError(
      'No se puede codificar un cursor sin una clave de continuación.',
    );
  }

  let serialized: string;
  try {
    serialized = JSON.stringify(lastEvaluatedKey);
  } catch (cause) {
    throw new InvalidCursorError('La clave de continuación no es serializable.', undefined, cause);
  }

  if (typeof serialized !== 'string' || serialized.length > MAX_CURSOR_LENGTH) {
    throw new InvalidCursorError('La clave de continuación excede el tamaño permitido.');
  }

  return Buffer.from(serialized, 'utf8').toString('base64url');
}

export function decodeOrderCursor(cursor: string): OrderCursorPayload {
  if (
    typeof cursor !== 'string' ||
    cursor.length === 0 ||
    cursor.length > MAX_CURSOR_LENGTH ||
    !BASE64URL_PATTERN.test(cursor)
  ) {
    throw new InvalidCursorError();
  }

  let parsed: unknown;
  try {
    const serialized = Buffer.from(cursor, 'base64url').toString('utf8');
    parsed = JSON.parse(serialized);
  } catch (cause) {
    throw new InvalidCursorError('El cursor no contiene una clave de continuación válida.', undefined, cause);
  }

  if (!isPlainRecord(parsed) || Object.keys(parsed).length === 0) {
    throw new InvalidCursorError('El cursor no contiene una clave de continuación válida.');
  }

  return parsed;
}

export const encodeCursor = encodeOrderCursor;
export const decodeCursor = decodeOrderCursor;
export const encodeLastEvaluatedKey = encodeOrderCursor;
export const decodeLastEvaluatedKey = decodeOrderCursor;

export class OrderPage {
  private readonly _items: OrderSummarySnapshot[];

  public readonly nextCursor: string | null;

  constructor(
    items: readonly OrderSummarySnapshot[] = [],
    nextCursor: string | null = null,
  ) {
    this._items = items.map((item) =>
      Object.freeze({
        orderId: item.orderId,
        customerId: item.customerId,
        status: item.status,
        totalAmount: item.totalAmount,
        createdAt: item.createdAt,
      }),
    );
    Object.freeze(this._items);
    this.nextCursor =
      typeof nextCursor === 'string' && nextCursor.trim() !== '' ? nextCursor : null;
  }

  public static fromResponse(response: OrderPageResponse): OrderPage {
    return new OrderPage(response.items, response.nextCursor);
  }

  public static fromItems(
    items: readonly OrderSummarySnapshot[],
    nextCursor: string | null = null,
  ): OrderPage {
    return new OrderPage(items, nextCursor);
  }

  public static empty(): OrderPage {
    return new OrderPage([], null);
  }

  public static encodeCursor(lastEvaluatedKey: unknown): string {
    return encodeOrderCursor(lastEvaluatedKey);
  }

  public static decodeCursor(cursor: string): OrderCursorPayload {
    return decodeOrderCursor(cursor);
  }

  public get items(): OrderSummarySnapshot[] {
    return this._items.map((item) => ({ ...item }));
  }

  public get orders(): OrderSummarySnapshot[] {
    return this.items;
  }

  public get size(): number {
    return this._items.length;
  }

  public get isEmpty(): boolean {
    return this._items.length === 0;
  }

  public get hasNextPage(): boolean {
    return this.nextCursor !== null;
  }

  public toResponse(): OrderPageResponse {
    return {
      items: this.items,
      nextCursor: this.nextCursor,
    };
  }

  public toJSON(): OrderPageResponse {
    return this.toResponse();
  }
}

// === ARCHIVO: app/src/infrastructure/dynamodb/createOrdersTable.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import {
  CreateTableCommand,
  DescribeTableCommand,
  DynamoDBClient,
} from '@aws-sdk/client-dynamodb';
import { OrdersTableConfig } from './OrdersTableConfig';
import { OrdersTableProvisioningError } from './OrdersTableProvisioningError';

const POLL_INTERVAL_MS = 250;
const MAX_WAIT_MS = 10_000;

/**
 * Aprovisiona la tabla de órdenes únicamente para entornos locales de desarrollo
 * y pruebas. En un entorno real la tabla la gestiona la infraestructura.
 */
export async function createOrdersTable(
  client: DynamoDBClient,
  config: OrdersTableConfig,
): Promise<void> {
  throw new Error('TODO(reto): createOrdersTable');
}

async function createTable(client: DynamoDBClient, tableName: string): Promise<void> {
  try {
    await client.send(
      new CreateTableCommand({
        TableName: tableName,
        KeySchema: [{ AttributeName: 'orderId', KeyType: 'HASH' }],
        AttributeDefinitions: [{ AttributeName: 'orderId', AttributeType: 'S' }],
        BillingMode: 'PAY_PER_REQUEST',
      }),
    );
  } catch (error) {
    throw new OrdersTableProvisioningError(
      `No fue posible crear la tabla "${tableName}": ${describeError(error)}`,
    );
  }
}

async function waitUntilActive(client: DynamoDBClient, tableName: string): Promise<void> {
  const deadline = Date.now() + MAX_WAIT_MS;
  let lastStatus: string | null = null;

  while (Date.now() <= deadline) {
    lastStatus = await describeTableStatus(client, tableName);
    if (lastStatus === 'ACTIVE') {
      return;
    }

    const remaining = deadline - Date.now();
    if (remaining <= 0) {
      break;
    }
    await delay(Math.min(POLL_INTERVAL_MS, remaining));
  }

  throw new OrdersTableProvisioningError(
    `La tabla "${tableName}" no alcanzó el estado ACTIVE dentro de ${MAX_WAIT_MS} ms ` +
      `(último estado observado: ${lastStatus ?? 'desconocido'}).`,
  );
}

async function describeTableStatus(
  client: DynamoDBClient,
  tableName: string,
): Promise<string | null> {
  try {
    const response = await client.send(new DescribeTableCommand({ TableName: tableName }));
    return response.Table?.TableStatus ?? null;
  } catch (error) {
    if (isResourceNotFound(error)) {
      return null;
    }
    throw new OrdersTableProvisioningError(
      `No fue posible describir la tabla "${tableName}": ${describeError(error)}`,
    );
  }
}

function resolveTableName(config: OrdersTableConfig): string {
  const source = (config ?? {}) as unknown as Record<string, unknown>;
  const raw = source.tableName ?? source.ordersTableName ?? source.name;

  if (typeof raw !== 'string' || raw.trim() === '') {
    throw new OrdersTableProvisioningError(
      'El nombre de la tabla de órdenes es obligatorio para aprovisionarla.',
    );
  }

  return raw.trim();
}

function isResourceNotFound(error: unknown): boolean {
  if (typeof error !== 'object' || error === null) {
    return false;
  }
  const candidate = error as { name?: unknown; code?: unknown; __type?: unknown };
  return (
    candidate.name === 'ResourceNotFoundException' ||
    candidate.code === 'ResourceNotFoundException' ||
    (typeof candidate.__type === 'string' &&
      candidate.__type.includes('ResourceNotFoundException'))
  );
}

function describeError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function delay(milliseconds: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });
}

// === ARCHIVO: app/src/infrastructure/dynamodb/DynamoOrderRepository.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import {
  DeleteCommand,
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
} from '@aws-sdk/lib-dynamodb';
import { Order, OrderProps } from '../../domain/orders/Order';
import { OrderConflictError } from '../../domain/orders/errors';
import { OrderRepository } from '../../domain/orders/OrderRepository';
import { OrdersTableConfig } from './OrdersTableConfig';

/**
 * Adaptador de salida que persiste las órdenes en DynamoDB.
 *
 * El puerto declara escrituras sin valor de retorno; las sobrecargas concretas
 * exponen además el resultado de la operación para que los casos de uso puedan
 * distinguir una escritura aplicada de una condición que no se cumplió.
 */
export class DynamoOrderRepository implements OrderRepository {
  private readonly tableName: string;

  public constructor(
    private readonly documentClient: DynamoDBDocumentClient,
    config: OrdersTableConfig | string,
  ) {
    this.tableName = resolveTableName(config);
  }

  public create(order: Order): Promise<Order>;
  public create(order: Order): Promise<void>;
  public async create(order: Order): Promise<any> {
    throw new Error('TODO(reto): create');
  }

  public async findById(orderId: string): Promise<Order | null> {
    throw new Error('TODO(reto): findById');
  }

  public update(order: Order): Promise<Order | null>;
  public update(order: Order): Promise<void>;
  public async update(order: Order): Promise<any> {
    throw new Error('TODO(reto): update');
  }

  public delete(orderId: string): Promise<boolean>;
  public delete(orderId: string): Promise<void>;
  public async delete(orderId: string): Promise<any> {
    throw new Error('TODO(reto): delete');
  }
}

function resolveTableName(config: OrdersTableConfig | string): string {
  if (typeof config === 'string') {
    if (config.trim() === '') {
      throw new Error('El nombre de la tabla de órdenes es obligatorio.');
    }
    return config.trim();
  }

  const source = (config ?? {}) as unknown as Record<string, unknown>;
  const raw = source.tableName ?? source.ordersTableName ?? source.name;
  if (typeof raw !== 'string' || raw.trim() === '') {
    throw new Error('El nombre de la tabla de órdenes es obligatorio.');
  }
  return raw.trim();
}

function isConditionalCheckFailed(error: unknown): boolean {
  if (typeof error !== 'object' || error === null) {
    return false;
  }
  const candidate = error as { name?: unknown; code?: unknown; __type?: unknown };
  return (
    candidate.name === 'ConditionalCheckFailedException' ||
    candidate.code === 'ConditionalCheckFailedException' ||
    (typeof candidate.__type === 'string' &&
      candidate.__type.includes('ConditionalCheckFailedException'))
  );
}

// === ARCHIVO: app/src/application/orders/OrderService.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { randomUUID } from 'crypto';
import { Order } from '../../domain/orders/Order';
import {
  CreateOrderInput,
  OrderItemInput,
  UpdateOrderInput,
} from '../../domain/orders/OrderInput';
import {
  InvalidOrderError,
  OrderNotFoundError,
  ValidationError,
} from '../../domain/orders/errors';
import { OrderRepository } from '../../domain/orders/OrderRepository';
import { OrderServicePort } from './OrderServicePort';

export interface OrderServiceOptions {
  readonly idGenerator?: () => string;
  readonly clock?: () => Date;
  readonly generateId?: () => string;
  readonly now?: () => Date;
}

interface NormalizedUpdateOrderInput {
  readonly customerId: string;
  readonly status?: string;
  readonly items: OrderItemInput[];
}

interface OrderRepositoryOutcomes {
  create(order: Order): Promise<unknown>;
  update(order: Order): Promise<unknown>;
  delete(orderId: string): Promise<unknown>;
}

export class OrderService implements OrderServicePort {
  private readonly idGenerator: () => string;
  private readonly clock: () => Date;

  public constructor(repository: OrderRepository, options?: OrderServiceOptions);
  public constructor(
    repository: OrderRepository,
    idGenerator?: () => string,
    clock?: () => Date,
  );
  public constructor(
    private readonly repository: OrderRepository,
    optionsOrIdGenerator: OrderServiceOptions | (() => string) = {},
    clock?: () => Date,
  ) {
    const options: OrderServiceOptions =
      typeof optionsOrIdGenerator === 'function'
        ? { idGenerator: optionsOrIdGenerator, clock }
        : optionsOrIdGenerator;

    this.idGenerator = options.idGenerator ?? options.generateId ?? (() => randomUUID());
    this.clock = options.clock ?? options.now ?? (() => new Date());
  }

  public async create(input: CreateOrderInput): Promise<Order> {
    throw new Error('TODO(reto): create');
  }

  public async getById(orderId: string): Promise<Order> {
    throw new Error('TODO(reto): getById');
  }

  public async update(orderId: string, input: UpdateOrderInput): Promise<Order> {
    throw new Error('TODO(reto): update');
  }

  public async delete(orderId: string): Promise<void> {
    throw new Error('TODO(reto): delete');
  }

  private buildOrder(input: CreateOrderInput): Order {
    throw new Error('TODO(reto): buildOrder');
  }

  private outcomes(): OrderRepositoryOutcomes {
    throw new Error('TODO(reto): outcomes');
  }
}

function validateCreateInput(input: CreateOrderInput): CreateOrderInput {
  if (typeof input !== 'object' || input === null) {
    throw new ValidationError('La orden debe incluir un cliente y al menos un item.');
  }

  return {
    customerId: requireText(input.customerId, 'customerId'),
    items: validateItems(input.items),
  };
}

function validateUpdateInput(input: UpdateOrderInput): NormalizedUpdateOrderInput {
  if (typeof input !== 'object' || input === null) {
    throw new ValidationError('La actualización debe incluir un cliente y al menos un item.');
  }

  return {
    customerId: requireText(input.customerId, 'customerId'),
    status:
      input.status === undefined ? undefined : requireText(input.status, 'status'),
    items: validateItems(input.items),
  };
}

function validateItems(items: OrderItemInput[]): OrderItemInput[] {
  if (!Array.isArray(items) || items.length === 0) {
    throw new ValidationError('La orden debe incluir al menos un item.');
  }

  return items.map((item, index) => {
    if (typeof item !== 'object' || item === null) {
      throw new ValidationError(`El item ${index + 1} no es válido.`);
    }

    const productId = requireText(item.productId, `items[${index}].productId`);
    const quantity = item.quantity;
    const unitPrice = item.unitPrice;

    if (!Number.isSafeInteger(quantity) || quantity <= 0) {
      throw new ValidationError(
        `La cantidad del item ${index + 1} debe ser un entero positivo.`,
      );
    }

    if (!Number.isSafeInteger(unitPrice) || unitPrice < 0) {
      throw new ValidationError(
        `El precio unitario del item ${index + 1} debe ser un entero no negativo.`,
      );
    }

    return { productId, quantity, unitPrice };
  });
}

function requireIdentifier(value: string, field: string): string {
  return requireText(value, field);
}

function requireText(value: unknown, field: string): string {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new ValidationError(`El campo ${field} es obligatorio.`);
  }
  return value.trim();
}

function translateValidationError(error: unknown): unknown {
  if (error instanceof InvalidOrderError) {
    return new ValidationError(error.message);
  }
  return error;
}

export { ValidationError as OrderValidationError };

// === ARCHIVO: app/src/adapters/inbound/http/orders/createOrdersRouter.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import express, { NextFunction, Request, RequestHandler, Response, Router } from 'express';
import { OrderServicePort } from '../../../../application/orders/OrderServicePort';
import { Order, OrderResponse } from '../../../../domain/orders/Order';
import {
  CreateOrderInput,
  OrderItemInput,
  UpdateOrderInput,
} from '../../../../domain/orders/OrderInput';
import {
  InvalidOrderError,
  OrderAlreadyExistsError,
  OrderConflictError,
  OrderNotFoundError,
  ValidationError,
} from '../../../../domain/orders/errors';

const CREATE_PATHS = ['/', '/orders'];
const ITEM_PATHS = ['/:orderId', '/orders/:orderId'];

export function createOrdersRouter(service: OrderServicePort): Router {
  throw new Error('TODO(reto): createOrdersRouter');
}

function asyncHandler(
  handler: (req: Request, res: Response, next: NextFunction) => Promise<void>,
): RequestHandler {
  return (req, res, next) => {
    handler(req, res, next).catch(next);
  };
}

function errorHandler(
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (res.headersSent) {
    return;
  }

  if (isJsonSyntaxError(error)) {
    res.status(400).json({
      code: 'INVALID_JSON',
      message: 'El cuerpo de la solicitud no es un JSON válido.',
    });
    return;
  }

  if (error instanceof OrderNotFoundError) {
    res.status(404).json({ code: error.code, message: error.message });
    return;
  }

  if (error instanceof OrderConflictError || error instanceof OrderAlreadyExistsError) {
    res.status(409).json({ code: error.code, message: error.message });
    return;
  }

  if (error instanceof ValidationError || error instanceof InvalidOrderError) {
    res.status(400).json({ code: error.code, message: error.message });
    return;
  }

  res.status(500).json({
    code: 'INTERNAL_ERROR',
    message: 'Ocurrió un error interno. Inténtalo de nuevo más tarde.',
  });
}

function parseCreateOrderInput(body: unknown): CreateOrderInput {
  const source = requireBody(body);
  return {
    customerId: requireText(source.customerId, 'customerId'),
    items: parseItems(source.items),
  };
}

function parseUpdateOrderInput(body: unknown): UpdateOrderInput {
  const source = requireBody(body);
  return {
    customerId: requireText(source.customerId, 'customerId'),
    status: requireText(source.status, 'status'),
    items: parseItems(source.items),
  };
}

function requireBody(body: unknown): Record<string, unknown> {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    throw new ValidationError('El cuerpo de la solicitud debe ser un objeto JSON.');
  }
  return body as Record<string, unknown>;
}

function parseItems(value: unknown): OrderItemInput[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw new ValidationError('La orden debe incluir al menos un item.');
  }

  return value.map((item, index) => {
    if (typeof item !== 'object' || item === null || Array.isArray(item)) {
      throw new ValidationError(`El item ${index + 1} no es válido.`);
    }

    const candidate = item as Record<string, unknown>;
    const productId = requireText(candidate.productId, `items[${index}].productId`);
    const quantity = candidate.quantity;
    const unitPrice = candidate.unitPrice;

    if (typeof quantity !== 'number' || !Number.isFinite(quantity)) {
      throw new ValidationError(`La cantidad del item ${index + 1} debe ser numérica.`);
    }
    if (typeof unitPrice !== 'number' || !Number.isFinite(unitPrice)) {
      throw new ValidationError(
        `El precio unitario del item ${index + 1} debe ser numérico.`,
      );
    }

    return { productId, quantity, unitPrice };
  });
}

function requireText(value: unknown, field: string): string {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new ValidationError(`El campo ${field} es obligatorio.`);
  }
  return value.trim();
}

function toOrderResponse(order: Order | OrderResponse): OrderResponse {
  if (order instanceof Order) {
    return order.toSnapshot();
  }
  if (order && typeof (order as Order).toSnapshot === 'function') {
    return (order as Order).toSnapshot();
  }
  return order as OrderResponse;
}

function isJsonSyntaxError(error: unknown): boolean {
  if (typeof error !== 'object' || error === null) {
    return false;
  }
  const candidate = error as { type?: unknown; status?: unknown };
  return (
    candidate.type === 'entity.parse.failed' ||
    (error instanceof SyntaxError && candidate.status === 400)
  );
}

// === ARCHIVO: app/src/infrastructure/dynamodb/DynamoOrderPageRepository.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { ScanCommand } from '@aws-sdk/lib-dynamodb';
import type { ScanCommandInput } from '@aws-sdk/lib-dynamodb';
import type { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';
import type { AttributeValue } from '@aws-sdk/client-dynamodb';

import { InvalidCursorError } from '../../domain/orders/errors';
import { OrderPage, OrderSummary } from '../../domain/orders/OrderPage';
import { OrderPageQuery, OrderPageRepository } from '../../domain/orders/OrderPageRepository';
import { OrdersTableConfig } from './OrdersTableConfig';

const SUMMARY_PROJECTION = 'orderId, customerId, #status, totalAmount, createdAt';
const SUMMARY_ATTRIBUTE_NAMES = Object.freeze({ '#status': 'status' });

export class DynamoOrderPageRepository implements OrderPageRepository {
  private readonly tableName: string;

  public constructor(
    private readonly documentClient: DynamoDBDocumentClient,
    config: OrdersTableConfig | string,
  ) {
    this.tableName = resolveTableName(config);
  }

  public async fetchPage(query: OrderPageQuery): Promise<OrderPage> {
    throw new Error('TODO(reto): fetchPage');
  }
}

function resolveTableName(config: OrdersTableConfig | string): string {
  if (typeof config === 'string') {
    const name = config.trim();
    if (name === '') {
      throw new Error('El nombre de la tabla de órdenes es obligatorio.');
    }
    return name;
  }

  const candidate = config as unknown as Record<string, unknown>;
  const raw = candidate.tableName ?? candidate.ordersTableName ?? candidate.dynamoDbTableName;
  if (typeof raw !== 'string' || raw.trim() === '') {
    throw new Error('El nombre de la tabla de órdenes es obligatorio.');
  }
  return raw.trim();
}

function decodeCursor(cursor: string): Record<string, AttributeValue> {
  try {
    return OrderPage.decodeCursor(cursor) as unknown as Record<string, AttributeValue>;
  } catch (error) {
    if (error instanceof InvalidCursorError) {
      throw error;
    }
    throw new InvalidCursorError('El cursor de paginación no es válido.', { cursor }, error);
  }
}

function toOrderSummary(item: Record<string, unknown>): OrderSummary {
  return {
    orderId: asString(item.orderId),
    customerId: asString(item.customerId),
    status: asString(item.status),
    totalAmount: asNumber(item.totalAmount),
    createdAt: asDateString(item.createdAt),
  };
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value : String(value ?? '');
}

function asNumber(value: unknown): number {
  const parsed = typeof value === 'number' ? value : Number(value ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
}

function asDateString(value: unknown): string {
  if (value instanceof Date) {
    return value.toISOString();
  }
  if (typeof value === 'string') {
    return value;
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    return new Date(value).toISOString();
  }
  return new Date(0).toISOString();
}

// === ARCHIVO: app/src/application/orders/OrderQueryService.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { ValidationError } from '../../domain/orders/errors';
import { OrderPage } from '../../domain/orders/OrderPage';
import { OrderPageQuery, OrderPageRepository } from '../../domain/orders/OrderPageRepository';
import { OrderQueryServicePort } from './OrderQueryServicePort';

export class OrderQueryService implements OrderQueryServicePort {
  private static readonly DEFAULT_LIMIT = 20;
  private static readonly MIN_LIMIT = 1;
  private static readonly MAX_LIMIT = 100;

  public constructor(private readonly repository: OrderPageRepository) {}

  public async list(query?: OrderPageQuery): Promise<OrderPage> {
    throw new Error('TODO(reto): list');
  }

  private resolveLimit(limit: number | null | undefined): number {
    throw new Error('TODO(reto): resolveLimit');
  }
}

// === ARCHIVO: app/src/acceptance/f1.test.ts ===
import {
  CreateTableCommand,
  DescribeTableCommand,
  DynamoDBClient,
} from '@aws-sdk/client-dynamodb';
import { createOrdersTable } from '../infrastructure/dynamodb/createOrdersTable';
import { OrdersTableConfig } from '../infrastructure/dynamodb/OrdersTableConfig';
import { OrdersTableProvisioningError } from '../infrastructure/dynamodb/OrdersTableProvisioningError';

function clientDouble(send: jest.Mock): DynamoDBClient {
  return { send } as unknown as DynamoDBClient;
}

function tableConfig(tableName: string): OrdersTableConfig {
  return { tableName } as OrdersTableConfig;
}

function resourceNotFound(): Error {
  return Object.assign(new Error('Table not found'), {
    name: 'ResourceNotFoundException',
  });
}

describe('createOrdersTable', () => {
  it('crea la tabla local cuando no existe', async () => {
    const send = jest
      .fn()
      .mockRejectedValueOnce(resourceNotFound())
      .mockResolvedValueOnce({})
      .mockResolvedValueOnce({ Table: { TableStatus: 'ACTIVE' } });
    const client = clientDouble(send);

    await createOrdersTable(client, tableConfig('Orders'));

    const commands = send.mock.calls.map((call) => call[0]);
    expect(commands[0]).toBeInstanceOf(DescribeTableCommand);
    expect(commands[1]).toBeInstanceOf(CreateTableCommand);

    const createInput = (commands[1] as CreateTableCommand).input;
    expect(createInput.TableName).toBe('Orders');
    expect(createInput.KeySchema).toEqual([{ AttributeName: 'orderId', KeyType: 'HASH' }]);
    expect(createInput.AttributeDefinitions).toEqual([
      { AttributeName: 'orderId', AttributeType: 'S' },
    ]);

    expect(commands[2]).toBeInstanceOf(DescribeTableCommand);
    expect((commands[2] as DescribeTableCommand).input.TableName).toBe('Orders');
  });

  it('no recrea una tabla activa', async () => {
    const send = jest.fn().mockResolvedValue({ Table: { TableStatus: 'ACTIVE' } });
    const client = clientDouble(send);

    await createOrdersTable(client, tableConfig('Orders'));

    expect(send).toHaveBeenCalledTimes(1);
    expect(send.mock.calls.some((call) => call[0] instanceof CreateTableCommand)).toBe(false);
  });

  it('rechaza una configuración sin nombre de tabla', async () => {
    const send = jest.fn();
    const client = clientDouble(send);

    await expect(createOrdersTable(client, tableConfig('   '))).rejects.toBeInstanceOf(
      OrdersTableProvisioningError,
    );
    expect(send).not.toHaveBeenCalled();
  });

  it('reporta un fallo del proveedor', async () => {
    const send = jest.fn().mockRejectedValue(new Error('connection refused'));
    const client = clientDouble(send);

    await expect(createOrdersTable(client, tableConfig('Orders'))).rejects.toBeInstanceOf(
      OrdersTableProvisioningError,
    );
    expect(send).toHaveBeenCalledTimes(1);
  });

  describe('con temporizadores controlados', () => {
    beforeEach(() => {
      jest.useFakeTimers();
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('agota la espera si la tabla nunca queda activa', async () => {
      const send = jest.fn().mockResolvedValue({ Table: { TableStatus: 'CREATING' } });
      const client = clientDouble(send);

      const promise = createOrdersTable(client, tableConfig('Orders'));
      const assertion = expect(promise).rejects.toBeInstanceOf(OrdersTableProvisioningError);

      await jest.advanceTimersByTimeAsync(30_000);

      await assertion;
    });
  });
});

// === ARCHIVO: app/src/acceptance/f2.test.ts ===
import express from 'express';
import request from 'supertest';

import { createOrdersRouter } from '../adapters/inbound/http/orders/createOrdersRouter';
import { OrderService } from '../application/orders/OrderService';
import { OrderServicePort } from '../application/orders/OrderServicePort';
import { CreateOrderInput, OrderItemInput, UpdateOrderInput } from '../domain/orders/OrderInput';
import { Order } from '../domain/orders/Order';
import { OrderRepository } from '../domain/orders/OrderRepository';
import {
  DomainError,
  OrderConflictError,
  OrderNotFoundError,
  ValidationError,
} from '../domain/orders/errors';
import { DynamoOrderRepository } from '../infrastructure/dynamodb/DynamoOrderRepository';

const NOW = new Date('2026-01-02T03:04:05.000Z');

function buildOrder(orderId: string, customerId: string, items: OrderItemInput[]): Order {
  return Order.create({ customerId, items }, { orderId, now: NOW });
}

function conditionalCheckFailed(): Error {
  const error = new Error('The conditional request failed');
  error.name = 'ConditionalCheckFailedException';
  return error;
}

interface CapturedCommand {
  readonly input: Record<string, any>;
}

function createDynamoDouble(handler: (command: CapturedCommand) => unknown): {
  documentClient: unknown;
  commands: CapturedCommand[];
} {
  const commands: CapturedCommand[] = [];
  const documentClient = {
    send: async (command: CapturedCommand): Promise<unknown> => {
      commands.push(command);
      return handler(command);
    },
  };
  return { documentClient, commands };
}

function createRepositoryDouble(overrides: {
  create?: (order: Order) => Promise<unknown>;
  findById?: (orderId: string) => Promise<Order | null>;
  update?: (order: Order) => Promise<unknown>;
  delete?: (orderId: string) => Promise<unknown>;
} = {}) {
  const store = new Map<string, Order>();
  const create = jest.fn(async (order: Order): Promise<unknown> => {
    if (overrides.create) {
      return overrides.create(order);
    }
    store.set(order.orderId, order);
    return undefined;
  });
  const findById = jest.fn(async (orderId: string): Promise<Order | null> => {
    if (overrides.findById) {
      return overrides.findById(orderId);
    }
    return store.get(orderId) ?? null;
  });
  const update = jest.fn(async (order: Order): Promise<unknown> => {
    if (overrides.update) {
      return overrides.update(order);
    }
    store.set(order.orderId, order);
    return undefined;
  });
  const remove = jest.fn(async (orderId: string): Promise<unknown> => {
    if (overrides.delete) {
      return overrides.delete(orderId);
    }
    return store.delete(orderId);
  });

  const repository = {
    create,
    findById,
    update,
    delete: remove,
  } as unknown as OrderRepository;

  return { repository, store, create, findById, update, delete: remove };
}

function createHttpServiceDouble(overrides: {
  create?: (input: CreateOrderInput) => Promise<Order>;
  getById?: (orderId: string) => Promise<Order>;
  update?: (orderId: string, input: UpdateOrderInput) => Promise<Order>;
  delete?: (orderId: string) => Promise<void>;
} = {}) {
  const defaultOrder = buildOrder('order-1', 'customer-1', [
    { productId: 'product-1', quantity: 2, unitPrice: 100 },
  ]);

  const create = jest.fn(async (input: CreateOrderInput): Promise<Order> => {
    return overrides.create ? overrides.create(input) : defaultOrder;
  });
  const getById = jest.fn(async (orderId: string): Promise<Order> => {
    return overrides.getById ? overrides.getById(orderId) : defaultOrder;
  });
  const update = jest.fn(async (orderId: string, input: UpdateOrderInput): Promise<Order> => {
    return overrides.update ? overrides.update(orderId, input) : defaultOrder;
  });
  const remove = jest.fn(async (orderId: string): Promise<void> => {
    if (overrides.delete) {
      await overrides.delete(orderId);
    }
  });

  const port = {
    create,
    getById,
    update,
    delete: remove,
  } as unknown as OrderServicePort;

  return { port, create, getById, update, delete: remove };
}

function httpApp(service: OrderServicePort): express.Express {
  const app = express();
  app.use(createOrdersRouter(service));
  return app;
}

describe('DynamoOrderRepository', () => {
  it('persiste una orden nueva con escritura condicional', async () => {
    const order = buildOrder('order-1', 'customer-1', [
      { productId: 'product-1', quantity: 2, unitPrice: 100 },
    ]);
    const double = createDynamoDouble(() => ({}));
    const repository = new DynamoOrderRepository(double.documentClient as never, 'Orders');

    const result = await repository.create(order);

    expect(double.commands).toHaveLength(1);
    const input = double.commands[0].input;
    expect(input.TableName).toBe('Orders');
    expect(input.ConditionExpression).toBe('attribute_not_exists(orderId)');
    expect(input.Item).toMatchObject({
      orderId: 'order-1',
      customerId: 'customer-1',
      totalAmount: 200,
    });
    expect(result.orderId).toBe('order-1');
  });

  it('lee una orden existente por su clave', async () => {
    const stored = buildOrder('order-1', 'customer-1', [
      { productId: 'product-1', quantity: 1, unitPrice: 100 },
    ]);
    const double = createDynamoDouble(() => ({ Item: stored.toPersistence() }));
    const repository = new DynamoOrderRepository(double.documentClient as never, 'Orders');

    const found = await repository.findById('order-1');

    expect(found?.orderId).toBe('order-1');
    expect(double.commands[0].input.Key).toEqual({ orderId: 'order-1' });
  });

  it('devuelve null cuando la orden no existe', async () => {
    const double = createDynamoDouble(() => ({}));
    const repository = new DynamoOrderRepository(double.documentClient as never, 'Orders');

    await expect(repository.findById('missing')).resolves.toBeNull();
  });

  it('actualiza una orden existente', async () => {
    const order = buildOrder('order-1', 'customer-1', [
      { productId: 'product-1', quantity: 3, unitPrice: 100 },
    ]);
    const double = createDynamoDouble(() => ({}));
    const repository = new DynamoOrderRepository(double.documentClient as never, 'Orders');

    const result = await repository.update(order);

    expect(result).not.toBeNull();
    expect(double.commands[0].input.ConditionExpression).toBe('attribute_exists(orderId)');
  });

  it('no actualiza una orden inexistente', async () => {
    const order = buildOrder('missing', 'customer-1', [
      { productId: 'product-1', quantity: 1, unitPrice: 100 },
    ]);
    const double = createDynamoDouble(() => {
      throw conditionalCheckFailed();
    });
    const repository = new DynamoOrderRepository(double.documentClient as never, 'Orders');

    await expect(repository.update(order)).resolves.toBeNull();
  });

  it('elimina solo una orden existente', async () => {
    const existing = createDynamoDouble(() => ({}));
    const existingRepository = new DynamoOrderRepository(existing.documentClient as never, 'Orders');

    await expect(existingRepository.delete('order-1')).resolves.toBe(true);
    expect(existing.commands[0].input.ConditionExpression).toBe('attribute_exists(orderId)');

    const missing = createDynamoDouble(() => {
      throw conditionalCheckFailed();
    });
    const missingRepository = new DynamoOrderRepository(missing.documentClient as never, 'Orders');

    await expect(missingRepository.delete('missing')).resolves.toBe(false);
  });

  it('rechaza una creación duplicada como conflicto', async () => {
    const order = buildOrder('order-1', 'customer-1', [
      { productId: 'product-1', quantity: 1, unitPrice: 100 },
    ]);
    const double = createDynamoDouble(() => {
      throw conditionalCheckFailed();
    });
    const repository = new DynamoOrderRepository(double.documentClient as never, 'Orders');

    await expect(repository.create(order)).rejects.toBeInstanceOf(OrderConflictError);
  });

  it('propaga un fallo del cliente sin convertirlo en ausencia', async () => {
    const failure = new Error('DynamoDB unavailable');
    const double = createDynamoDouble(() => {
      throw failure;
    });
    const repository = new DynamoOrderRepository(double.documentClient as never, 'Orders');

    await expect(repository.findById('order-1')).rejects.toThrow();
    await expect(repository.delete('order-1')).rejects.toThrow();
  });
});

describe('OrderService', () => {
  const validInput: CreateOrderInput = {
    customerId: 'customer-1',
    items: [
      { productId: 'product-1', quantity: 2, unitPrice: 100 },
      { productId: 'product-2', quantity: 3, unitPrice: 50 },
    ],
  };

  it('crea una orden válida y calcula su total', async () => {
    const double = createRepositoryDouble();
    const service = new OrderService(double.repository, {
      idGenerator: () => 'order-1',
      clock: () => NOW,
    });

    const order = await service.create(validInput);

    expect(order.orderId).toBe('order-1');
    expect(order.totalAmount).toBe(350);
    expect(order.createdAt.toISOString()).toBe(NOW.toISOString());
    expect(double.create).toHaveBeenCalledTimes(1);
    expect((double.create.mock.calls[0][0] as Order).totalAmount).toBe(350);
  });

  it('rechaza items vacíos sin escribir', async () => {
    const double = createRepositoryDouble();
    const service = new OrderService(double.repository);

    await expect(service.create({ customerId: 'customer-1', items: [] })).rejects.toBeInstanceOf(
      DomainError,
    );
    expect(double.create).not.toHaveBeenCalled();
  });

  it('rechaza cantidades o precios inválidos', async () => {
    const double = createRepositoryDouble();
    const service = new OrderService(double.repository);

    await expect(
      service.create({
        customerId: 'customer-1',
        items: [{ productId: 'product-1', quantity: 0, unitPrice: 100 }],
      }),
    ).rejects.toBeInstanceOf(DomainError);
    await expect(
      service.create({
        customerId: 'customer-1',
        items: [{ productId: 'product-1', quantity: 1, unitPrice: -1 }],
      }),
    ).rejects.toBeInstanceOf(DomainError);
    expect(double.create).not.toHaveBeenCalled();
  });

  it('consulta una orden existente', async () => {
    const stored = buildOrder('order-1', 'customer-1', [
      { productId: 'product-1', quantity: 1, unitPrice: 100 },
    ]);
    const double = createRepositoryDouble();
    double.store.set(stored.orderId, stored);
    const service = new OrderService(double.repository);

    await expect(service.getById('order-1')).resolves.toBe(stored);
  });

  it('informa una orden inexistente', async () => {
    const double = createRepositoryDouble();
    const service = new OrderService(double.repository);

    await expect(service.getById('missing')).rejects.toBeInstanceOf(OrderNotFoundError);
  });

  it('actualiza una orden existente y recalcula el total', async () => {
    const existing = buildOrder('order-1', 'customer-1', [
      { productId: 'product-1', quantity: 1, unitPrice: 100 },
    ]);
    const double = createRepositoryDouble();
    double.store.set(existing.orderId, existing);
    const service = new OrderService(double.repository, {
      idGenerator: () => 'order-1',
      clock: () => NOW,
    });

    const updated = await service.update('order-1', {
      customerId: 'customer-1',
      status: 'CONFIRMED',
      items: [
        { productId: 'product-1', quantity: 2, unitPrice: 100 },
        { productId: 'product-2', quantity: 1, unitPrice: 25 },
      ],
    });

    expect(updated.orderId).toBe('order-1');
    expect(updated.totalAmount).toBe(225);
    expect(double.update).toHaveBeenCalledTimes(1);
    expect((double.update.mock.calls[0][0] as Order).totalAmount).toBe(225);
  });

  it('no actualiza ni elimina una orden inexistente', async () => {
    const existing = buildOrder('order-1', 'customer-1', [
      { productId: 'product-1', quantity: 1, unitPrice: 100 },
    ]);
    const updateDouble = createRepositoryDouble({ update: async () => null });
    updateDouble.store.set(existing.orderId, existing);
    const updateService = new OrderService(updateDouble.repository);

    await expect(
      updateService.update('order-1', {
        customerId: 'customer-1',
        status: 'CONFIRMED',
        items: [{ productId: 'product-1', quantity: 1, unitPrice: 100 }],
      }),
    ).rejects.toBeInstanceOf(OrderNotFoundError);

    const deleteDouble = createRepositoryDouble({ delete: async () => false });
    const deleteService = new OrderService(deleteDouble.repository);

    await expect(deleteService.delete('missing')).rejects.toBeInstanceOf(OrderNotFoundError);
  });
});

describe('createOrdersRouter', () => {
  const validBody = {
    customerId: 'customer-1',
    items: [{ productId: 'product-1', quantity: 2, unitPrice: 100 }],
  };

  it('crea una orden por HTTP', async () => {
    const service = createHttpServiceDouble();
    const response = await request(httpApp(service.port)).post('/orders').send(validBody);

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({
      orderId: 'order-1',
      customerId: 'customer-1',
      totalAmount: 200,
    });
    expect(service.create).toHaveBeenCalledTimes(1);
    const received = service.create.mock.calls[0][0] as CreateOrderInput;
    expect(received.customerId).toBe('customer-1');
    expect(received.items).toHaveLength(1);
  });

  it('consulta una orden por id', async () => {
    const service = createHttpServiceDouble();
    const response = await request(httpApp(service.port)).get('/orders/order-1');

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ orderId: 'order-1' });
    expect(service.getById).toHaveBeenCalledWith('order-1');
  });

  it('devuelve 404 al consultar una orden inexistente', async () => {
    const service = createHttpServiceDouble({
      getById: async () => {
        throw new OrderNotFoundError('missing');
      },
    });
    const response = await request(httpApp(service.port)).get('/orders/missing');

    expect(response.status).toBe(404);
    expect(response.body).not.toHaveProperty('stack');
    expect(JSON.stringify(response.body)).not.toContain(' at ');
  });

  it('devuelve 400 cuando la orden es inválida', async () => {
    const service = createHttpServiceDouble({
      create: async () => {
        throw new ValidationError('Los items de la orden no son válidos.');
      },
    });
    const response = await request(httpApp(service.port)).post('/orders').send(validBody);

    expect(response.status).toBe(400);
    expect(JSON.stringify(response.body)).toContain('items');
  });

  it('devuelve 409 ante una creación duplicada', async () => {
    const service = createHttpServiceDouble({
      create: async () => {
        throw new OrderConflictError('La orden ya existe.');
      },
    });
    const response = await request(httpApp(service.port)).post('/orders').send(validBody);

    expect(response.status).toBe(409);
  });

  it('actualiza y elimina con estados HTTP correctos', async () => {
    const service = createHttpServiceDouble();
    const app = httpApp(service.port);

    const putResponse = await request(app)
      .put('/orders/order-1')
      .send({
        customerId: 'customer-1',
        status: 'CONFIRMED',
        items: [{ productId: 'product-1', quantity: 2, unitPrice: 100 }],
      });
    expect(putResponse.status).toBe(200);
    expect(putResponse.body).toMatchObject({ orderId: 'order-1' });
    expect(service.update).toHaveBeenCalledWith('order-1', expect.any(Object));

    const deleteResponse = await request(app).delete('/orders/order-1');
    expect(deleteResponse.status).toBe(204);
    expect(deleteResponse.text ?? '').toBe('');
    expect(service.delete).toHaveBeenCalledWith('order-1');
  });

  it('oculta fallos internos', async () => {
    const service = createHttpServiceDouble({
      getById: async () => {
        throw new Error('dynamodb secret stack');
      },
    });
    const response = await request(httpApp(service.port)).get('/orders/order-1');

    expect(response.status).toBe(500);
    expect(response.body).not.toHaveProperty('stack');
    const serialized = JSON.stringify(response.body);
    expect(serialized).not.toContain('dynamodb secret stack');
    expect(serialized).not.toContain(' at ');
  });
});

// === ARCHIVO: app/src/acceptance/f3.test.ts ===
import { OrderQueryService } from '../application/orders/OrderQueryService';
import { InvalidCursorError, ValidationError } from '../domain/orders/errors';
import { OrderPage, OrderSummarySnapshot } from '../domain/orders/OrderPage';
import { OrderPageQuery, OrderPageRepository } from '../domain/orders/OrderPageRepository';
import { DynamoOrderPageRepository } from '../infrastructure/dynamodb/DynamoOrderPageRepository';

function summary(orderId: string): OrderSummarySnapshot {
  return {
    orderId,
    customerId: 'customer-1',
    status: 'PENDING',
    totalAmount: 250,
    createdAt: '2026-01-01T00:00:00.000Z',
  };
}

interface CapturedCommand {
  readonly input: Record<string, any>;
}

function createDynamoDouble(handler: (command: CapturedCommand) => unknown): {
  documentClient: unknown;
  commands: CapturedCommand[];
} {
  const commands: CapturedCommand[] = [];
  const documentClient = {
    send: async (command: CapturedCommand): Promise<unknown> => {
      commands.push(command);
      return handler(command);
    },
  };
  return { documentClient, commands };
}

function createQueryRepositoryDouble(
  handler: (query: OrderPageQuery) => OrderPage | Promise<OrderPage>,
): { repository: OrderPageRepository; fetchPage: jest.Mock } {
  const fetchPage = jest.fn(async (query: OrderPageQuery): Promise<OrderPage> => handler(query));
  return {
    repository: { fetchPage } as unknown as OrderPageRepository,
    fetchPage,
  };
}

describe('DynamoOrderPageRepository', () => {
  it('lee solo la primera página solicitada', async () => {
    const double = createDynamoDouble(() => ({
      Items: [summary('order-1'), summary('order-2')],
      LastEvaluatedKey: { orderId: 'order-2' },
    }));
    const repository = new DynamoOrderPageRepository(double.documentClient as never, 'Orders');

    const page = await repository.fetchPage({ limit: 2 });

    expect(double.commands).toHaveLength(1);
    const input = double.commands[0].input;
    expect(input.TableName).toBe('Orders');
    expect(input.Limit).toBe(2);
    expect(input.ExclusiveStartKey).toBeUndefined();
    expect(input.ProjectionExpression).toContain('orderId');
    expect(input.ProjectionExpression).toContain('customerId');
    expect(input.ProjectionExpression).toContain('totalAmount');
    expect(input.ProjectionExpression).toContain('createdAt');
    expect(input.ProjectionExpression).toContain('#status');
    expect(input.ExpressionAttributeNames).toEqual({ '#status': 'status' });
    expect(page.items).toHaveLength(2);
    expect(page.items.map((item) => item.orderId)).toEqual(['order-1', 'order-2']);
    expect(typeof page.nextCursor).toBe('string');
    expect(page.nextCursor).not.toBe('');
  });

  it('continúa desde el cursor sin repetir su clave', async () => {
    const cursor = OrderPage.encodeCursor({ orderId: 'order-2' });
    const double = createDynamoDouble(() => ({
      Items: [summary('order-3')],
    }));
    const repository = new DynamoOrderPageRepository(double.documentClient as never, 'Orders');

    const page = await repository.fetchPage({ limit: 2, cursor });

    expect(double.commands[0].input.ExclusiveStartKey).toEqual({ orderId: 'order-2' });
    expect(page.items.map((item) => item.orderId)).toEqual(['order-3']);
  });

  it('omite nextCursor cuando no hay más datos', async () => {
    const double = createDynamoDouble(() => ({
      Items: [summary('order-1')],
    }));
    const repository = new DynamoOrderPageRepository(double.documentClient as never, 'Orders');

    const page = await repository.fetchPage({ limit: 2 });

    expect(page.items).toHaveLength(1);
    expect(page.nextCursor).toBeNull();
  });

  it('rechaza un cursor malformado antes de consultar', async () => {
    const double = createDynamoDouble(() => ({ Items: [] }));
    const repository = new DynamoOrderPageRepository(double.documentClient as never, 'Orders');

    await expect(repository.fetchPage({ limit: 2, cursor: '%%%' })).rejects.toBeInstanceOf(
      InvalidCursorError,
    );
    expect(double.commands).toHaveLength(0);
  });

  it('no convierte un fallo de DynamoDB en una página vacía', async () => {
    const double = createDynamoDouble(() => {
      throw new Error('DynamoDB unavailable');
    });
    const repository = new DynamoOrderPageRepository(double.documentClient as never, 'Orders');

    await expect(repository.fetchPage({ limit: 2 })).rejects.toThrow('DynamoDB unavailable');
  });
});

describe('OrderQueryService', () => {
  it('usa el límite por defecto', async () => {
    const page = new OrderPage([summary('order-1')], null);
    const double = createQueryRepositoryDouble(() => page);
    const service = new OrderQueryService(double.repository);

    const result = await service.list();

    expect(double.fetchPage).toHaveBeenCalledTimes(1);
    expect(double.fetchPage.mock.calls[0][0].limit).toBe(20);
    expect(result).toBe(page);
  });

  it('respeta un límite y cursor válidos', async () => {
    const page = new OrderPage([summary('order-2')], null);
    const double = createQueryRepositoryDouble(() => page);
    const service = new OrderQueryService(double.repository);

    const result = await service.list({ limit: 25, cursor: 'cursor-opaco' });

    expect(double.fetchPage).toHaveBeenCalledWith({ limit: 25, cursor: 'cursor-opaco' });
    expect(result).toBe(page);
  });

  it('rechaza un límite fuera de rango sin consultar', async () => {
    for (const limit of [0, 101]) {
      const double = createQueryRepositoryDouble(() => OrderPage.empty());
      const service = new OrderQueryService(double.repository);

      await expect(service.list({ limit })).rejects.toBeInstanceOf(ValidationError);
      expect(double.fetchPage).not.toHaveBeenCalled();
    }
  });

  it('rechaza un límite no entero', async () => {
    const double = createQueryRepositoryDouble(() => OrderPage.empty());
    const service = new OrderQueryService(double.repository);

    await expect(service.list({ limit: 1.5 })).rejects.toBeInstanceOf(ValidationError);
    expect(double.fetchPage).not.toHaveBeenCalled();
  });

  it('propaga cursor inválido y fallos del repositorio', async () => {
    const cursorError = new InvalidCursorError();
    const invalidCursorDouble = createQueryRepositoryDouble(() => {
      throw cursorError;
    });
    const serviceWithInvalidCursor = new OrderQueryService(invalidCursorDouble.repository);

    await expect(serviceWithInvalidCursor.list({ cursor: 'cursor-invalido' })).rejects.toBe(
      cursorError,
    );

    const outage = new Error('DynamoDB unavailable');
    const outageDouble = createQueryRepositoryDouble(() => {
      throw outage;
    });
    const serviceWithOutage = new OrderQueryService(outageDouble.repository);

    await expect(serviceWithOutage.list({ limit: 10 })).rejects.toBe(outage);
  });
});

// === ARCHIVO: app/src/domain/orders/OrderPageRepository.ts ===
import { OrderPage } from './OrderPage';

/**
 * Criterios de lectura paginada expresados en términos del dominio.
 *
 * El cursor es opaco para los consumidores: su codificación y la clave desde
 * la que continúa la lectura son responsabilidad del adaptador de persistencia.
 */
export interface OrderPageQuery {
  readonly limit?: number | null;
  readonly cursor?: string | null;
}

/**
 * Puerto de salida para consultas paginadas de órdenes.
 *
 * El dominio define este contrato y la infraestructura lo implementa. Los
 * consumidores no conocen detalles de DynamoDB, como claves de continuación,
 * expresiones de proyección o clientes del SDK.
 */
export interface OrderPageRepository {
  fetchPage(query: OrderPageQuery): Promise<OrderPage>;
}

// === ARCHIVO: app/src/application/orders/OrderQueryServicePort.ts ===
import { OrderPage } from '../../domain/orders/OrderPage';
import { OrderPageQuery } from '../../domain/orders/OrderPageRepository';

/**
 * Puerto de entrada que expone el caso de uso de consulta paginada de órdenes.
 *
 * Recibe criterios de lectura y devuelve una página del dominio, manteniendo
 * a los adaptadores HTTP y de persistencia fuera de la definición del contrato.
 */
export interface OrderQueryServicePort {
  list(query?: OrderPageQuery): Promise<OrderPage>;
}

// === ARCHIVO: app/src/infrastructure/dynamodb/OrdersTableConfig.ts ===
import type { EnvironmentConfig } from '../../config/environment';

/**
 * Configuración de la tabla de órdenes en DynamoDB.
 * Este módulo describe la forma física de la tabla y construye la configuración
 * inmutable que consumen los adaptadores de salida. No lee process.env directamente.
 */

/** Atributo que actúa como clave de partición de la tabla de órdenes. */
export const ORDERS_TABLE_PARTITION_KEY = 'orderId';
/** Modo de facturación por defecto: pago por solicitud, sin capacidad provisionada. */
export const ORDERS_TABLE_BILLING_MODE = 'PAY_PER_REQUEST' as const;
/** Nombre de tabla usado cuando el entorno no define uno explícito. */
export const DEFAULT_ORDERS_TABLE_NAME = 'orders';
/** Región usada únicamente como respaldo cuando no hay configuración disponible. */
export const DEFAULT_ORDERS_TABLE_REGION = 'us-east-1';

export interface OrdersTableKeySchemaElement {
  readonly AttributeName: string;
  readonly KeyType: 'HASH' | 'RANGE';
}

export interface OrdersTableAttributeDefinition {
  readonly AttributeName: string;
  readonly AttributeType: 'S' | 'N' | 'B';
}

/**
 * Definición física de la tabla. El aprovisionamiento real (CreateTableCommand,
 * DescribeTable y espera de estado ACTIVE) vive en createOrdersTable.ts; aquí
 * solo se describe la forma que ese proceso debe aplicar.
 */
export interface OrdersTableDefinition {
  readonly TableName: string;
  readonly KeySchema: OrdersTableKeySchemaElement[];
  readonly AttributeDefinitions: OrdersTableAttributeDefinition[];
  readonly BillingMode: typeof ORDERS_TABLE_BILLING_MODE;
}

/**
 * Configuración inmutable que consumen los adaptadores de salida DynamoDB.
 * Los repositorios solo necesitan tableName; region, endpoint y
 * autoCreateOrdersTable permiten que el arranque local comparta la misma fuente
 * de verdad sin volver a leer process.env.
 */
export interface OrdersTableConfig {
  readonly tableName: string;
  readonly region: string;
  readonly endpoint?: string;
  readonly autoCreateOrdersTable: boolean;
  readonly partitionKey: string;
  readonly definition: OrdersTableDefinition;
}

const KEY_SCHEMA: readonly OrdersTableKeySchemaElement[] = Object.freeze([
  Object.freeze({ AttributeName: ORDERS_TABLE_PARTITION_KEY, KeyType: 'HASH' as const }),
]);

const ATTRIBUTE_DEFINITIONS: readonly OrdersTableAttributeDefinition[] = Object.freeze([
  Object.freeze({ AttributeName: ORDERS_TABLE_PARTITION_KEY, AttributeType: 'S' as const }),
]);

export function buildOrdersTableDefinition(tableName: string): OrdersTableDefinition {
  return {
    TableName: tableName,
    KeySchema: KEY_SCHEMA.map((element) => ({ ...element })),
    AttributeDefinitions: ATTRIBUTE_DEFINITIONS.map((attribute) => ({ ...attribute })),
    BillingMode: ORDERS_TABLE_BILLING_MODE,
  };
}

export function isOrdersTableConfig(value: unknown): value is OrdersTableConfig {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as Partial<OrdersTableConfig>;
  return (
    typeof candidate.tableName === 'string' &&
    candidate.tableName.trim() !== '' &&
    typeof candidate.region === 'string' &&
    typeof candidate.definition === 'object' &&
    candidate.definition !== null
  );
}

export function buildOrdersTableConfig(environment: EnvironmentConfig): OrdersTableConfig {
  const tableName =
    environment.ordersTableName ||
    environment.dynamoDbTableName ||
    environment.tableName ||
    DEFAULT_ORDERS_TABLE_NAME;
  const region = environment.region || environment.awsRegion || DEFAULT_ORDERS_TABLE_REGION;

  return Object.freeze({
    tableName,
    region,
    endpoint: environment.dynamoDbEndpoint,
    autoCreateOrdersTable: environment.autoCreateOrdersTable,
    partitionKey: ORDERS_TABLE_PARTITION_KEY,
    definition: Object.freeze(buildOrdersTableDefinition(tableName)),
  });
}

/**
 * Normaliza las formas aceptadas por los adaptadores: una configuración ya
 * construida, el nombre de tabla o el entorno completo. No valida el nombre
 * contra DynamoDB: esa responsabilidad pertenece al aprovisionamiento local.
 */
export function resolveOrdersTableConfig(
  source: string | EnvironmentConfig | OrdersTableConfig,
  environment?: EnvironmentConfig,
): OrdersTableConfig {
  if (isOrdersTableConfig(source)) {
    return source;
  }

  if (typeof source !== 'string') {
    return buildOrdersTableConfig(source);
  }

  const base = environment ? buildOrdersTableConfig(environment) : undefined;
  const tableName = source.trim() || base?.tableName || DEFAULT_ORDERS_TABLE_NAME;

  return Object.freeze({
    tableName,
    region: base?.region ?? DEFAULT_ORDERS_TABLE_REGION,
    endpoint: base?.endpoint,
    autoCreateOrdersTable: base?.autoCreateOrdersTable ?? false,
    partitionKey: ORDERS_TABLE_PARTITION_KEY,
    definition: Object.freeze(buildOrdersTableDefinition(tableName)),
  });
}

/**
 * Alias de compatibilidad para los consumidores que piden la configuración
 * de la tabla por su nombre corto. Delega en resolveOrdersTableConfig para
 * que exista una única fuente de verdad de la normalización.
 */
export const ordersTableConfig = resolveOrdersTableConfig;

// === ARCHIVO: app/src/infrastructure/dynamodb/OrdersTableProvisioningError.ts ===
/**
 * Códigos estables para que el arranque local y las pruebas puedan distinguir
 * un nombre inválido, un fallo de creación y una espera agotada sin inspeccionar
 * mensajes del SDK.
 */
export type OrdersTableProvisioningErrorCode =
  | 'ORDERS_TABLE_NAME_INVALID'
  | 'ORDERS_TABLE_CREATION_FAILED'
  | 'ORDERS_TABLE_WAIT_TIMEOUT'
  | 'ORDERS_TABLE_NOT_ACTIVE'
  | 'ORDERS_TABLE_PROVISIONING_FAILED';

export interface OrdersTableProvisioningErrorOptions {
  readonly code?: OrdersTableProvisioningErrorCode;
  readonly tableName?: string;
  readonly cause?: unknown;
  readonly retryable?: boolean;
  readonly details?: Readonly<Record<string, unknown>>;
}

/**
 * Error de infraestructura para el aprovisionamiento local de la tabla.
 * No pertenece al dominio de órdenes: nunca debe traducirse a una respuesta
 * HTTP de negocio ni filtrarse con detalles del SDK en producción.
 */
export class OrdersTableProvisioningError extends Error {
  public readonly code: OrdersTableProvisioningErrorCode;
  public readonly tableName?: string;
  public readonly retryable: boolean;
  public readonly details?: Readonly<Record<string, unknown>>;
  public readonly cause?: unknown;

  constructor(message: string, options: OrdersTableProvisioningErrorOptions = {}) {
    super(message);
    this.name = 'OrdersTableProvisioningError';
    this.code = options.code ?? 'ORDERS_TABLE_PROVISIONING_FAILED';
    this.tableName = options.tableName;
    this.retryable = options.retryable ?? false;
    this.details = options.details;
    this.cause = options.cause;

    Object.setPrototypeOf(this, new.target.prototype);
    if (typeof Error.captureStackTrace === 'function') {
      Error.captureStackTrace(this, new.target);
    }
  }

  public static invalidTableName(tableName: string, cause?: unknown): OrdersTableProvisioningError {
    return new OrdersTableProvisioningError(
      `El nombre de tabla "${tableName}" no cumple las reglas de DynamoDB.`,
      {
        code: 'ORDERS_TABLE_NAME_INVALID',
        tableName,
        cause,
        retryable: false,
      },
    );
  }

  public static creationFailed(
    tableName: string,
    cause?: unknown,
  ): OrdersTableProvisioningError {
    return new OrdersTableProvisioningError(
      `No fue posible crear la tabla de órdenes "${tableName}".`,
      {
        code: 'ORDERS_TABLE_CREATION_FAILED',
        tableName,
        cause,
        retryable: true,
      },
    );
  }

  public static waitTimeout(
    tableName: string,
    timeoutMs: number,
    lastStatus?: string | null,
  ): OrdersTableProvisioningError {
    return new OrdersTableProvisioningError(
      `La tabla "${tableName}" no alcanzó el estado ACTIVE en ${timeoutMs} ms.`,
      {
        code: 'ORDERS_TABLE_WAIT_TIMEOUT',
        tableName,
        retryable: true,
        details: { timeoutMs, lastStatus: lastStatus ?? null },
      },
    );
  }

  public static notActive(
    tableName: string,
    status?: string | null,
  ): OrdersTableProvisioningError {
    return new OrdersTableProvisioningError(
      `La tabla "${tableName}" existe pero no está disponible para operar.`,
      {
        code: 'ORDERS_TABLE_NOT_ACTIVE',
        tableName,
        retryable: true,
        details: { status: status ?? null },
      },
    );
  }

  public toJSON(): Readonly<Record<string, unknown>> {
    return Object.freeze({
      name: this.name,
      code: this.code,
      message: this.message,
      tableName: this.tableName ?? null,
      retryable: this.retryable,
      details: this.details ?? null,
    });
  }
}

// === ARCHIVO: app/src/infrastructure/dynamodb/dynamoClients.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import type { DynamoDBClientConfig } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';
import type { EnvironmentConfig } from '../../config/environment';
import {
  buildOrdersTableConfig,
  type OrdersTableConfig,
} from './OrdersTableConfig';

export interface DynamoClientSettings {
  readonly region?: string;
  readonly endpoint?: string;
  readonly maxAttempts?: number;
}

export interface DynamoClients {
  readonly client: DynamoDBClient;
  readonly documentClient: DynamoDBDocumentClient;
  readonly config: OrdersTableConfig;
}

const DEFAULT_MAX_ATTEMPTS = 3;
const LOCAL_HOSTNAMES = new Set([
  'localhost',
  '127.0.0.1',
  '0.0.0.0',
  '::1',
  'host.docker.internal',
  'dynamodb',
  'dynamodb-local',
  'localstack',
]);

/**
 * Detecta endpoints de desarrollo. Solo en esos casos se inyectan credenciales
 * ficticias para evitar que el SDK resuelva credenciales por IMDS.
 */
export function isLocalDynamoEndpoint(endpoint?: string): boolean {
  if (typeof endpoint !== 'string' || endpoint.trim() === '') {
    return false;
  }

  try {
    const hostname = new URL(endpoint).hostname.toLowerCase();
    return LOCAL_HOSTNAMES.has(hostname) || hostname.endsWith('.local');
  } catch {
    return false;
  }
}

export function buildDynamoClientConfig(
  config: OrdersTableConfig,
  overrides: DynamoClientSettings = {},
): DynamoDBClientConfig {
  const endpoint = overrides.endpoint ?? config.endpoint;
  const clientConfig: DynamoDBClientConfig = {
    region: overrides.region ?? config.region,
    maxAttempts: overrides.maxAttempts ?? DEFAULT_MAX_ATTEMPTS,
  };

  if (endpoint !== undefined && endpoint.trim() !== '') {
    clientConfig.endpoint = endpoint;

    if (isLocalDynamoEndpoint(endpoint)) {
      clientConfig.credentials = {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID?.trim() || 'local',
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY?.trim() || 'local',
      };
    }
  }

  return clientConfig;
}

/**
 * Construye el cliente de bajo nivel. El constructor no abre sockets ni resuelve
 * credenciales de forma bloqueante: la conexión ocurre en el primer comando.
 */
export function createDynamoDbClient(
  config: OrdersTableConfig,
  overrides: DynamoClientSettings = {},
): DynamoDBClient {
  return new DynamoDBClient(buildDynamoClientConfig(config, overrides));
}

export function createDynamoDocumentClient(client: DynamoDBClient): DynamoDBDocumentClient {
  throw new Error('TODO(reto): createDynamoDocumentClient');
}

/**
 * Fábrica única para composición raíz y pruebas. Recibe el entorno ya validado
 * y devuelve cliente, DocumentClient y configuración de tabla coherentes entre sí.
 */
export function createDynamoClients(
  environment: EnvironmentConfig,
  overrides: DynamoClientSettings = {},
): DynamoClients {
  throw new Error('TODO(reto): createDynamoClients');
}

/** Alias de compatibilidad para la composición raíz. */
export const createDynamoClient = createDynamoDbClient;
/** Alias de compatibilidad para pruebas que solo necesitan el DocumentClient. */
export const createDocumentClient = createDynamoDocumentClient;

// === ARCHIVO: app/src/adapters/inbound/http/orders/createOrderQueryRouter.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import {
  Router,
  type ErrorRequestHandler,
  type NextFunction,
  type Request,
  type Response,
} from 'express';

import type { OrderQueryServicePort } from '../../../../application/orders/OrderQueryServicePort';
import {
  DomainError,
  InvalidCursorError,
  InvalidOrderError,
  ValidationError,
} from '../../../../domain/orders/errors';
import type { OrderPageQuery } from '../../../../domain/orders/OrderPageRepository';

const LIST_ORDERS_PATH = '/orders';
const MIN_PAGE_LIMIT = 1;
const MAX_PAGE_LIMIT = 100;

const CLIENT_QUERY_ERROR_CODES = new Set([
  'VALIDATION_ERROR',
  'INVALID_ORDER',
  'INVALID_QUERY',
  'INVALID_LIMIT',
  'INVALID_PAGE_LIMIT',
  'INVALID_QUERY_PARAMETER',
]);

/**
 * Adaptador de entrada del listado paginado. Valida la query HTTP y delega
 * la consulta al puerto de aplicación inyectado por constructor.
 */
export function createOrderQueryRouter(
  orderQueryService: OrderQueryServicePort,
): Router {
  throw new Error('TODO(reto): createOrderQueryRouter');
}

async function listOrders(
  orderQueryService: OrderQueryServicePort,
  request: Request,
  response: Response,
): Promise<void> {
  const query = buildOrderPageQuery(request);
  const page = await orderQueryService.list(query);

  response.status(200).json(page);
}

function buildOrderPageQuery(request: Request): OrderPageQuery {
  const limit = parseLimit(request.query.limit);
  const cursor = parseCursor(request.query.cursor);

  return {
    ...(limit === undefined ? {} : { limit }),
    ...(cursor === undefined ? {} : { cursor }),
  };
}

function parseLimit(rawValue: unknown): number | undefined {
  if (rawValue === undefined) {
    return undefined;
  }

  if (typeof rawValue !== 'string' || !/^[0-9]+$/.test(rawValue)) {
    throwInvalidLimit();
  }

  const limit = Number(rawValue);

  if (
    !Number.isSafeInteger(limit) ||
    limit < MIN_PAGE_LIMIT ||
    limit > MAX_PAGE_LIMIT
  ) {
    throwInvalidLimit();
  }

  return limit;
}

function throwInvalidLimit(): never {
  throw new ValidationError(
    'El parámetro limit debe ser un entero entre 1 y 100.',
    {
      parameter: 'limit',
      minimum: MIN_PAGE_LIMIT,
      maximum: MAX_PAGE_LIMIT,
    },
  );
}

function parseCursor(rawValue: unknown): string | undefined {
  if (rawValue === undefined) {
    return undefined;
  }

  if (typeof rawValue !== 'string' || rawValue.trim() === '') {
    throw new InvalidCursorError(
      'El parámetro cursor debe ser un valor opaco no vacío.',
      { parameter: 'cursor' },
    );
  }

  return rawValue;
}

const orderQueryErrorHandler: ErrorRequestHandler = (
  error: unknown,
  _request: Request,
  response: Response,
  next: NextFunction,
): void => {
  if (response.headersSent) {
    next(error);
    return;
  }

  if (isInvalidCursorFailure(error)) {
    sendError(
      response,
      400,
      readErrorCode(error) ?? 'INVALID_CURSOR',
      readErrorMessage(error) ?? 'El cursor de paginación no es válido.',
    );
    return;
  }

  if (isClientQueryFailure(error)) {
    sendError(
      response,
      400,
      readErrorCode(error) ?? 'INVALID_QUERY',
      readErrorMessage(error) ?? 'Los parámetros de consulta no son válidos.',
    );
    return;
  }

  sendError(
    response,
    500,
    'INTERNAL_ERROR',
    'No fue posible consultar las órdenes.',
  );
};

function isInvalidCursorFailure(error: unknown): boolean {
  if (error instanceof InvalidCursorError) {
    return true;
  }

  const code = readErrorCode(error);

  if (code === 'INVALID_CURSOR' || code === 'INVALID_ORDER_CURSOR') {
    return true;
  }

  return (
    error instanceof Error &&
    (error.name === 'InvalidCursorError' ||
      error.name === 'InvalidOrderCursorError')
  );
}

function isClientQueryFailure(error: unknown): boolean {
  if (error instanceof ValidationError || error instanceof InvalidOrderError) {
    return true;
  }

  const code = readErrorCode(error);

  if (code !== undefined && CLIENT_QUERY_ERROR_CODES.has(code)) {
    return true;
  }

  if (error instanceof DomainError) {
    return false;
  }

  return (
    error instanceof Error &&
    (error.name === 'ValidationError' ||
      error.name === 'InvalidOrderError' ||
      error.name === 'OrderQueryValidationError')
  );
}

function readErrorCode(error: unknown): string | undefined {
  if (typeof error !== 'object' || error === null) {
    return undefined;
  }

  const code = (error as { code?: unknown }).code;

  return typeof code === 'string' && code.trim() !== '' ? code : undefined;
}

function readErrorMessage(error: unknown): string | undefined {
  if (!(error instanceof Error)) {
    return undefined;
  }

  return error.message.trim() === '' ? undefined : error.message;
}

function sendError(
  response: Response,
  status: number,
  code: string,
  message: string,
): void {
  response.status(status).json({ code, message });
}

export const createOrdersQueryRouter = createOrderQueryRouter;

export default createOrderQueryRouter;

// === ARCHIVO: app/src/application/orders/OrderServicePort.ts ===
import type { Order } from '../../domain/orders/Order';
import type { OrderInput, UpdateOrderInput } from '../../domain/orders/OrderInput';

/**
 * Puerto de entrada para los casos de uso de ordenes.
 *
 * Los adaptadores de entrada dependen de este contrato y no de la
 * implementacion concreta, manteniendo la logica de aplicacion independiente
 * del transporte y de la persistencia.
 */
export interface OrderServicePort {
  /** Crea una orden valida y devuelve su estado persistido. */
  create(input: OrderInput): Promise<Order>;

  /** Recupera una orden por su identificador o propaga el error de negocio. */
  getById(orderId: string): Promise<Order>;

  /** Actualiza los datos editables de una orden existente. */
  update(orderId: string, input: UpdateOrderInput): Promise<Order>;

  /** Elimina una orden existente. */
  delete(orderId: string): Promise<void>;
}

// === ARCHIVO: app/src/app.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import express, {
  type Express,
  type NextFunction,
  type Request,
  type RequestHandler,
  type Response,
} from 'express';
import { createOrderQueryRouter } from './adapters/inbound/http/orders/createOrderQueryRouter';
import { createOrdersRouter } from './adapters/inbound/http/orders/createOrdersRouter';
import { OrderQueryService } from './application/orders/OrderQueryService';
import type { OrderQueryServicePort } from './application/orders/OrderQueryServicePort';
import { OrderService } from './application/orders/OrderService';
import type { OrderServicePort } from './application/orders/OrderServicePort';
import { loadEnvironment, type EnvironmentConfig } from './config/environment';
import { createDynamoClients, type DynamoClients } from './infrastructure/dynamodb/dynamoClients';
import { DynamoOrderPageRepository } from './infrastructure/dynamodb/DynamoOrderPageRepository';
import { DynamoOrderRepository } from './infrastructure/dynamodb/DynamoOrderRepository';
import type { OrdersTableConfig } from './infrastructure/dynamodb/OrdersTableConfig';

/**
 * Composición de la aplicación HTTP. Las dependencias se construyen en la raíz
 * y se inyectan por constructor; dominio y aplicación no conocen Express ni AWS.
 */
export interface OrderApplicationDependencies {
  readonly orderService: OrderServicePort;
  readonly orderQueryService: OrderQueryServicePort;
}

export interface OrderApplicationRuntime extends OrderApplicationDependencies {
  readonly environment: EnvironmentConfig;
  readonly tableConfig: OrdersTableConfig;
  readonly clients: DynamoClients;
  readonly orderRepository: DynamoOrderRepository;
  readonly orderPageRepository: DynamoOrderPageRepository;
}

export function createApplicationDependencies(
  environment: EnvironmentConfig = loadEnvironment()
): OrderApplicationRuntime {
  throw new Error('TODO(reto): createApplicationDependencies');
}

let defaultDependencies: OrderApplicationRuntime | undefined;

export function getDefaultApplicationDependencies(): OrderApplicationRuntime {
  if (defaultDependencies === undefined) {
    defaultDependencies = createApplicationDependencies();
  }
  return defaultDependencies;
}

function createLazyOrdersRouter(orderService: OrderServicePort): RequestHandler {
  throw new Error('TODO(reto): createLazyOrdersRouter');
}

function isMalformedJsonError(error: unknown): boolean {
  if (typeof error !== 'object' || error === null) {
    return false;
  }
  const candidate = error as { type?: unknown; status?: unknown };
  return (
    candidate.type === 'entity.parse.failed' ||
    (error instanceof SyntaxError && candidate.status === 400)
  );
}

function notFoundHandler(request: Request, response: Response): void {
  response.status(404).json({
    code: 'NOT_FOUND',
    message: `No existe la ruta ${request.method} ${request.originalUrl}.`,
  });
}

function applicationErrorHandler(
  error: unknown,
  _request: Request,
  response: Response,
  next: NextFunction
): void {
  if (response.headersSent) {
    next(error);
    return;
  }

  if (isMalformedJsonError(error)) {
    response.status(400).json({
      code: 'INVALID_JSON',
      message: 'El cuerpo de la solicitud no contiene JSON válido.',
    });
    return;
  }

  console.error('[orders-api] Error no controlado en la capa HTTP.', error);
  response.status(500).json({
    code: 'INTERNAL_ERROR',
    message: 'Ocurrió un error interno al procesar la solicitud.',
  });
}

export function createApp(dependencies: OrderApplicationDependencies): Express {
  if (
    dependencies === undefined ||
    dependencies === null ||
    dependencies.orderService === undefined ||
    dependencies.orderQueryService === undefined
  ) {
    throw new TypeError('createApp requiere orderService y orderQueryService.');
  }

  const application = express();
  application.disable('x-powered-by');
  application.use(express.json({ limit: '1mb' }));

  application.get('/health', (_request: Request, response: Response): void => {
    response.status(200).json({ status: 'ok' });
  });

  application.use('/orders', createOrderQueryRouter(dependencies.orderQueryService));
  application.use('/orders', createLazyOrdersRouter(dependencies.orderService));

  application.use(notFoundHandler);
  application.use(applicationErrorHandler);

  return application;
}

export const buildApp = createApp;
export const createApplication = createApp;
export const app: Express = createApp(getDefaultApplicationDependencies());

export default app;

// === ARCHIVO: app/src/server.ts ===
import type { Express } from 'express';
import type { Server as HttpServer } from 'http';
import {
  createApp,
  createApplicationDependencies,
  getDefaultApplicationDependencies,
  type OrderApplicationRuntime,
} from './app';
import { loadEnvironment, type EnvironmentConfig } from './config/environment';
import { createOrdersTable } from './infrastructure/dynamodb/createOrdersTable';

export interface StartServerOptions {
  readonly environment?: EnvironmentConfig;
  readonly port?: number;
  readonly dependencies?: OrderApplicationRuntime;
}

export interface RunningApplication {
  readonly app: Express;
  readonly server: HttpServer;
  readonly environment: EnvironmentConfig;
  readonly dependencies: OrderApplicationRuntime;
  close(): Promise<void>;
}

function resolveApplicationRuntime(options: StartServerOptions): OrderApplicationRuntime {
  if (options.dependencies !== undefined) {
    return options.dependencies;
  }
  if (options.environment !== undefined) {
    return createApplicationDependencies(options.environment);
  }
  return getDefaultApplicationDependencies();
}

function listen(application: Express, port: number): Promise<HttpServer> {
  return new Promise<HttpServer>((resolve, reject) => {
    const httpServer = application.listen(port);

    const handleListening = (): void => {
      httpServer.removeListener('error', handleStartupError);
      httpServer.on('error', (error: Error) => {
        console.error('[orders-api] Error en el servidor HTTP.', error);
      });
      resolve(httpServer);
    };

    const handleStartupError = (error: Error): void => {
      httpServer.removeListener('listening', handleListening);
      reject(error);
    };

    httpServer.once('listening', handleListening);
    httpServer.once('error', handleStartupError);
  });
}

function scheduleOrdersTableProvisioning(dependencies: OrderApplicationRuntime): void {
  const { autoCreateOrdersTable, tableName } = dependencies.tableConfig;
  if (!autoCreateOrdersTable) {
    return;
  }

  const immediate = setImmediate(() => {
    void Promise.resolve()
      .then(() => createOrdersTable(dependencies.clients.client, dependencies.tableConfig))
      .then(() => {
        console.log(`[orders-api] La tabla de órdenes "${tableName}" está disponible.`);
      })
      .catch((error: unknown) => {
        console.error(
          `[orders-api] No fue posible aprovisionar la tabla "${tableName}". La API HTTP continúa activa.`,
          error
        );
      });
  });
  immediate.unref();
}

export async function startServer(options: StartServerOptions = {}): Promise<RunningApplication> {
  const dependencies = resolveApplicationRuntime(options);
  const environment = options.environment ?? dependencies.environment ?? loadEnvironment();
  const port = options.port ?? environment.port;

  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    throw new RangeError(`El puerto HTTP configurado no es válido: ${port}.`);
  }

  const application = createApp(dependencies);
  const httpServer = await listen(application, port);
  const address = httpServer.address();
  const listeningPort =
    address !== null && typeof address === 'object' ? address.port : port;

  console.log(
    `[orders-api] Servidor HTTP escuchando en el puerto ${listeningPort} (${environment.nodeEnv}).`
  );

  scheduleOrdersTableProvisioning(dependencies);

  let closePromise: Promise<void> | undefined;
  const close = (): Promise<void> => {
    if (closePromise === undefined) {
      closePromise = new Promise<void>((resolve, reject) => {
        httpServer.close((error) => {
          dependencies.clients.client.destroy();
          if (error !== undefined) {
            reject(error);
            return;
          }
          resolve();
        });
      });
    }
    return closePromise;
  };

  return {
    app: application,
    server: httpServer,
    environment,
    dependencies,
    close,
  };
}

export const bootstrap = startServer;
export const start = startServer;

// === ARCHIVO: app/src/main.ts ===
import { startServer, type RunningApplication } from './server';

let runningApplication: RunningApplication | undefined;
let shutdownInProgress = false;

function formatError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

async function main(): Promise<void> {
  runningApplication = await startServer();

  const handleSignal = (signal: NodeJS.Signals): void => {
    if (shutdownInProgress) {
      return;
    }
    shutdownInProgress = true;

    const application = runningApplication;
    if (application === undefined) {
      process.exitCode = 0;
      return;
    }

    console.log(`[orders-api] Señal ${signal} recibida. Cerrando el servidor HTTP.`);
    void application
      .close()
      .then(() => {
        process.exitCode = 0;
      })
      .catch((error: unknown) => {
        console.error(`[orders-api] Error al cerrar la aplicación: ${formatError(error)}`);
        process.exitCode = 1;
      });
  };

  process.once('SIGINT', () => handleSignal('SIGINT'));
  process.once('SIGTERM', () => handleSignal('SIGTERM'));
}

if (require.main === module) {
  void main().catch((error: unknown) => {
    console.error(`[orders-api] No fue posible iniciar la aplicación: ${formatError(error)}`);
    process.exitCode = 1;
  });
}

export { main };

// === ARCHIVO: infra/versions.tf ===
terraform {
  required_version = ">= 1.9.0, < 2.0.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "= 5.100.0"
    }
  }
}

// === ARCHIVO: infra/providers.tf ===
provider "aws" {
  region = "us-east-1"
}

// === ARCHIVO: infra/modules/orders-table/orders_table.tf ===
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

// === ARCHIVO: infra/modules/orders-table/variables.tf ===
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

// === ARCHIVO: infra/modules/orders-table/outputs.tf ===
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

// === ARCHIVO: infra/variables.tf ===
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

// === ARCHIVO: infra/iam-policy.example.json ===
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "OrdersTableItemAccess",
      "Effect": "Allow",
      "Action": [
        "dynamodb:GetItem",
        "dynamodb:PutItem",
        "dynamodb:UpdateItem",
        "dynamodb:DeleteItem",
        "dynamodb:Query",
        "dynamodb:Scan"
      ],
      "Resource": [
        "arn:aws:dynamodb:us-east-1:123456789012:table/orders-dev",
        "arn:aws:dynamodb:us-east-1:123456789012:table/orders-dev/index/*"
      ]
    }
  ]
}

// === ARCHIVO: infra/README.md ===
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

// === ARCHIVO: infra/environments/dev/terraform.tfvars ===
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

// === ARCHIVO: infra/main.tf ===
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

// === ARCHIVO: infra/outputs.tf ===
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

// === ARCHIVO: docker-compose.yml ===
# Infraestructura local del reto. SOLO desarrollo: credenciales de ejemplo (local-dev-only), puertos en loopback.
# Levantar: docker compose up -d --wait
name: infra-local
services:
  dynamodb-local:
    image: "amazon/dynamodb-local:2.5.2"
    command: ["-jar","DynamoDBLocal.jar","-sharedDb","-inMemory"]
    ports:
      - "127.0.0.1:8000:8000"
    healthcheck:
      test: ["CMD-SHELL","bash -c ':> /dev/tcp/127.0.0.1/8000' || exit 1"]
      interval: 10s
      timeout: 5s
      retries: 10
      start_period: 5s


// === ARCHIVO: infra-local/README.md ===
# Infraestructura local

Servicios de soporte para el reto, definidos en `docker-compose.yml` (raiz del repo).

```bash
docker compose up -d --wait
```

| Servicio | Imagen | Puertos (host) |
|---|---|---|
| DynamoDB Local | `amazon/dynamodb-local:2.5.2` | 8000 |

Credenciales: solo de desarrollo local (`local-dev-only`, `local`). No son secretos ni deben reutilizarse.
Los scripts de `infra-local/` (tablas, topics) se ejecutan con el compose en estado healthy.

Tablas de DynamoDB: `string` (pk `id`).


// === ARCHIVO: infra-local/dynamodb/create-tables.sh ===
#!/usr/bin/env bash
# Crea las tablas en DynamoDB Local (idempotente). Credenciales dummy: DynamoDB Local no valida firmas.
set -euo pipefail

export AWS_ACCESS_KEY_ID=local
export AWS_SECRET_ACCESS_KEY=local
export AWS_REGION=us-east-1
ENDPOINT="${DYNAMODB_ENDPOINT:-http://localhost:8000}"

create_table() {
  local name="$1" pk="$2" sk="${3:-}"
  if aws dynamodb describe-table --table-name "$name" --endpoint-url "$ENDPOINT" >/dev/null 2>&1; then
    echo "Tabla $name ya existe"
    return
  fi
  local attrs="AttributeName=$pk,AttributeType=S"
  local keys="AttributeName=$pk,KeyType=HASH"
  if [ -n "$sk" ]; then
    attrs="$attrs AttributeName=$sk,AttributeType=S"
    keys="$keys AttributeName=$sk,KeyType=RANGE"
  fi
  # shellcheck disable=SC2086
  aws dynamodb create-table --table-name "$name" --attribute-definitions $attrs --key-schema $keys \
    --billing-mode PAY_PER_REQUEST --endpoint-url "$ENDPOINT" >/dev/null
  echo "Tabla $name creada"
}

create_table "string" "id"

```
