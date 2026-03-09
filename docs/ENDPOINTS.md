# 📡 Colección de Endpoints - API Optimization Workshop

Importa estos ejemplos en Postman, Thunder Client o Insomnia.

---

## 🏥 Health Check

### GET - Estado de la API
```
GET http://localhost:3000/
```

---

## 📦 ACTIVIDAD A & B: Productos (con Caché)

### GET - Listar Todos los Productos
```
GET http://localhost:3000/api/products
```
**Headers a observar:** `X-Cache: HIT` o `MISS`

---

### GET - Productos por Categoría
```
GET http://localhost:3000/api/products/category/Electronics
```

---

### GET - Configuración del Catálogo
```
GET http://localhost:3000/api/products/config
```

---

### POST - Crear Producto (Invalida Caché)
```
POST http://localhost:3000/api/products
Content-Type: application/json

{
  "name": "iPhone 15 Pro",
  "category": "Electronics",
  "price": 999.99,
  "stock": 50,
  "description": "Latest iPhone model"
}
```

---

### PUT - Actualizar Producto
```
PUT http://localhost:3000/api/products/{PRODUCT_ID}
Content-Type: application/json

{
  "price": 899.99,
  "stock": 45
}
```

---

### DELETE - Eliminar Producto
```
DELETE http://localhost:3000/api/products/{PRODUCT_ID}
```

---

## 🔄 ACTIVIDAD C: Pedidos con DataLoader

### GET - Pedidos con DataLoader (Optimizado)
```
GET http://localhost:3000/api/orders?limit=20&includeItems=true
```
**Observar:** Logs del servidor mostrando batching

---

### GET - Pedidos SIN DataLoader (Problema N+1)
```
GET http://localhost:3000/api/orders/no-dataloader?limit=20
```
**Comparar:** Cantidad de consultas vs endpoint anterior

---

### POST - Crear Pedido
```
POST http://localhost:3000/api/orders
Content-Type: application/json

{
  "userId": "507f1f77bcf86cd799439011",
  "items": [
    {
      "productId": "507f1f77bcf86cd799439012",
      "quantity": 2,
      "price": 29.99
    }
  ],
  "total": 59.98,
  "status": "pending"
}
```

---

## ⏱️ ACTIVIDAD D: Job Queue

### POST - Encolar Generación de Reporte
```
POST http://localhost:3000/api/jobs/reports
Content-Type: application/json

{
  "userId": "507f1f77bcf86cd799439011",
  "reportType": "sales-summary",
  "filters": {
    "month": "2024-03",
    "year": 2024
  }
}
```
**Respuesta esperada:** 202 Accepted con jobId

---

### POST - Encolar Envío de Email
```
POST http://localhost:3000/api/jobs/emails
Content-Type: application/json

{
  "to": "cliente@example.com",
  "subject": "Confirmación de pedido #12345",
  "body": "Su pedido ha sido procesado exitosamente.",
  "attachments": []
}
```

---

### POST - Encolar Procesamiento de Imagen
```
POST http://localhost:3000/api/jobs/images
Content-Type: application/json

{
  "imageUrl": "https://example.com/product/image.jpg",
  "operations": [
    "resize:800x600",
    "compress:80",
    "watermark",
    "grayscale"
  ]
}
```

---

### POST - Encolar Exportación de Datos
```
POST http://localhost:3000/api/jobs/exports
Content-Type: application/json

{
  "collection": "orders",
  "filters": {
    "status": "completed",
    "createdAt": { "$gte": "2024-01-01" }
  },
  "format": "csv"
}
```

---

### GET - Estado de un Job Específico
```
GET http://localhost:3000/api/jobs/reports/{JOB_ID}
```
Reemplaza `{JOB_ID}` con el ID recibido al encolar

---

### GET - Estado de Todas las Colas
```
GET http://localhost:3000/api/jobs/status/all
```

---

## 🔍 ACTIVIDAD E: Lazy-Loading

### GET - Pedidos SIN Items (Lazy)
```
GET http://localhost:3000/api/orders/lazy?limit=20
```
**Observar:** Payload más pequeño, más rápido

---

### GET - Pedidos CON Items (Cuando se Necesiten)
```
GET http://localhost:3000/api/orders/lazy?limit=20&includeItems=true
```
**Comparar:** Tamaño de respuesta vs anterior

