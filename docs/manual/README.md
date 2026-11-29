# Manual de usuario de LowTide (#53, RC-98)

LowTide mira lo que tu organización deja expuesto en internet: subdominios, certificados, correos, servicios,
secretos publicados por error. Lo junta en un score de riesgo con letra, te dice qué arreglar primero y te deja
reportes para dirección y para el equipo técnico. Solo revisa dominios que tu organización autorizó por escrito y
con fuentes públicas: nunca ataca ni escanea tus servidores.

Este manual va por tareas. Cada una dice qué hacer, paso a paso, con la pantalla de ejemplo.

| Tarea | Para quién |
|---|---|
| [1. Entrar](01-entrar.md) | Todos |
| [2. Dar de alta un dominio](02-alta-de-dominio.md) | Administrador |
| [3. Leer el score](03-leer-el-score.md) | Todos |
| [4. Decidir qué arreglar: plan de acción y hallazgos](04-plan-de-accion.md) | Analista y Administrador; el gerente ve el plan |
| [5. Sacar reportes](05-reportes.md) | Todos |
| [6. Revisar el inventario de activos](06-inventario.md) | Todos |
| [7. Administrar la organización](07-administrar.md) | Administrador |

**Roles.** El *Administrador* da de alta dominios, maneja usuarios, fuentes, llaves de API y alertas. El *Analista*
trabaja los hallazgos (los marca como resueltos, riesgo aceptado o falso positivo). El *Gerente* ve el score, el plan
y los reportes, pero no el detalle técnico de cada hallazgo.

Las capturas son de la empresa de demostración *Acme Demo*, con datos ficticios. En tu organización verás tus
dominios. Se sacan de nuevo con `scripts/capturas_manual.mjs` cuando cambia el portal.

¿Vas a instalar LowTide tú mismo? Sigue la
[guía de instalación](https://github.com/Kernel-Loco/BackKL/blob/dev/docs/instalacion.md).
