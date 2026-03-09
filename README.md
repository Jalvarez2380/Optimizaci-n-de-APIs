# 🚀 Workshop de Optimización de API en Node.js

Este proyecto implementa las **cuatro técnicas principales de optimización** para APIs de alto rendimiento:

1. **Caché de consultas repetitivas** (Redis)
2. **DataLoader** (Prevención del problema N+1)
3. **Job Queue** (Tareas asíncronas)
4. **Lazy-loading** (Carga condicional de recursos)

---

## 📋 Tabla de Contenidos

- [Requisitos](#requisitos)
- [Instalación](#instalación)
- [Configuración](#configuración)
- [Estructura del Proyecto](#estructura-del-proyecto)
- [Actividades del Taller](#actividades-del-taller)
- [Ejecutar Pruebas](#ejecutar-pruebas)
- [Endpoints de la API](#endpoints-de-la-api)
- [Evidencias Requeridas](#evidencias-requeridas)
- [Tecnologías Utilizadas](#tecnologías-utilizadas)

---

## 🔧 Requisitos

- **Node.js** >= 16.x
- **MongoDB** (local o Atlas)
- **Redis** (opcional pero recomendado)

### Instalación de dependencias del sistema

#### MongoDB
```bash
# Ubuntu/Debian
sudo apt-get install mongodb

# macOS
brew install mongodb-community

# O usar MongoDB Atlas (gratis): https://www.mongodb.com/cloud/atlas
```

#### Redis (opcional)
```bash
# Ubuntu/Debian
sudo apt-get install redis-server

# macOS
brew install redis

# Iniciar Redis
redis-server
```

---

## 📦 Instalación

```bash
# 1. Clonar o extraer el proyecto
cd api-optimization-workshop

# 2. Instalar dependencias de Node.js
npm install

# 3. Configurar variables de entorno
cp .env.example .env
# Editar .env con tus configuraciones

# 4. Iniciar el servidor
npm start
```

---

## ⚙️ Configuración

Edita el archivo `.env` con tus configuraciones:

```env
# Servidor
PORT=3000
NODE_ENV=development

# MongoDB
MONGODB_URI=mongodb://localhost:27017/api_optimization

# Redis (opcional)
REDIS_HOST=localhost
REDIS_PORT=6379
CACHE_TTL=3600
CACHE_ENABLED=true

# DataLoader
DATALOADER_BATCH_SIZE=100
DATALOADER_CACHE_ENABLED=true

# Job Queue
QUEUE_CONCURRENCY=5
```

### Sin Redis
Si no tienes Redis instalado, el proyecto funcionará sin caché. Para deshabilitarlo:
```env
CACHE_ENABLED=false
```

---

## 📁 Estructura del Proyecto

```
api-optimization-workshop/
├── src/
│   ├── config/
│   │   ├── database.js          # Configuración de MongoDB
│   │   └── redis.js             # Configuración de Redis
│   ├── models/
│   │   ├── Product.js           # Modelo de productos
│   │   ├── User.js              # Modelo de usuarios
│   │   └── Order.js             # Modelo de pedidos
│   ├── controllers/
│   │   ├── productController.js # A & B: Endpoints con caché
│   │   ├── orderController.js   # C & E: DataLoader y Lazy-loading
│   │   └── jobController.js     # D: Job Queue
│   ├── services/
│   │   ├── cacheService.js      # Servicio de caché (Redis)
│   │   ├── dataLoaderService.js # DataLoader factory
│   │   ├── jobQueueService.js   # Job Queue (BullMQ)
│   │   └── workers.js           # Workers para procesar jobs
│   ├── middleware/
│   │   ├── cacheMiddleware.js   # Middleware de caché
│   │   ├── dataLoaderMiddleware.js
│   │   └── logger.js            # Logger de requests
│   ├── routes/
│   │   ├── productRoutes.js     # Rutas de productos
│   │   ├── orderRoutes.js       # Rutas de pedidos
│   │   └── jobRoutes.js         # Rutas de jobs
│   └── server.js                # Servidor principal
├── tests/
│   ├── test-cache.js            # Test de caché
│   ├── test-dataloader.js       # Test de DataLoader
│   ├── test-queue.js            # Test de Job Queue
│   └── test-lazy.js             # Test de Lazy-loading
├── docs/
│   └── INFORME_TECNICO.md       # Plantilla para el informe
├── package.json
├── .env
└── README.md
```

---

## 🎯 Actividades del Taller

### A. Construcción de la API Base

**Objetivo:** Crear una API REST con Express conectada a MongoDB.

**Endpoints implementados:**
- `GET /api/products` - Listar productos
- `GET /api/products/category/:category` - Productos por categoría
- `POST /api/products` - Crear producto
- `PUT /api/products/:id` - Actualizar producto
- `DELETE /api/products/:id` - Eliminar producto

**Verificar:**
```bash
curl http://localhost:3000/api/products
```

---

### B. Caché de Consultas Repetitivas

**Objetivo:** Implementar caché con Redis para consultas frecuentes.

**Implementación:**
- Caché en endpoints GET
- TTL configurable
- Invalidación automática en escrituras
- Headers `X-Cache: HIT/MISS`

**Probar:**
```bash
# Ejecutar test automático
npm run test:cache

# O hacer requests manuales
curl -i http://localhost:3000/api/products
# Primera vez: X-Cache: MISS
# Segunda vez: X-Cache: HIT (¡mucho más rápido!)
```

**Capturar:**
- Screenshots de logs mostrando MISS vs HIT
- Comparación de tiempos de respuesta
- Gráfico de mejora de rendimiento

---

### C. Prevención del Problema N+1 (DataLoader)

**Objetivo:** Usar DataLoader para cargar relaciones en batch.

**Problema N+1:**
- Sin DataLoader: Si hay 100 pedidos, hace **101 consultas** (1 + 100)
- Con DataLoader: Agrupa en **1-2 consultas** total

**Endpoints:**
- `GET /api/orders` - CON DataLoader ✅
- `GET /api/orders/no-dataloader` - SIN DataLoader ❌ (para comparar)

**Probar:**
```bash
# Ejecutar test automático
npm run test:dataloader

# O comparar manualmente
curl http://localhost:3000/api/orders?limit=20
curl http://localhost:3000/api/orders/no-dataloader?limit=20
```

**Capturar:**
- Logs mostrando cantidad de consultas
- Comparación de tiempos
- Evidencia de batching en DataLoader

---

### D. Cola de Trabajos (Job Queue)

**Objetivo:** Procesar tareas pesadas de forma asíncrona.

**Tipos de jobs:**
- Generación de reportes
- Envío de emails
- Procesamiento de imágenes
- Exportación masiva de datos

**Endpoints:**
```bash
# Encolar trabajos
POST /api/jobs/reports
POST /api/jobs/emails
POST /api/jobs/images
POST /api/jobs/exports

# Consultar estado
GET /api/jobs/:queueName/:jobId
GET /api/jobs/status/all
```

**Probar:**
```bash
# Ejecutar test automático
npm run test:queue

# O manualmente
curl -X POST http://localhost:3000/api/jobs/reports \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "123",
    "reportType": "sales-summary",
    "filters": {"month": "2024-03"}
  }'
```

**Capturar:**
- Job siendo encolado (respuesta 202 Accepted)
- Progreso del job (0%, 50%, 100%)
- Estado final con resultado
- Verificación de procesamiento asíncrono

---

### E. Lazy-Loading de Recursos

**Objetivo:** Cargar datos solo cuando se necesiten.

**Implementación:**
- Por defecto: No cargar relaciones (más rápido)
- Con parámetro `?includeItems=true`: Cargar bajo demanda

**Endpoint:**
```bash
GET /api/orders/lazy              # Sin items (rápido)
GET /api/orders/lazy?includeItems=true  # Con items (completo)
```

**Probar:**
```bash
# Ejecutar test automático
npm run test:lazy

# O comparar manualmente
curl http://localhost:3000/api/orders/lazy
curl http://localhost:3000/api/orders/lazy?includeItems=true
```

**Capturar:**
- Comparación de payload (tamaño en KB)
- Diferencia de tiempos de respuesta
- Logs mostrando qué se cargó y qué no

---

## 🧪 Ejecutar Pruebas

```bash
# Iniciar el servidor primero
npm start

# En otra terminal, ejecutar los tests:

# Test de caché
npm run test:cache

# Test de DataLoader
npm run test:dataloader

# Test de Job Queue
npm run test:queue

# Test de Lazy-loading
npm run test:lazy
```

Cada test genera un reporte detallado en consola con:
- ✅ Resultados
- 📊 Métricas de rendimiento
- 💡 Explicaciones

---

## 📡 Endpoints de la API

### Health Check
```
GET / - Estado de la API
```

### Productos (A & B)
```
GET    /api/products              - Listar productos (con caché)
GET    /api/products/category/:cat - Por categoría (con caché)
GET    /api/products/config       - Configuración (con caché)
POST   /api/products              - Crear (invalida caché)
PUT    /api/products/:id          - Actualizar (invalida caché)
DELETE /api/products/:id          - Eliminar (invalida caché)
```

### Pedidos (C & E)
```
GET    /api/orders                - Con DataLoader
GET    /api/orders/no-dataloader  - Sin DataLoader (comparación)
GET    /api/orders/lazy           - Con Lazy-loading
POST   /api/orders                - Crear pedido
```

### Jobs (D)
```
POST   /api/jobs/reports          - Encolar reporte
POST   /api/jobs/emails           - Encolar email
POST   /api/jobs/images           - Encolar procesamiento
POST   /api/jobs/exports          - Encolar exportación
GET    /api/jobs/:queue/:id       - Estado de un job
GET    /api/jobs/status/all       - Estado de todas las colas
```

---

## 📸 Evidencias Requeridas

Para cada actividad, capturar:

### 1. Caché (B)
- ✅ Logs mostrando `Cache MISS` vs `Cache HIT`
- ✅ Comparación de tiempos (primera vs segunda consulta)
- ✅ Screenshot de headers HTTP (`X-Cache`)

### 2. DataLoader (C)
- ✅ Logs mostrando cantidad de consultas a BD
- ✅ Comparación: N+1 vs DataLoader
- ✅ Evidencia de batching

### 3. Job Queue (D)
- ✅ Job encolado (respuesta 202)
- ✅ Progreso del job (0%, 25%, 50%, 100%)
- ✅ Resultado final del job
- ✅ Estado de las colas

### 4. Lazy-loading (E)
- ✅ Comparación de payload (con/sin items)
- ✅ Tiempos de respuesta
- ✅ Logs mostrando carga condicional

### 5. Código Fuente
- ✅ Proyecto subido a GitHub
- ✅ README con instrucciones
- ✅ Código comentado

### 6. Informe Técnico
- ✅ Arquitectura del sistema
- ✅ Decisiones de diseño (TTL, batching, etc.)
- ✅ Endpoints implementados
- ✅ Bibliografía

---

## 🛠️ Tecnologías Utilizadas

| Tecnología | Propósito |
|-----------|-----------|
| **Express** | Framework web |
| **Mongoose** | ODM para MongoDB |
| **Redis** | Caché en memoria |
| **DataLoader** | Batching y caché |
| **BullMQ** | Job Queue |
| **Axios** | Cliente HTTP para tests |

---

## 📚 Recursos Adicionales

- [Express Documentation](https://expressjs.com/)
- [Mongoose Documentation](https://mongoosejs.com/)
- [DataLoader](https://github.com/graphql/dataloader)
- [BullMQ](https://docs.bullmq.io/)
- [Redis](https://redis.io/documentation)

---

## ⚠️ Notas Importantes

### Sin Redis
Si no tienes Redis:
1. Los endpoints funcionarán sin caché
2. Los tests de caché mostrarán tiempos similares
3. Job Queue no funcionará (requiere Redis)

### Sin MongoDB
- Puedes usar MongoDB Atlas (gratis)
- Configura `MONGODB_URI` en `.env`

### Producción
Para producción, considera:
- Usar Redis Cluster
- Implementar rate limiting
- Agregar autenticación JWT
- Configurar CORS apropiadamente
- Logging estructurado (Winston)
- Monitoreo (PM2, New Relic)

---

## 🤝 Contribuciones

Este es un proyecto educativo. Siéntete libre de:
- Reportar bugs
- Sugerir mejoras
- Hacer fork y experimentar

---

## 📄 Licencia

ISC

---

## 👨‍💻 Autor

Workshop de Optimización de APIs - 2024

---

**¡Listo para empezar! 🚀**

```bash
npm install
npm start
npm run test:cache
```
