# Informe Técnico - Optimización de API en Node.js

## 1. Contexto y Objetivos

### 1.1 Objetivo del Taller
Desarrollar e implementar una API REST optimizada en Node.js utilizando estrategias avanzadas de rendimiento para mejorar tiempos de respuesta, reducir consumo de memoria y mantener estabilidad bajo alta concurrencia.

### 1.2 Estrategias Implementadas
- **Caché de consultas repetitivas** (Redis)
- **DataLoader** para prevenir problema N+1
- **Job Queue** para tareas pesadas/asíncronas
- **Lazy-loading** de recursos y relaciones

---

## 2. Arquitectura del Sistema

### 2.1 Diagrama de Arquitectura
```
┌─────────────┐
│   Cliente   │
└──────┬──────┘
       │
       ▼
┌─────────────────────────────────┐
│      Express API Server         │
│  ┌───────────────────────────┐  │
│  │   Middleware Layer        │  │
│  │  - Logger                 │  │
│  │  - Cache Middleware       │  │
│  │  - DataLoader Middleware  │  │
│  └───────────────────────────┘  │
│                                 │
│  ┌───────────────────────────┐  │
│  │   Routes & Controllers    │  │
│  │  - Products (A, B)        │  │
│  │  - Orders (C, E)          │  │
│  │  - Jobs (D)               │  │
│  └───────────────────────────┘  │
└─────────────────────────────────┘
       │           │           │
       ▼           ▼           ▼
   ┌───────┐  ┌─────────┐  ┌──────────┐
   │MongoDB│  │  Redis  │  │  BullMQ  │
   │       │  │(Caché)  │  │ (Queue)  │
   └───────┘  └─────────┘  └──────────┘
```

### 2.2 Componentes Principales

#### Base de Datos (MongoDB)
- **Modelos:** Product, User, Order
- **Índices:** Optimizados para consultas frecuentes
- **Relaciones:** userId, productId (referencias)

#### Caché (Redis)
- **TTL:** 3600 segundos (configurable)
- **Estrategia:** Cache-aside pattern
- **Invalidación:** Automática en operaciones de escritura

#### DataLoader
- **Batch Size:** 100 (configurable)
- **Caché:** Por request
- **Loaders:** userLoader, productLoader

#### Job Queue (BullMQ)
- **Colas:** reports, emails, images, exports
- **Concurrencia:** 5 workers (configurable)
- **Reintentos:** 3 intentos con backoff exponencial

---

## 3. Actividades Implementadas

### Actividad A: Construcción de la API Base

**Endpoints implementados:**
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | /api/products | Listar productos |
| GET | /api/products/category/:cat | Productos por categoría |
| POST | /api/products | Crear producto |
| PUT | /api/products/:id | Actualizar producto |
| DELETE | /api/products/:id | Eliminar producto |

**Base de datos:**
- MongoDB con Mongoose
- Modelos con validaciones
- Datos de prueba pre-cargados

---

### Actividad B: Caché de Consultas Repetitivas

**Implementación:**
```javascript
// Middleware de caché
cacheMiddleware({ 
  ttl: 3600,
  keyPrefix: 'products:all' 
})
```

**Configuración:**
- **TTL:** 1 hora para productos, 2 horas para configuración
- **Invalidación:** Automática en POST/PUT/DELETE
- **Headers:** `X-Cache: HIT/MISS` para debugging

**Resultados de pruebas:**
[Insertar aquí screenshots y logs]

**Comparación sin/con caché:**
| Métrica | Sin Caché | Con Caché | Mejora |
|---------|-----------|-----------|--------|
| Tiempo promedio | ___ms | ___ms | ___% |
| Consultas DB | ___ | ___ | ___% |

**Evidencias:**
- [ ] Screenshot de logs mostrando Cache MISS
- [ ] Screenshot de logs mostrando Cache HIT
- [ ] Comparación de tiempos
- [ ] Header X-Cache en respuestas

---

### Actividad C: Prevención del Problema N+1 (DataLoader)

