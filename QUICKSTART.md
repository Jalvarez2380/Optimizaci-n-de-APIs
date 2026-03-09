# 🚀 Guía de Inicio Rápido

## 1. Instalación (5 minutos)

```bash
# 1. Instalar dependencias
npm install

# 2. Configurar MongoDB
# Opción A: Local
sudo systemctl start mongodb

# Opción B: MongoDB Atlas (recomendado)
# Crear cuenta gratis en https://www.mongodb.com/cloud/atlas
# Copiar connection string al .env

# 3. Configurar Redis (opcional)
sudo systemctl start redis

# 4. Configurar variables de entorno
cp .env.example .env
# Editar .env si es necesario
```

---

## 2. Iniciar Servidor (1 minuto)

```bash
npm start
```

Deberías ver:
```
✅ MongoDB conectado
✅ Redis conectado y listo
🚀 Inicializando workers...
✅ Servidor corriendo en http://localhost:3000
```

---

## 3. Verificar que Funciona (2 minutos)

### Test Básico
```bash
# Debe responder con información de la API
curl http://localhost:3000/

# Debe devolver lista de productos
curl http://localhost:3000/api/products
```

---

## 4. Ejecutar Tests (10 minutos)

En **otra terminal** (mantén el servidor corriendo):

```bash
# Test de Caché (Actividad B)
npm run test:cache

# Test de DataLoader (Actividad C)
npm run test:dataloader

# Test de Job Queue (Actividad D)
npm run test:queue

# Test de Lazy-loading (Actividad E)
npm run test:lazy
```

---

## 5. Capturar Evidencias

Mientras corren los tests, captura:

### Para cada test:
1. **Screenshots** de la terminal con los resultados
2. **Logs** del servidor (en la otra terminal)
3. **Comparaciones** de rendimiento

### Ejemplo de lo que debes ver:

#### Test de Caché:
```
🎯 Cache HIT: products:all
✅ Request 1/100: 15ms [HIT]
✅ Request 2/100: 2ms [HIT]
...
🚀 MEJORA CON CACHÉ: 87.5% más rápido
```

#### Test de DataLoader:
```
📦 DataLoader: Cargando 20 usuarios en batch
🔵 CON DataLoader:     45ms
🔴 SIN DataLoader:     312ms
🚀 RESULTADO: 85.6% más rápido
```

---

## 6. Problemas Comunes

### MongoDB no conecta
```bash
# Verificar que MongoDB está corriendo
sudo systemctl status mongodb

# O usar MongoDB Atlas
# En .env: MONGODB_URI=mongodb+srv://...
```

### Redis no conecta
```bash
# Verificar Redis
sudo systemctl status redis

# O deshabilitar caché
# En .env: CACHE_ENABLED=false
```

### Puerto 3000 ocupado
```bash
# Cambiar puerto en .env
PORT=3001
```

---

## 7. Endpoints para Probar Manualmente

```bash
# A. API Base
curl http://localhost:3000/api/products
curl http://localhost:3000/api/products/category/Electronics

# B. Caché (segunda vez es MUY rápida)
curl -i http://localhost:3000/api/products
# Busca el header: X-Cache: HIT

# C. DataLoader
curl http://localhost:3000/api/orders?limit=10

# D. Job Queue
curl -X POST http://localhost:3000/api/jobs/reports \
  -H "Content-Type: application/json" \
  -d '{"userId":"123","reportType":"sales"}'

# E. Lazy-loading
curl http://localhost:3000/api/orders/lazy
curl http://localhost:3000/api/orders/lazy?includeItems=true
```

---

## 8. Checklist de Evidencias

Para aprobar el taller, necesitas:

- [ ] ✅ Test de caché ejecutado (screenshots)
- [ ] ✅ Comparación Cache MISS vs HIT
- [ ] ✅ Test de DataLoader (logs de batching)
- [ ] ✅ Comparación N+1 vs DataLoader
- [ ] ✅ Job encolado y procesado (progreso 0-100%)
- [ ] ✅ Estado de las colas
- [ ] ✅ Comparación lazy-loading (payload size)
- [ ] ✅ Código en GitHub con README
- [ ] ✅ Informe técnico completado

---

## 9. Pasos para el Informe

1. **Completar** docs/INFORME_TECNICO.md
2. **Insertar** screenshots en las secciones correspondientes
3. **Llenar** las tablas de comparación con tus métricas
4. **Explicar** las decisiones técnicas
5. **Documentar** problemas encontrados y soluciones

---

## 10. Comandos Útiles

```bash
# Ver logs en tiempo real
npm start | tee logs/server.log

# Limpiar base de datos
# (elimina y recrea datos de prueba)
npm start

# Ver estado de Redis
redis-cli ping
redis-cli info

# Ver base de datos MongoDB
mongo
> use api_optimization
> db.products.find()
> db.orders.find()
```

---

## 11. Recursos Adicionales

- **Documentación completa:** README.md
- **Informe técnico:** docs/INFORME_TECNICO.md
- **Código fuente:** src/
- **Tests:** tests/

---

## ¿Listo?

```bash
npm install
npm start
npm run test:cache
```

**¡Éxito! 🎉**
