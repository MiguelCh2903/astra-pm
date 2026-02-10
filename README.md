# Astra — Personal Productivity Dashboard

![Astra Dashboard](./docs/images/dashboard.png)

**Astra** es un dashboard personal de productividad en tiempo real, controlado por **Model Context Protocol (MCP)**. Combina un backend TypeScript con Prisma/SQLite con un frontend moderno Next.js 15 para visualizar tareas, proyectos, eventos de calendario, seguimiento de tiempo y actividad semanal.

## ✨ Características Principales

- **Dashboard en Tiempo Real** — Datos sincronizados vía API REST con visualización inmediata
- **Gestión de Tareas** — Crear, actualizar, marcar como completadas. Soporte para subtareas y prioridades
- **Seguimiento de Tiempo** — Timer de sesión activa + historial de entradas de tiempo
- **Calendarios y Eventos** — Próximos eventos, recordatorios, y vista semanal de tareas
- **Análisis Visuales**:
  - 📊 **Activity Chart** — Actividad por día de la semana
  - 🍩 **Projects Donut** — Tiempo registrado distribuido por proyecto
  - 📈 **Time Tracking** — Historial detallado de sesiones
- **Control por MCP** — Gestiona el sistema de datos remotamente vía Claude/herramientas IA
- **Completamente Responsive** — Diseño dark mode optimizado
- **Seed Data Incluido** — Base de datos pre-poblada para demos inmediatas

## 🚀 Stack Tecnológico

### Backend
- **Node.js 18+** + TypeScript
- **Express.js** — API REST
- **Prisma ORM** — Gestión de base de datos
- **SQLite** — Base de datos local
- **Model Context Protocol (MCP)** — Integración con sistemas IA

### Frontend
- **Next.js 15** — React framework
- **TypeScript** — Tipado seguro
- **TailwindCSS** — Estilos componibles
- **shadcn/ui** — Componentes accesibles
- **Recharts** — Gráficos interactivos
- **date-fns** — Manejo de fechas
- **React Query** — Gestión de estado remoto

## 📦 Estructura del Proyecto

```
astra/
├── astra-server/              # Backend Express + MCP
│   ├── src/
│   │   ├── api/              # Rutas y middlewares
│   │   ├── services/         # Lógica de negocio
│   │   ├── tools/            # MCP tools
│   │   ├── types.ts          # Tipos TypeScript
│   │   └── index.ts          # Entrada principal
│   ├── prisma/
│   │   ├── schema.prisma     # Esquema DB
│   │   ├── seed.ts           # Datos de ejemplo
│   │   └── data/             # DB SQLite
│   └── package.json
│
├── astra-dashboard/           # Frontend Next.js
│   ├── src/
│   │   ├── app/              # Rutas (Dashboard, Notes, Calendar, etc.)
│   │   ├── components/       # Componentes reutilizables
│   │   ├── hooks/            # Custom React hooks
│   │   ├── lib/              # Utilidades (API client, tipos)
│   │   └── styles/           # CSS global
│   ├── public/               # Assets estáticos
│   └── package.json
│
├── docker-compose.yml        # Orquestación servicios
└── README.md                 # Este archivo
```

## 🛠️ Instalación

### Requisitos
- Node.js 18+
- npm 9+ o pnpm
- Docker (opcional, para desarrollo con servicios)

### Pasos

1. **Clonar el repositorio**
```bash
git clone https://github.com/MiguelCh2903/astra-pm.git
cd astra
```

2. **Instalar dependencias**
```bash
# Backend
cd astra-server
npm install

# Frontend
cd ../astra-dashboard
npm install
```

3. **Configurar variables de entorno**

**astra-server/.env**
```env
DATABASE_URL="file:./prisma/data/astra.db"
API_PORT=3001
NODE_ENV=development
```

**astra-dashboard/.env.local**
```env
NEXT_PUBLIC_API_URL=""
API_URL="http://localhost:3001"
```

4. **Inicializar base de datos**
```bash
cd astra-server

# Generar Prisma client
npm run db:generate

# Crear schema
npm run db:push

# Poblar datos de ejemplo
npm run db:seed
```

## 📖 Uso

### Ejecutar localmente (desarrollo)

**Terminal 1 — Backend API (puerto 3001)**
```bash
cd astra-server
npm run dev:api
```

**Terminal 2 — Frontend (puerto 3000)**
```bash
cd astra-dashboard
npm run dev
```

Abre http://localhost:3000 en tu navegador.

### Con Docker
```bash
docker compose up --build
```

El dashboard estará disponible en http://localhost:3000

## 📊 Entidades del Sistema

### Tasks (Tareas)
- Título, descripción, estado, prioridad
- Fecha de vencimiento y fecha de inicio
- Minutos estimados, subtareas
- Relación con proyectos y tags
- Minutos registrados vía time entries

