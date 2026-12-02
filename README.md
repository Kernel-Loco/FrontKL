# LowTide · Frontend (FrontKL)

Frontend de LowTide en Next.js 16 (App Router, TypeScript, Tailwind CSS v4).
El login, el dashboard, los dominios, los hallazgos, el histórico, el plan de acción y los pesos del score leen
de la API de FastAPI. Algunas pantallas siguen con datos simulados y lo dicen arriba: la lista está en
el párrafo «Datos reales» de [Inicio de sesión](#inicio-de-sesión-con-el-backend) y en `src/config/simulado.ts`.

El backend (base de datos, API y recolectores OSINT) está en [BackKL](https://github.com/Kernel-Loco/BackKL).

Cirdan es el nombre clave del proyecto y se queda a propósito en el código (RC-209): en las rutas `cirdan/` de BackKL que citan los comentarios, en el registro TXT `cirdan-verification=<token>` que publica el cliente y en el prefijo `CIRDAN_FAKE_` de los datos simulados. Lo demás que ve la persona usuaria dice LowTide. Por qué no se renombró, en el [README de BackKL](https://github.com/Kernel-Loco/BackKL#readme).

## Documentación

- [Manual de usuario](docs/manual/README.md): un recorrido por tarea, con capturas (entrar, dar de alta un dominio, leer
  el score, plan de acción, reportes, inventario y administración). Las capturas se sacan de nuevo con
  `scripts/capturas_manual.mjs`, contra un portal local con los datos de demo.
- [Instalar LowTide desde cero](https://github.com/Kernel-Loco/BackKL/blob/dev/docs/instalacion.md), el backend y este
  portal, con el compose o con Terraform.
- La API: [`openapi.json`](https://github.com/Kernel-Loco/BackKL/blob/dev/docs/openapi.json) y el
  [contrato](https://github.com/Kernel-Loco/BackKL/blob/dev/docs/contrato_api_v1.md) en BackKL.

## Licencia

Apache 2.0, como BackKL ([`LICENSE`](LICENSE)). Las dependencias, fuentes y medios de terceros están en
[`NOTICE`](NOTICE).

## Requisitos

- Node.js 20 desde la 20.19, 22 desde la 22.13 o 24 en adelante. Las series 21 y 23 no sirven. El equipo usa Node 22, así que revisa que sea 22.13 o más reciente. Next 16 pide 20.9, pero `npm run lint` usa ESLint 10, que pide esas versiones. Con Node 18 no arranca.
- Internet la primera vez que se compila, para descargar las fuentes Inter y Barlow Condensed de Google Fonts.

## Arranque

```bash
git clone https://github.com/Kernel-Loco/FrontKL.git
cd FrontKL
cp .env.example .env.local   # opcional
npm ci                       # instala las versiones exactas de package-lock.json
npm run dev                  # http://localhost:3000
```

Para la versión de producción: `npm run build` la compila y `npm start` la sirve en http://localhost:3000. `npm run lint` revisa el código con ESLint. `npm test` corre las pruebas sin red (`src/**/*.test.mjs`) y pide Node 22.18 o más reciente.

## Inicio de sesión (con el backend)

El login es real: lo hace FastAPI (BackKL, #25). Antes de entrar al portal, levanta el backend con `docker compose up -d` en BackKL (con `DEMO_ACCOUNTS=true` en su `.env`). El portal reenvía `/api/v1/*` a la API (`next.config.ts`, variable `API_INTERNAL_URL`), así que la cookie de sesión `lt_session` (httpOnly) es del mismo sitio y JavaScript nunca la ve. **Usa `npm run dev` en el puerto 3000**, porque la API solo acepta escrituras de los orígenes de `ALLOWED_ORIGINS`.

Estas cuentas son solo para desarrollo y pruebas. Su contraseña y su MFA son públicos. En las demos con el socio formador y en la VM se entra con las cuentas reales de Grupo Olmardo y con equipo@lowtidesec.com de la organización LowTide. Sus contraseñas y su MFA no se documentan.

| Correo | Rol en el portal | Qué ve |
|---|---|---|
| `jordan.tate@acme-demo.mx` | Analista | Dashboard, Dominios y autorización (solo la lista), Detalle de dominio, Hallazgos, Reportes e histórico y Plan de acción |
| `maya.reed@acme-demo.mx` | Gerente | Dashboard, Dominios, Detalle de dominio, Reportes e histórico y Plan de acción, solo lectura. No entra a Hallazgos |
| `alex.morgan@acme-demo.mx` | Administrador | Dashboard, Dominios con el registro de dominios y la verificación del TXT, Hallazgos, Reportes e histórico, Plan de acción, Políticas de alerta y la sección Administración (Resumen, Usuarios y roles, Pesos del score, Acceso API, Integraciones y Bitácora). Su menú no trae Detalle de dominio: lo abre con «Ver» desde Dominios |

Contraseña: `Lowtide-Demo-2026`. **Cómo pasar el MFA** (claves para la app autenticadora o el comando que da el código) y qué hacer si algo falla: [guía de cuentas de prueba en BackKL](https://github.com/Kernel-Loco/BackKL/blob/dev/docs/cuentas_de_prueba.md) (`docs/cuentas_de_prueba.md`).

La sesión expira a los 15 min sin actividad (aviso un minuto antes) y a las 8 h como máximo. El registro abierto todavía no tiene backend: esa pantalla lo dice al enviarla. «¿Olvidaste tu contraseña?» manda un enlace al correo que vence en 30 minutos y sirve una vez (RC-335): el token va después de `#` en `/forgot-password/reset`, la página lo quita de la barra al leerlo y solo lo gasta al guardar la contraseña nueva. Si la cuenta tiene TOTP, el siguiente inicio de sesión lo sigue pidiendo.

**Datos reales (RC-17):** Dashboard, Dominios y autorización, Detalle de dominio, Hallazgos (con «¿Por qué es crítico?»), Histórico, Plan de acción y Pesos del score leen de la API v1; «Escanear» pide un escaneo real al orquestador (#22), y el simulador calcula el score con acciones seleccionadas sin guardarlas (#70). Las llaves de API se listan, crean y revocan contra la API: son de solo lectura y para sistemas de la propia empresa; crearlas requiere un plan con API, aunque se pueden listar y revocar tras bajar de plan. Cada usuario ve solo los dominios de su empresa: `admin@olmardo.com` ve olmardo.com, el único que se escanea en vivo. El alta de dominios y la verificación TXT requieren el backend de la tarjeta #44. El alta solo se habilita para pruebas locales con almacenamiento configurado; permanece deshabilitada en producción hasta contar con un respaldo del volumen de cartas. Usuarios (lista, cambio de rol y baja con motivo), Bitácora (con «Verificar integridad»), el canal de Teams y la tarjeta Reportes del Histórico también leen de la API. Siguen simulados «Invitar usuario», las políticas de alerta y las integraciones por webhook, SIEM y correo. No guardan nada: al recargar vuelven los datos de ejemplo. Desde el 2 dic no llevan la etiqueta a la vista (`ETIQUETA_SIMULADO_VISIBLE = false`); con `true` esas pantallas vuelven a mostrar arriba el aviso «Simulado: esto no se guarda» y sus mensajes de éxito empiezan con «Simulado» (#190). La lista de funciones simuladas está en `src/config/simulado.ts`: al conectar una, bórrala de ahí. `npm run revisar:simulado` revisa que la lista esté completa.

En Detalle de dominio, «Proveedores visibles desde el DNS» muestra los servidores MX y NS guardados en el activo raíz que devuelve `/domains/{fqdn}/assets`. Una lista vacía significa que no se registraron servidores; un tipo ausente significa que no está disponible. Los nombres observados no confirman quién presta el servicio y pueden estar desactualizados, especialmente si no se consultó DNS en el último escaneo.

En Bitácora, los registros vienen de `GET /audit-log`, 500 por página con «Más nuevos» y «Más viejos» (la búsqueda y el filtro revisan la página que se ve), y «Verificar integridad» llama a `GET /audit-log/verify`. Los eventos de tipo `platform` son acciones del superadmin de LowTide y los de tipo `operator`, del operador de un integrador. Una cuenta `operator` entra por la API: si inicia sesión en el portal, ve un aviso de que su rol no tiene pantallas y un enlace para cerrar sesión.

El superadmin de la plataforma puede elegir la empresa activa desde el menú. El selector muestra la empresa propia y el estado de cada organización, e impide elegir una suspendida o cancelada. Al cambiar, el portal recarga el dashboard y avisa a las demás pestañas; si no se puede cargar la lista, ofrece reintentar. Los demás usuarios no pueden cambiar de empresa.

## Estructura

El portal se llama **LowTide**: el acceso (login, MFA, registro y recuperación) es claro, y el panel es oscuro con un botón para cambiar a modo claro (`ThemeToggle`). Todo el texto está en español.

- `src/app/(auth)`: login con correo, MFA, registro y recuperación de contraseña.
- `src/app/(dashboard)/dashboard`: el panel. Cada página llama primero a `checkSectionAccess()` (`src/components/dashboard/SectionAccess.tsx`) y después pide sus datos a `src/services/`.
  - `page.tsx` Dashboard · `dominios/` Dominios y autorización · `detalle/` abre el dominio con más riesgo · `dominios/[fqdn]/` Detalle de dominio · `hallazgos/` · `historico/` Reportes e histórico · `plan/` Plan de acción y simulador · `alertas/` Políticas de alerta · `admin/` Resumen, `usuarios/`, `api/`, `webhooks/` y `bitacora/` · `perfil/`.
- `src/config/permissions.ts`: menú de cada rol (`ROLE_NAVIGATION`), secciones permitidas y acciones (`can()`, por ejemplo registrar dominios solo Admin).
- `src/components/ui/`: piezas del tema oscuro (tarjetas, etiquetas, botones, campos, barras y modal). `tones.ts` tiene los colores de severidades y bandas.
- `src/components/screens/<sección>/`: las pantallas, que reciben sus datos por props.
- `src/components/auth/` y `TextInput`, `Button`, `CodeInput`: piezas del acceso claro.
- `src/services/`: llamadas a la API. `queries.ts` son las lecturas de las páginas (en el servidor, con `src/lib/apiServer.ts`, que reenvía la cookie de sesión). `authService.ts`, `scanService.ts`, `domainService.ts`, `apiKeyService.ts`, `userService.ts` y `adminService.ts` son acciones desde el navegador. Lo que sigue simulado está en una sola lista, `src/config/simulado.ts`. Las pantallas solo piden datos a estas funciones, así que conectar la API cambia los servicios y no las pantallas. Cada función indica con un TODO su endpoint de `/api/v1`.
- `src/mocks/api/`: datos simulados. `contrato.ts` sale de los JSON del contrato #21 de BackKL (`docs/api_v1/`) más los campos marcados «Propuesto» en `src/types/api.ts`; `provisional.ts` trae lo que aún no está en el contrato.
- `src/types/api.ts`: tipos de la API v1. «Provisional» = endpoint que todavía no está en el contrato; «Propuesto» = campo nuevo que hay que agregar en BackKL.
- `src/config/labels.ts`: nombres en español de todos los códigos de la API.
- `src/lib`: formato de fechas, validación y fuerza de contraseña. En `session/`, la sesión real: `server.ts` la valida con FastAPI (`GET /auth/me`) en cada página y `shared.ts` traduce el rol de la base (`analyst`, `manager`, `admin`) al del portal.
- `src/app/seguridad`: página pública «Seguridad», con lo que LowTide ya hace para cuidar los datos (#203). Se abre con o sin sesión y tiene enlace en el acceso y en el pie del panel. Todo su texto vive en `src/config/seguridad.ts`, copiado del resumen de seguridad para clientes (#202), y el diagrama en `public/seguridad/`. `src/config/seguridad.test.mjs` revisa que sean los textos del resumen revisado.
- `src/app/auth/expirada`: borra una cookie que FastAPI ya no reconoce antes de volver al login.
- `src/proxy.ts`: redirecciones según sesión (en Next 16 reemplaza a `middleware.ts`).
