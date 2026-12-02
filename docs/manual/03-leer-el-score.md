# 3. Leer el score

En el **Dashboard** pulsa un dominio, o entra a **Reportes e histórico** y elige el dominio. La pestaña **Resumen**
explica su riesgo.

![Resumen del dominio](img/20-detalle.png)

## Riesgo global

El número de 0 a 100 es el riesgo: **más alto es más riesgo**. Tiene un nivel y una letra (A y B son riesgo bajo, C
medio, D alto y F crítico; no hay E):

| Riesgo | Nivel |
|---|---|
| 0 a 39 | Bajo |
| 40 a 59 | Medio |
| 60 a 79 | Alto |
| 80 a 100 | Crítico |

Un Administrador puede mover esos cortes para su organización en **Pesos del score**.

Si hay un hallazgo **crítico** abierto, el riesgo sube por lo menos a 60 aunque la suma diga menos: el recuadro debajo
del círculo lo explica («Subido a 60 por 1 hallazgo crítico vigente»).

## Riesgo por categoría

El global junta cuatro categorías, cada una con su peso:

- **Infraestructura:** certificados, servicios expuestos, software viejo, registro del dominio.
- **Identidad digital:** dominios parecidos para suplantarte, correos expuestos.
- **Configuración:** correo (SPF y DMARC), servidores, flujos de integración continua.
- **Fugas de datos:** brechas, secretos publicados, almacenamiento público.

Debajo de cada categoría están sus **subcategorías**, con cuántos hallazgos y cuántos puntos suma cada una.

## Indicadores clave de riesgo (KRI)

Arriba, cinco tarjetas para ver de un vistazo lo que más importa: Certificados, Exposición de servicios, Correo,
Suplantación y Reputación. Cada una dice cuántos hallazgos tiene y su severidad más alta.

## Cobertura parcial

Si una fuente falló, está apagada o tu carta no la autoriza, el portal lo dice: *Cobertura parcial*, con las reglas que
no se revisaron. **Sin hallazgos no es lo mismo que sin revisar**: una categoría sin cobertura puede tener problemas
que el escaneo no vio. El score y la letra de un escaneo parcial pueden estar incompletos.

## El histórico

La pestaña **Histórico** muestra el riesgo en el tiempo, la lista de escaneos con lo nuevo y lo resuelto en cada uno,
y **Comparar escaneos**: elige dos fechas para ver qué cambió por categoría y hallazgo por hallazgo.

![Histórico y comparación de escaneos](img/22-historico.png)
