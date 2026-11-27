# 🏟️ Club Atlético Mitre — Plataforma de Rendimiento Físico

> **Plataforma web integral de gestión deportiva, preparación física, control de cargas, prevención de lesiones y autocrítica post-partido.**  
> Diseñada para el cuerpo técnico y jugadores del **Club Atlético Mitre**, con interfaz moderna, soporte de **modo claro/oscuro**, diseño prioritario para **móvil (Mobile-First)** y desarrollada íntegramente con **JavaScript (.js / .jsx)**.

---

## 📑 Índice de Contenidos

1. [Características Principales](#-características-principales)
2. [Stack Tecnológico](#-stack-tecnológico)
3. [Estructura de Carpetas del Proyecto](#-estructura-de-carpetas-del-proyecto)
4. [Módulos y Funcionalidades por Rol](#-módulos-y-funcionalidades-por-rol)
   - [Rol: Preparador Físico / Cuerpo Técnico](#1-rol-preparador-físico--cuerpo-técnico)
   - [Rol: Jugador de Fútbol](#2-rol-jugador-de-fútbol)
5. [Modelo y Esquema de Base de Datos (Supabase / PostgreSQL)](#-modelo-y-esquema-de-base-de-datos-supabase--postgresql)
6. [Seguridad y Reglas por Rol (RLS)](#-seguridad-y-reglas-por-rol-rls)
7. [Instalación y Puesta en Marcha](#-instalación-y-puesta-en-marcha)
8. [Usuarios de Prueba (Modo Demo Integrado)](#-usuarios-de-prueba-modo-demo-integrado)
9. [Conexión con Supabase en la Nube](#-conexión-con-supabase-en-la-nube)
10. [Personalización de Colores y Marca del Club](#-personalización-de-colores-y-marca-del-club)

---

## 🌟 Características Principales

- **Dashboard con Gráficos Claros:**
  - **Radar interactivo** de 6 capacidades físicas (Velocidad, Resistencia, Fuerza, Agilidad, Potencia, Flexibilidad) comparando al jugador contra el promedio del plantel.
  - **Gráficos de Líneas** para evolución semestral de tiempos (Sprint 20m, 30m), volumen en km y salto vertical (CMJ).
  - **Gráficos de Barras** para ranking del plantel en velocidad máxima pico (GPS) y sprints de alta intensidad.
- **Formularios Simples y Rápidos:** Diseñados con selectores táctiles, botones rápidos y escalas 1-10 pensados para completar desde el celular en el vestuario en menos de 1 minuto.
- **Doble Rol Estricto:** Vistas, permisos y menús totalmente diferenciados para el **Preparador Físico** y para el **Jugador**.
- **Dark Mode / Light Mode:** Alternador instantáneo con persistencia en almacenamiento local.
- **Cero TypeScript:** Todo el código fuente está escrito en **JavaScript estándar**.

---

## 🛠️ Stack Tecnológico

| Capa | Herramienta | Descripción |
|---|---|---|
| **Framework Web** | Next.js 14.2 (App Router) | Renderizado rápido, rutas estáticas y componentes modulares en JS |
| **Librería UI** | React 18 | Interfaces interactivas y reactivas |
| **Estilos** | Tailwind CSS v3 | Utility-first CSS con paleta configurable y dark mode |
| **Visualización** | Chart.js + react-chartjs-2 | Gráficos de Radar, Líneas y Barras optimizados |
| **Backend / DB** | Supabase (PostgreSQL 15) | Autenticación, base de datos relacional y Storage |
| **Seguridad** | Row Level Security (RLS) | Políticas a nivel de fila según rol (`preparador` / `jugador`) |
| **Feedback UI** | react-hot-toast + react-icons | Mensajes flotantes y librería de íconos Feather |

---

## 📂 Estructura de Carpetas del Proyecto

```text
plantillaMitre/
├── package.json                    # Dependencias y scripts del proyecto
├── next.config.mjs                 # Configuración de Next.js
├── jsconfig.json                   # Rutas absolutas (@/*)
├── tailwind.config.js              # Colores del Club Mitre y temas
├── postcss.config.js               # PostCSS
├── .env.local.example              # Plantilla de variables de entorno
├── README.md                       # Documentación completa del sistema
├── supabase/                       # Scripts SQL listos para Supabase
│   ├── schema.sql                  # DDL de las 16 tablas relacionales
│   ├── policies.sql                # Políticas RLS de seguridad por rol
│   └── seed.sql                    # Datos iniciales realistas del Club Mitre
└── src/
    ├── app/                        # Rutas de la aplicación (App Router)
    │   ├── globals.css             # Estilos globales y scrollbars
    │   ├── layout.js               # Layout principal con Providers
    │   ├── page.js                 # Redirección automática según rol
    │   ├── login/page.js           # Inicio de sesión con accesos directos demo
    │   ├── registro/page.js        # Registro de usuarios y asignación de rol
    │   ├── preparador/             # PORTAL PREPARADOR FÍSICO
    │   │   ├── layout.js           # Barra lateral fija, navegación y guardias
    │   │   ├── page.js             # Dashboard general con KPIs y gráficos
    │   │   ├── jugadores/          # Listado del plantel y alta de jugadores
    │   │   │   └── [id]/page.js    # Ficha técnica completa del jugador
    │   │   ├── rutinas/page.js     # Creación y duplicación de rutinas
    │   │   ├── evaluaciones/page.js# Registro de tests físicos periódicos
    │   │   ├── lesiones/page.js    # Gestión médica y readaptación física
    │   │   ├── asistencia/page.js  # Control de presentismo y puntualidad
    │   │   ├── reportes/page.js    # Exportación tabular en CSV
    │   │   └── notificaciones/page.js # Envío de avisos al plantel
    │   └── jugador/                # PORTAL JUGADOR (Mobile-First)
    │       ├── layout.js           # Layout móvil con cabecera deportiva
    │       ├── page.js             # Inicio con radar personal y sugerencias
    │       ├── perfil/page.js      # Datos personales, médicos y antropometría
    │       ├── rutinas/page.js     # Checklist interactivo de ejercicios del día
    │       ├── progreso/page.js    # Cuestionario RPE (1-10) y Wellness
    │       ├── evolucion/page.js   # Gráficos de progresión física
    │       ├── partidos/page.js    # Minutos, goles y autocrítica guiada
    │       ├── feedback/page.js    # Devoluciones recibidas del PF
    │       └── notificaciones/page.js # Bandeja de avisos del club
    ├── components/
    │   ├── charts/                 # Componentes reutilizables de gráficos
    │   │   ├── RadarChart.jsx      # Gráfico de radar (capacidades físicas)
    │   │   ├── LineChart.jsx       # Gráfico de líneas (evolución temporal)
    │   │   └── BarChart.jsx        # Gráfico de barras (comparativas)
    │   ├── forms/                  # Formularios ágiles y modulares
    │   │   ├── PlayerForm.jsx      # Alta y edición de jugador
    │   │   ├── RoutineForm.jsx     # Diseñador de rutinas y microciclos
    │   │   └── EvaluationForm.jsx  # Planilla de tests físicos
    │   ├── layout/                 # Estructura visual
    │   │   ├── Sidebar.jsx         # Menú lateral para escritorio
    │   │   ├── Header.jsx          # Barra superior con notificaciones y tema
    │   │   └── MobileNav.jsx       # Menú desplegable para smartphones
    │   └── ui/                     # Componentes base de interfaz
    │       ├── Button.jsx          # Botones con variantes y loaders
    │       ├── Card.jsx            # Tarjetas contenedor con bordes suaves
    │       ├── Input.jsx           # Campos de texto y textareas con íconos
    │       ├── Select.jsx          # Selectores accesibles
    │       ├── Modal.jsx           # Ventanas modulares emergentes
    │       ├── Badge.jsx           # Etiquetas de estado con puntos de color
    │       ├── StatCard.jsx        # Tarjetas de estadísticas con tendencias
    │       ├── Avatar.jsx          # Fotos de perfil con iniciales de respaldo
    │       ├── Tabs.jsx            # Pestañas horizontales deslizables
    │       ├── ProgressBar.jsx     # Barras animadas de porcentaje
    │       └── ThemeToggle.jsx     # Botón para alternar modo claro/oscuro
    ├── context/
    │   ├── AuthContext.jsx         # Estado global de sesión y perfil
    │   └── ThemeContext.jsx        # Estado global del tema (light/dark)
    ├── data/
    │   └── mockData.js             # Datos realistas de prueba en memoria
    └── lib/
        ├── supabase.js             # Cliente JavaScript oficial de Supabase
        └── utils.js                # Helpers de cálculo de IMC, fechas y CSV
```

---

## 👥 Módulos y Funcionalidades por Rol

### 1. Rol: Preparador Físico / Cuerpo Técnico
1. **Dashboard General (`/preparador`):**
   - Resumen en tiempo real del plantel activo, porcentaje de asistencia semanal, jugadores en kinesiología y carga acumulada.
   - Radar comparativo del jugador seleccionado vs. el promedio del plantel.
   - Curva de carga semanal y volumen en km acumulado.
   - Ranking de velocidad máxima (km/h) y cantidad de sprints de alta intensidad (>21 km/h).
2. **Plantel y Jugadores (`/preparador/jugadores`):**
   - Buscador en tiempo real por nombre, apellido o dorsal.
   - Filtro por posición (Arquero, Central, Lateral, Mediocampista, Extremo, Delantero).
   - Ficha completa (`/preparador/jugadores/[id]`): perfil antropométrico, historial de lesiones, tests realizados y rutinas activas.
   - Modal de alta rápida con validaciones.
3. **Gestor de Rutinas (`/preparador/rutinas`):**
   - Creación de planes de entrenamiento según objetivo (Velocidad, Fuerza, Resistencia, Flexibilidad, Mixta).
   - Inclusión dinámica de ejercicios con series, repeticiones, kilos a mover y tiempos de pausa.
   - Opción para duplicar rutinas existentes en un clic.
4. **Tests y Evaluaciones Físicas (`/preparador/evaluaciones`):**
   - Registro de salto contramovimiento (CMJ en cm), sprint 20m y 30m lanzado con fotocélulas, test aeróbico de Cooper (metros), 1RM en sentadilla trasera y pliegues grasos.
5. **Control de Lesiones y Readaptación (`/preparador/lesiones`):**
   - Registro de diagnóstico kinesiológico, zona afectada, severidad (leve/moderada/grave), días de baja estimada y tareas de readaptación en campo.
   - Botón directo para otorgar el alta médica y reintegrar al jugador al plantel activo.
6. **Asistencia Diaria (`/preparador/asistencia`):**
   - Planilla diaria interactiva para marcar presentismo y llegadas tarde.
7. **Reportes Exportables (`/preparador/reportes`):**
   - Generación y descarga directa en formato `.CSV` compatible con Excel para datos antropométricos y métricas de carga GPS.
8. **Comunicación (`/preparador/notificaciones`):**
   - Envío de avisos y directivas a todo el plantel o a grupos específicos.

---

### 2. Rol: Jugador de Fútbol
1. **Inicio Personal (`/jugador`):**
   - Saludo personalizado con dorsal y posición.
   - Aviso del próximo partido del fin de semana.
   - Racha actual de entrenamientos y RPE promedio semanal.
   - Radar personal de capacidades físicas.
   - **Sugerencias Automáticas de Mejora:** Recomendaciones inteligentes de descanso, resistencia en minutos finales o potencia según sus métricas recientes.
2. **Mi Perfil Deportivo (`/jugador/perfil`):**
   - Ficha con foto/avatar, fecha de nacimiento, pierna hábil, altura, peso, contacto de emergencia y observaciones médicas.
3. **Mis Rutinas Asignadas (`/jugador/rutinas`):**
   - Visualización de la sesión del día (ej. Microciclo MD-2).
   - Checklist interactivo: el jugador marca cada ejercicio al completarlo y ve su barra de avance en tiempo real.
4. **Carga de Progreso y Wellness (`/jugador/progreso`):**
   - Formulario táctil rápido:
     - Percepción del Esfuerzo (Escala Borg RPE 1 al 10).
     - Estado de ánimo con selectores de emojis (😫, 😟, 😐, 🙂, 🔥).
     - Calidad del descanso previo (1 al 10).
     - Reporte de dolores musculares o sobrecargas y notas para el PF.
5. **Mi Evolución Física (`/jugador/evolucion`):**
   - Gráficos de mejora personal en velocidad (sprint 30m), salto vertical y distancia en km por semana.
6. **Partidos y Autocrítica Guiada (`/jugador/partidos`):**
   - Historial de encuentros jugados (rival, minutos, goles, asistencias, calificación 1-10).
   - **Formulario Guiado de Autocrítica Post-Partido:**
     1. *¿Qué hice bien en el partido?*
     2. *¿Qué aspectos puntuales debo mejorar?*
     3. *¿Qué decisiones tomaría distinto?*
     4. *Calificación del nivel físico en cancha (1-10).*
     5. *Objetivo personal para el próximo partido.*
7. **Devoluciones del Cuerpo Técnico (`/jugador/feedback`):**
   - Visualización de comentarios y consejos dejados por el preparador físico o cuerpo médico.
8. **Notificaciones (`/jugador/notificaciones`):**
   - Bandeja de entrada de avisos de prácticas, recordatorios de cuestionarios y asignación de rutinas.

---

## 🗄️ Modelo y Esquema de Base de Datos (Supabase / PostgreSQL)

El esquema completo se encuentra en el archivo [supabase/schema.sql](supabase/schema.sql) e incluye 16 tablas relacionales con índices optimizados:

```text
usuarios ───┬───< jugadores ───┬───< registros_entrenamiento
            │                  ├───< evaluaciones_fisicas
            │                  ├───< lesiones
            │                  ├───< asistencias
            │                  ├───< partidos ───< autocriticas
            │                  ├───< objetivos
            │                  └───< comentarios
            │
            └───< notificaciones

categorias ─────< jugadores
categorias ─────< asignaciones >───── rutinas ───< rutina_ejercicios >─── ejercicios
```

---

## 🔒 Seguridad y Reglas por Rol (RLS)

Implementadas en [supabase/policies.sql](supabase/policies.sql):
- **Preparador Físico:** Cuenta con permisos totales (`ALL`) para crear, consultar, modificar y eliminar cualquier registro de jugadores, rutinas, evaluaciones, asistencias y lesiones.
- **Jugadores:** Mediante políticas basadas en `auth.uid() = usuario_id`, solo pueden consultar sus propios datos y crear sus propios registros de entrenamiento, partidos y autocríticas.

---

## 🚀 Instalación y Puesta en Marcha

### 1. Clonar o posicionarse en el proyecto
```powershell
cd C:\Users\Fabrizio\OneDrive\Desktop\plantillaMitre
```

### 2. Instalar dependencias
```powershell
npm install
```

### 3. Configurar variables de entorno
Copia el archivo `.env.local.example` a `.env.local`:
```powershell
copy .env.local.example .env.local
```

### 4. Iniciar en modo desarrollo
```powershell
npm run dev
```
Abre tu navegador en: **[http://localhost:3000](http://localhost:3000)**

### 5. Compilar para producción (Build)
```powershell
npm run build
npm start
```

---

## 🔑 Usuarios de Prueba (Modo Demo Integrado)

Para que puedas explorar la plataforma **sin necesidad de configurar Supabase previamente**, la pantalla de login (`/login`) cuenta con dos botones de acceso rápido con datos precargados:

| Rol | Correo Demo | Contraseña Demo | Perfil Asignado |
|---|---|---|---|
| **Preparador Físico** | `preparador@clubmitre.com` | `password123` | Prof. Carlos Martínez (PF del Plantel) |
| **Jugador de Fútbol** | `jugador@clubmitre.com` | `password123` | Facundo Juárez (#7, Extremo Titular) |

---

## ☁️ Conexión con Supabase en la Nube

1. Regístrate o inicia sesión en [supabase.com](https://supabase.com) y crea un nuevo proyecto.
2. Abre la pestaña **SQL Editor** y ejecuta los scripts en este orden:
   1. `supabase/schema.sql` (Crea tablas, tipos enum e índices)
   2. `supabase/policies.sql` (Aplica las reglas de seguridad RLS)
   3. `supabase/seed.sql` (Carga jugadores, categorías, rutinas y evaluaciones de ejemplo)
3. Ve a **Project Settings > API** y copia tu URL y tu clave anónima (`anon key`).
4. Pégalas en tu archivo `.env.local`:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=tu-clave-anonima-aqui
   ```

---

## 🎨 Personalización de Colores y Marca del Club

Para cambiar los colores representativos del club, edita el archivo `tailwind.config.js`:

```javascript
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      colors: {
        club: {
          500: '#ef4444', // Rojo Mitre
          600: '#dc2626',
          700: '#b91c1c',
        },
        accent: {
          500: '#eab308', // Dorado
        },
        navy: {
          950: '#0b0f1a', // Azul oscuro del escudo
        },
      },
    },
  },
};
```
Modificando esos valores hexadecimales, toda la aplicación adoptará la nueva identidad visual de forma automática.
# ClubMitre
