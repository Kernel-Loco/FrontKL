# 7. Administrar la organización (Administrador)

Todo está en el menú **Administración**.

## Usuarios y roles

Ves las cuentas de tu organización, su rol, si tienen la verificación en dos pasos y su último acceso. Puedes cambiar
el rol o dar de baja una cuenta, siempre con un motivo, que queda en la bitácora. Al dar de baja, sus sesiones se
cierran y sus llaves de API se revocan en ese momento. No puedes quitarte tu propio rol ni dejar a la organización
sin Administrador.

Cada mes registra la **revisión de accesos**: confirma que cada cuenta sigue haciendo falta.

![Usuarios y roles](img/50-admin-usuarios.png)

## Fuentes

Cada fuente de datos que usa LowTide (registros de certificados, DNS, GitHub, Shodan, Have I Been Pwned y las demás) se
puede apagar para tu organización. Una fuente apagada deja sus reglas sin cobertura, y el portal lo dice.

![Fuentes](img/51-admin-fuentes.png)

## Acceso API

Crea llaves para que un sistema de tu empresa (un SIEM, un tablero) lea los datos por la API. Cada llave dura hasta 90
días, puede limitarse a un dominio y **se muestra una sola vez**: cópiala al crearla. Se revoca cuando quieras.

![Llaves de API](img/52-admin-llaves.png)

## Integraciones: alertas a Microsoft Teams

Pega la URL de un flujo de Workflows de Teams y LowTide avisa al canal cuando aparece un hallazgo crítico o el riesgo
de un dominio pasa tu umbral. **Enviar prueba** manda una tarjeta para comprobarlo.

![Alertas a Teams](img/53-admin-teams.png)

## Bitácora

Todo lo importante queda registrado: entradas, altas de dominio, cambios de hallazgos, descargas, cambios de usuarios
y de pesos. La bitácora no se puede editar, y **Verificar** comprueba que nadie la alteró.

![Bitácora](img/54-admin-bitacora.png)

## Pesos del score

Cambia cuánto pesa cada categoría en el riesgo global y dónde empiezan los niveles medio, alto y crítico. Al guardar,
LowTide recalcula los scores y deja el cambio en la bitácora.

![Pesos del score](img/55-admin-pesos.png)