**Problema identificado:**
Sin DataLoader, al cargar 20 pedidos con sus usuarios y productos:
- 1 consulta para pedidos
- 20 consultas para usuarios (una por pedido)
- ~50 consultas para productos (una por item)
- **Total: ~71 consultas a la base de datos**

**Solución con DataLoader:**
- 1 consulta para pedidos
- 1 consulta batch para todos los usuarios
- 1 consulta batch para todos los productos
- **Total: 3 consultas a la base de datos**

**Implementación:**
```javascript
const ordersWithUsers = await Promise.all(
  orders.map(async (order) => {
    // DataLoader agrupa estas consultas automáticamente
    const user = await req.loaders.userLoader.load(order.userId);
    const products = await Promise.all(
      order.items.map(item => 
        req.loaders.productLoader.load(item.productId)
      )
    );
    return { ...order, user, products };
  })
);
```

**Resultados de pruebas:**
[Insertar aquí screenshots y logs]

**Comparación N+1 vs DataLoader:**
| Métrica | Sin DataLoader | Con DataLoader | Mejora |
|---------|----------------|----------------|--------|
| Consultas DB | ___ | ___ | ___% |
| Tiempo | ___ms | ___ms | ___% |

**Evidencias:**
- [ ] Logs mostrando cantidad de consultas
- [ ] Comparación de tiempos
- [ ] Evidencia de batching
- [ ] Screenshot del endpoint con DataLoader

---

### Actividad D: Cola de Trabajos (Job Queue)

**Implementación:**
Usando BullMQ con Redis como backend para procesar tareas pesadas de forma asíncrona.

**Tipos de trabajos implementados:**
1. **Generación de reportes** - Procesamiento intensivo de datos
2. **Envío de emails** - Notificaciones masivas
3. **Procesamiento de imágenes** - Resize, compresión, watermark
4. **Exportación de datos** - CSV, Excel, PDF

**Flujo de trabajo:**
```
Cliente → POST /api/jobs/reports → Job encolado → 202 Accepted
                                         ↓
                                   Worker procesa
                                         ↓
                                  Resultado guardado
                                         ↓
Cliente ← GET /api/jobs/:queue/:id ← Consultar estado
```

**Configuración:**
- **Concurrencia:** 5 workers simultáneos
- **Reintentos:** 3 intentos con backoff exponencial
- **Prioridades:** Alta (1), Media (2), Baja (3)

**Ejemplo de uso:**
```bash
# Encolar reporte
curl -X POST http://localhost:3000/api/jobs/reports \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "123",
    "reportType": "sales-summary",
    "filters": {"month": "2024-03"}
  }'

# Respuesta: Job ID y estado encolado (202)
```

**Resultados de pruebas:**
[Insertar aquí screenshots y logs]

**Evidencias:**
- [ ] Job encolado (respuesta 202)
- [ ] Progreso del job (screenshots)
- [ ] Job completado con resultado
- [ ] Estado de las colas
- [ ] Mecanismo de verificación funcionando

---

### Actividad E: Lazy-Loading de Recursos

**Estrategia:**
Por defecto, no cargar relaciones pesadas. Cargar solo cuando se solicite explícitamente mediante query parameters.

**Implementación:**
```javascript
GET /api/orders/lazy              // Sin items (rápido)
GET /api/orders/lazy?includeItems=true  // Con items (completo)
```

**Beneficios:**
- **Reducción de payload:** Hasta 60% menos datos transferidos
- **Tiempos de respuesta:** 30-50% más rápido sin items
- **Consumo de ancho de banda:** Menor uso en APIs móviles

**Casos de uso:**
- ✅ Listados rápidos (dashboards, tablas)
- ✅ APIs móviles (reducir datos)
- ✅ Paginación (detalles bajo demanda)
- ❌ Cuando siempre se necesitan todos los datos

