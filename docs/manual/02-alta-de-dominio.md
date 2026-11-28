# 2. Dar de alta un dominio (Administrador)

LowTide solo revisa un dominio cuando tu organización lo autorizó por escrito y comprobó que lo controla. Son tres
pasos: la **carta de autorización**, el **registro TXT** y el **primer escaneo**.

## Paso 1. La carta de autorización

Entra a **Dominios y autorización**. En *Registrar dominio*, elige cómo llega la carta:

- **Subir carta firmada:** ya tienes el PDF firmado por quien puede autorizar (representante legal o apoderado).
- **Firmada en Mifiel:** subes la carta sin firmar y Mifiel invita por correo a quien firma, que firma con su
  e.firma. Cuando firme, la confirmas en *Cartas en firma*.

Llena el dominio, el nombre, cargo y correo de quien firma, la carta en PDF (hasta 5 MB) y las fechas de vigencia.
Marca **solo las actividades que autoriza la carta** (Anexo A): las fuentes de las actividades que no marques nunca
corren sobre ese dominio. Confirma que la carta está firmada y pulsa **Registrar carta**.

![Formulario de alta de dominio](img/11-alta-formulario.png)

> La plantilla de la carta, con el Anexo A de actividades, la da el equipo de LowTide. LowTide no revisa la firma del
> PDF: tú confirmas que la carta está firmada y autoriza ese dominio.

## Paso 2. El registro TXT

Al registrar la carta aparece el dominio en **Verificación TXT** como *Pendiente*, con un valor como
`cirdan-verification=8f3c2a91e7b4`:

1. Pulsa **Copiar**.
2. En el DNS de tu dominio (donde compraste el dominio o en tu proveedor de DNS), crea un registro **TXT** en la raíz
   del dominio con ese valor.
3. Vuelve al portal y pulsa **Verificar ahora**. Los cambios de DNS pueden tardar de minutos a unas horas.

Cuando pasa a *Verificado*, el dominio queda **Autorizado** en *Dominios registrados*. Deja el registro TXT publicado:
LowTide lo vuelve a revisar antes de cada escaneo, y si lo quitas, no escanea.

![Dominios registrados y verificación TXT](img/10-dominios.png)

## Paso 3. El primer escaneo

Desde el **Dashboard** pulsa **Nuevo escaneo**, o en el detalle del dominio, **Escanear ahora**. El escaneo corre en
segundo plano y tarda unos minutos: cuando termina, el dominio tiene su score y sus hallazgos.

Además, LowTide vuelve a escanear solo cada dominio autorizado con la frecuencia de tu plan. Los escaneos a mano
tienen un tope por dominio al día según el plan (el de demo permite uno).

## Cuándo deja de escanear

- La carta venció o se revocó: el dominio sale como *Vencido* y no se escanea ni se exporta hasta subir una nueva.
- El TXT ya no está publicado.

Para verificar el dominio en Have I Been Pwned (las fugas de datos), sigue la tarjeta *Cómo verificar el dominio en
HIBP* de la misma pantalla: es otra verificación, aparte del TXT de LowTide.
