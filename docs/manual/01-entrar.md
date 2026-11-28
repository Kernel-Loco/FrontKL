# 1. Entrar

1. Abre el portal y escribe tu correo y tu contraseña.
2. Marca **No soy un robot** y espera a que diga *Verificado* (tarda un par de segundos).
3. Pulsa **Iniciar sesión**.

![Pantalla de inicio de sesión](img/01-login.png)

4. Escribe el código de 6 dígitos de tu app autenticadora (Google Authenticator, Microsoft Authenticator, 1Password
   u otra) y pulsa **Verificar**. Cada código dura 30 segundos y sirve una sola vez.

![Verificación en dos pasos](img/02-mfa.png)

Entras al **Dashboard**: el riesgo de todos tus dominios, los hallazgos abiertos por categoría y los dominios con su
nivel.

![Dashboard](img/03-panel.png)

## Otras formas de entrar

- **Enlace por correo.** En la pantalla de inicio pulsa *Entrar con un enlace al correo*: llega un correo con un enlace de un
  solo uso que vence en 15 minutos. Si tienes la verificación en dos pasos activa, después del enlace te pide el
  código.
- **Passkey.** Si registraste una llave de acceso (huella, cara o una llave física) en **Mi perfil**, pulsa *Entrar
  con passkey*.
- **Olvidé mi contraseña.** Llega un enlace para poner una nueva (12 caracteres o más; las contraseñas comunes o que
  ya aparecieron en una filtración no se aceptan).

## Tu primera vez como Administrador

Un Administrador tiene que activar la verificación en dos pasos al entrar: el portal muestra un código QR para
escanearlo con tu app y luego pide el primer código. Sin eso no se abre la sesión.

## Seguridad de tu sesión

La sesión se cierra sola a los 15 minutos sin uso y a las 8 horas aunque la uses. Si un Administrador te da de baja
o te cambia el rol, tu sesión se cierra en ese momento.
