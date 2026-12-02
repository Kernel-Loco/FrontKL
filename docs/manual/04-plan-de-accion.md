# 4. Decidir qué arreglar: plan de acción y hallazgos

## El plan de acción

En **Plan de acción**, elige el dominio. Cada acción junta los hallazgos que se arreglan igual y dice, en lenguaje
simple, qué pedir y a quién. Van en el orden en que más bajan el riesgo.

- **Sola** es lo que bajaría el riesgo esa acción si fuera la única.
- **Acumulado** es lo que queda después de esa acción y todas las de arriba.
- **Por regla / Por activo** cambia cómo se agrupan.

![Plan de acción](img/30-plan.png)

**¿Qué pasa si lo arreglo?** Marca una o varias acciones: a la derecha ves el riesgo actual, el que quedaría y cómo
cambia cada categoría. Es una simulación: no cambia los hallazgos ni el score guardado.

El plan se descarga en **CSV** o **JSON** para pasarlo a quien lo va a hacer.

## Los hallazgos

En **Hallazgos** está cada problema encontrado, con su severidad (crítica, alta, media o baja), su categoría, el activo
donde está y desde cuándo. Pulsa uno para ver qué significa, cómo se arregla y la evidencia.

![Hallazgos](img/21-hallazgos.png)

Un Analista o un Administrador puede marcar un hallazgo:

| Estado | Cuándo | Qué pasa |
|---|---|---|
| **Resuelto** | Ya se arregló | Deja de contar desde el siguiente escaneo. Si ese escaneo lo vuelve a encontrar, se reabre solo |
| **Riesgo aceptado** | Se decide no arreglarlo por ahora | Pide una fecha de revisión (de mañana a un año). Sigue contando en el score |
| **Falso positivo** | No es un problema real | Sale del score en ese momento. Conviene dejar una nota con el porqué |

Todo cambio queda en la **Bitácora** con quién y cuándo. El Gerente ve el plan y los reportes, pero no la lista de
hallazgos.

**Asistente.** En la pantalla de Hallazgos puedes preguntar «¿qué significa?» o «¿por dónde empiezo?». El asistente
responde con el título, la categoría y la severidad, sin datos personales.