### Projects (Proyectos)
- Título, descripción, estado, prioridad
- Fechas de inicio/vencimiento
- Colecciones de tareas
- Tags asociadas

### Calendar Events
- Eventos con inicio/fin, descripción, ubicación
- Recurrencias soportadas
- Vinculados a proyectos

### Time Entries
- Descripción, hora inicio/fin, minutos registrados
- Vinculados a tareas
- Historial de sesiones de trabajo

### Tags & Activity Logs
- Tags para categorizar tareas/proyectos
- Logs de auditoría de acciones del sistema

## 🔄 Características Principales

### Dashboard Home (`/`)
- **Stats Cards** — Tareas por estado/prioridad, overdue, proyectos activos
- **Active Timer** — Sesión en ejecución + total de horas registradas hoy
- **Today's Tasks** — Tareas vencidas hoy con indicador de overdue
- **Today's Meetings** — Próximos eventos de calendario
- **Weekly Calendar** — Vista de 5 días (Lun-Vie) con tareas por día
- **Activity Chart** — Gráfico de barras de actividad semanal
- **Projects Donut** — Distribución de tiempo por proyecto
- **Reminders** — Próximos eventos con tiempo relativo

### Notes (`/notes`)
Grid de notas markdown con timestamps

### Calendar (`/calendar`)
Timeline de eventos próximos agrupados por día

### Projects (`/projects`)
Cards con estado, prioridad, due date y tags

### Tags (`/tags`)
Visualización de tags con conteo de uso

### Time Tracking (`/time`)
Historial de sesiones agrupado por día + timer activo

## 🌐 API Endpoints

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/dashboard` | Dashboard summary (stats, charts, timers) |
| GET | `/api/tasks` | Listar tareas con filtros |
| POST | `/api/tasks` | Crear tarea |
| PUT | `/api/tasks/:id` | Actualizar tarea |
| DELETE | `/api/tasks/:id` | Eliminar tarea |
| GET | `/api/projects` | Listar proyectos |
| GET | `/api/events` | Listar eventos de calendario |
| GET | `/api/time-entries` | Historial de tiempo |
| GET | `/api/tags` | Listar tags |
| GET | `/api/notes` | Listar notas |
| POST | `/api/search` | Búsqueda global |

*Para documentación completa de rutas, consulta `astra-server/src/api/routes/`*

## 🗄️ Seed Data Incluido

Al ejecutar `npm run db:seed` en el backend, se crean automáticamente:
- 4 proyectos de ejemplo
- 6 tags categorizados
- 15 tareas con diferentes estados y fechas de vencimiento
- 5 time entries (incluyendo 1 timer activo)
- 7 eventos de calendario
- 4 notas
- Logs de actividad semanal para gráficos

Perfecto para probar todas las funcionalidades sin necesidad de configuración manual.

## 🏗️ Desarrollo

### Builds

```bash
# Backend
cd astra-server
npm run build    # Compilar TypeScript

# Frontend
cd astra-dashboard
npm run build    # Build Next.js producción
```

### Scripts Útiles

```bash
# Base de datos
npm run db:generate    # Regenerar Prisma client
npm run db:push        # Sincronizar schema
npm run db:seed        # Ejecutar seed.ts
npm run db:reset       # Reset + seed
npm run db:studio      # UI Prisma Studio

# Development
npm run dev            # Watch mode
npm run dev:api        # Solo backend

# Cleaning
npm run clean          # Limpiar dist/
```

## 🔐 Consideraciones de Seguridad

- Valida inputs en endpoints API
- Usa variables de entorno para secrets
- CORS configurado para localhost (ajustar en producción)
- Inputs sanitizados contra inyección SQL (Prisma handles this)

## 🚢 Deployment

### Heroku / Vercel / Railway

1. **Backend** — Deploy como aplicación Node.js
   - Expone puerto 3001
   - Configura DATABASE_URL como PostgreSQL (producción)

2. **Frontend** — Deploy como aplicación Next.js
   - Configura API_URL hacia el backend deployado
   - Auto-optimización de bundle

### Docker en Producción

```bash
docker compose -f docker-compose.yml up -d
```

Asegúrate de:
- Cambiar SQLite a PostgreSQL en schema.prisma
- Usar secrets management para credenciales
- Configurar CORS correctamente
- Activar HTTPS

## 📝 Licencia

MIT — Libre para uso personal y comercial

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor:

1. Fork el repositorio
2. Crea una rama para tu feature (`git checkout -b feature/amazing-feature`)
3. Commit cambios (`git commit -m 'Add amazing feature'`)
4. Push a la rama (`git push origin feature/amazing-feature`)
5. Abre un Pull Request

## 📧 Soporte

Para reportar bugs o sugerir features, abre un issue en GitHub.

---