---

## 📊 Scripts de Prueba Automatizados

### Bash - Prueba Rápida de Todos los Endpoints
```bash
#!/bin/bash

echo "🧪 Probando todos los endpoints..."

echo "\n1. Health Check"
curl -s http://localhost:3000/ | jq

echo "\n2. Productos (primera vez - MISS)"
curl -si http://localhost:3000/api/products | grep "X-Cache"

echo "\n3. Productos (segunda vez - HIT)"
curl -si http://localhost:3000/api/products | grep "X-Cache"

echo "\n4. Pedidos con DataLoader"
curl -s http://localhost:3000/api/orders?limit=5 | jq '.count'

echo "\n5. Encolar Job"
curl -X POST http://localhost:3000/api/jobs/reports \
  -H "Content-Type: application/json" \
  -d '{"userId":"123","reportType":"test"}' | jq

echo "\n6. Lazy-loading"
curl -s http://localhost:3000/api/orders/lazy?limit=5 | jq '.lazyLoading'

echo "\n✅ Pruebas completadas"
```

---

## 🐍 Python - Script de Carga

```python
import requests
import time

BASE_URL = "http://localhost:3000/api"

def test_cache_performance():
    """Test B: Caché de consultas repetitivas"""
    print("🧪 Probando caché...")
    
    times = []
    for i in range(100):
        start = time.time()
        r = requests.get(f"{BASE_URL}/products")
        elapsed = (time.time() - start) * 1000
        times.append(elapsed)
        cache_status = r.headers.get('X-Cache', 'N/A')
        print(f"Request {i+1}: {elapsed:.2f}ms [{cache_status}]")
    
    print(f"\nPromedio: {sum(times)/len(times):.2f}ms")
    print(f"Primera request: {times[0]:.2f}ms")
    print(f"Promedio con caché: {sum(times[1:])/len(times[1:]):.2f}ms")

def test_job_queue():
    """Test D: Job Queue"""
    print("\n🧪 Probando Job Queue...")
    
    job = requests.post(
        f"{BASE_URL}/jobs/reports",
        json={
            "userId": "123",
            "reportType": "sales-summary",
            "filters": {"month": "2024-03"}
        }
    ).json()
    
    print(f"Job encolado: {job['jobId']}")
    
    # Monitorear progreso
    for i in range(10):
        time.sleep(2)
        status = requests.get(
            f"{BASE_URL}/jobs/reports/{job['jobId']}"
        ).json()
        print(f"Estado: {status['data']['state']} - {status['data'].get('progress', 0)}%")
        if status['data']['state'] == 'completed':
            break

if __name__ == "__main__":
    test_cache_performance()
    test_job_queue()
```

---

## 📝 Notas para Testing

### Caché (Actividad B)
1. Primera request → Cache MISS (lenta)
2. Segunda request → Cache HIT (muy rápida)
3. POST/PUT/DELETE → Invalida caché
4. Siguiente GET → Cache MISS de nuevo

### DataLoader (Actividad C)
- Observa los logs del servidor
- Cuenta las consultas a MongoDB
- Con DataLoader: ~3 queries
- Sin DataLoader: ~71 queries (para 20 pedidos)

### Job Queue (Actividad D)
- POST devuelve 202 Accepted inmediatamente
- GET para monitorear progreso
- El job se procesa en background
- No bloquea el servidor

### Lazy-loading (Actividad E)
- Sin `?includeItems`: Payload pequeño
- Con `?includeItems=true`: Payload completo
- Compara tamaños en bytes
- Usa para optimizar APIs móviles

---

## 🎯 Tips para Capturar Evidencias

1. **Screenshots de terminal** con colores
2. **Headers HTTP** (usa `-i` en curl)
3. **Tiempos de respuesta** (usa `-w "\nTime: %{time_total}s\n"`)
4. **Comparaciones lado a lado**
5. **Logs del servidor** mostrando optimizaciones

---

## 🔧 Herramientas Recomendadas

- **Thunder Client** (VS Code extension)
- **Postman** (Desktop app)
- **curl** (Terminal)
- **httpie** (Terminal, más bonito que curl)
- **jq** (Para formatear JSON en terminal)

---

**¡Buenas pruebas! 🚀**