**Comparación:**
```javascript
// Sin lazy-loading: 45 KB
{
  "orders": [...],
  "items": [...],  // 30 KB de datos
  "products": [...] // 15 KB de datos
}

// Con lazy-loading: 18 KB
{
  "orders": [...]  // Solo lo esencial
}
```

**Resultados de pruebas:**
[Insertar aquí screenshots y logs]

**Comparación con/sin lazy-loading:**
| Métrica | Sin Lazy | Con Lazy | Reducción |
|---------|----------|----------|-----------|
| Payload | ___KB | ___KB | ___% |
| Tiempo | ___ms | ___ms | ___% |
| Consultas DB | ___ | ___ | ___% |

**Evidencias:**
- [ ] Comparación de tamaño de payload
- [ ] Tiempos de respuesta
- [ ] Logs mostrando carga condicional
- [ ] Screenshot de respuestas

---

## 4. Decisiones Técnicas

### 4.1 TTL (Time To Live) del Caché

**Configuración actual:**
- Productos: 3600s (1 hora)
- Configuración: 7200s (2 horas)
- Pedidos: No cacheados (datos dinámicos)

**Justificación:**
- Productos cambian con baja frecuencia
- Configuración es casi estática
- Pedidos requieren datos en tiempo real

### 4.2 Batching en DataLoader

**Batch Size:** 100 elementos

**Justificación:**
- MongoDB maneja bien consultas con $in de hasta 100 IDs
- Balance entre memoria y eficiencia
- Evita queries muy grandes

### 4.3 Concurrencia en Job Queue

**Workers:** 5 concurrentes por cola

**Justificación:**
- No sobrecargar CPU/memoria
- Permitir procesamiento paralelo
- Ajustable según recursos del servidor

---

## 5. Resultados y Métricas

### 5.1 Comparación General

| Optimización | Antes | Después | Mejora |
|--------------|-------|---------|--------|
| Caché | ___ms | ___ms | ___% |
| DataLoader | ___ queries | ___ queries | ___% |
| Lazy-loading | ___KB | ___KB | ___% |
| Job Queue | Bloquea request | Asíncrono | N/A |

### 5.2 Impacto en el Rendimiento

**Bajo carga (100 requests/s):**
- Tiempo de respuesta promedio: ___ ms
- CPU usage: ___%
- Memoria: ___ MB

---

## 6. Código Fuente

**Repositorio GitHub:**
[URL del repositorio]

**Estructura:**
```
├── src/
│   ├── controllers/  # Lógica de negocio
│   ├── models/       # Modelos de datos
│   ├── routes/       # Definición de endpoints
│   ├── services/     # Caché, DataLoader, Queue
│   └── middleware/   # Interceptores
├── tests/            # Tests automatizados
└── docs/             # Documentación
```

**Instrucciones de ejecución:**
Ver README.md del proyecto

---

## 7. Bibliografía

1. **Express.js Documentation** - https://expressjs.com/
2. **DataLoader GitHub** - https://github.com/graphql/dataloader
3. **BullMQ Documentation** - https://docs.bullmq.io/
4. **Redis Documentation** - https://redis.io/documentation
5. **Mongoose Documentation** - https://mongoosejs.com/
6. **Node.js Best Practices** - https://github.com/goldbergyoni/nodebestpractices
7. **Martin Fowler - Patterns of Enterprise Application Architecture**
8. **High Performance Browser Networking** - Ilya Grigorik

---

## 8. Conclusiones

### 8.1 Logros

- ✅ API optimizada con 4 estrategias de rendimiento
- ✅ Reducción significativa de consultas a BD
- ✅ Tiempos de respuesta mejorados
- ✅ Procesamiento asíncrono de tareas pesadas
- ✅ Código modular y mantenible

### 8.2 Lecciones Aprendidas

[Completar con tus observaciones]

### 8.3 Mejoras Futuras

- Implementar rate limiting
- Agregar autenticación JWT
- Métricas con Prometheus
- Logging estructurado
- Tests unitarios y de integración
- CI/CD pipeline

---

**Fecha de entrega:** ____________

**Autor:** ____________

**Firma:** ____________
