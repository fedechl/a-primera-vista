# T43 · Reservas propias (etapa 1)

Reemplazo de Agora para el **Diagnóstico** y el **Encuentro a medida**. Página: `leeraprimeravista.com/reservar/?p=diagnostico` o `?p=encuentro-a-medida`.

## Cómo funciona

1. La página pide los horarios libres a `/api/turnos`. Salen del calendario **«APV · Disponibilidad»** (los bloques «Disponible» que Fede marca semana a semana; arranca con los mismos horarios que tenía Agora, repetidos cada semana), cada 60 min y con 24 h de anticipación, menos lo ocupado en los demás calendarios de Fede, los feriados y media hora de traslado alrededor de los eventos con dirección. Vacaciones: un evento de día completo marcado como ocupado, o borrar esos bloques.
2. Al reservar, `/api/reservar` retiene el turno en el calendario («⏳ Pendiente de pago»).
   - **Tarjeta:** pago en Mercado Pago (1 pago). Al aprobarse, `/api/mp` confirma solo. El turno retenido dura 40 min.
   - **Transferencia** (8 % de descuento): el músico recibe el alias por mail; a Fede le llega un mail con el botón «confirmar la reserva», que toca al ver el comprobante. El turno retenido dura hasta 24 h.
3. Al confirmar: el evento pasa a rojo con el Zoom, el músico recibe la invitación y un mail, la venta se carga sola en 02 · Métricas › Ventas (Cargó = Web, Monto = neto) y a Muse le llega el aviso para la ficha.
4. El músico puede mover su encuentro desde el mail (`/reservar/?id=…&mover=1`): con 24 h de aviso y hasta 2 veces.
5. Cada 10 minutos, Apps Script libera los turnos retenidos que no se pagaron. Cada hora manda el recordatorio de las 24 h.

Precios y horarios: `api/_lib.js` (y los textos de `reservar/index.html`). Si cambian en 05 · Precios y reglas, se cambian en los dos.

Versión publicada del Apps Script: 18 (08/12/2026: T44, acción `lamina` y archivo `Lamina.gs`; 23/11/2026: los feriados no muestran el bloque «Disponible»; 21/11/2026: el mail de confirmación del Kit lleva el formulario P03; clave antes de la configuración; crédito del Diagnóstico desde el Diagnóstico; mail «Venta web» alineado con Muse; Niveles 2 y 3 por Fichas recién con el encuentro 8; post-audición: «te escribo para dejarla agendada»; crédito nombrado según su origen; la reserva guardada en el calendario nunca pasa de 1.000 caracteres; tope de 2 reservas sin pagar por mail o WhatsApp; acceso a Niveles 2 y 3 por mail).

## Variables de entorno en Vercel

| Variable | Qué es |
| --- | --- |
| `GAS_URL` | URL de la aplicación web de Apps Script (termina en `/exec`) |
| `GAS_SECRET` | La clave que deja `instalar()` en el registro de Apps Script |
| `MP_ACCESS_TOKEN` | Access token de producción de Mercado Pago |
| `ZOOM_URL` | Link de la sala fija de Zoom |
| `TRANSFER_ALIAS`, `TRANSFER_CBU`, `TRANSFER_TITULAR`, `TRANSFER_CBU_ETIQUETA` | Datos para transferir (la etiqueta es «CBU» o «CVU») |
| `AVISOS_EMAIL` | Mail de Fede para los avisos |
| `MUSE_EMAIL` | Casilla de AgentMail de Muse |
| `VENTAS_SHEET_ID` | ID de 02 · Métricas de impacto |
| `SITE_URL` | `https://leeraprimeravista.com` (opcional) |

Sin `GAS_URL` la página anda en **modo prueba**: muestra horarios de muestra y no cobra ni agenda.

## Apps Script (una sola vez)

1. script.google.com › Proyecto nuevo «APV · Reservas», con la cuenta de Fede.
2. Pegar `Reservas.gs` y, en un archivo aparte del mismo proyecto, `Lamina.gs`. En Configuración del proyecto, tildar «Mostrar appsscript.json» y pegar `appsscript.json`.
3. Correr `instalar()` y aceptar los permisos. Crea el calendario «APV · Disponibilidad» y los activadores. Copiar del registro la clave (`GAS_SECRET`).
4. Implementar › Nueva implementación › Aplicación web (Ejecutar como: yo · Acceso: cualquier persona). Copiar la URL (`GAS_URL`).

## T44 · Lámina «Las alteraciones son lugares» (08/12/2026)

Página: `leeraprimeravista.com/alteraciones` (`alteraciones/index.html`). Pide el nombre y después el mail, de a una pregunta.

1. La página le pega a `/api/alteraciones` y Vercel a la misma aplicación web de Apps Script (acción `lamina`, en `Lamina.gs`), con la misma clave. No usa variables nuevas.
2. Cada pedido es una fila en 02 · Métricas de impacto › **«Captación · Lámina alteraciones»** (Fecha, Nombre, Mail, Origen, Mail enviado) y dispara **una sola vez** el mail de entrega, desde la cuenta de Fede, con la lámina en PDF adjunta. No es una secuencia: no sale nada más después. Las respuestas le llegan a Fede.
3. El asunto, el texto del mail y la lámina están aprobados por Fede (08/12/2026) y viven en `Lamina.gs` (el PDF, en base64, al final del archivo). No se cambian sin su OK. Si cambian, se publica una versión nueva del Apps Script.
4. Cuidados: el mismo mail no vuelve a pedirla en 10 minutos; un campo trampa frena los envíos automáticos; y la lámina deja siempre 30 mails del cupo diario de la cuenta (100) para las reservas. Si el cupo del día se agota, el pedido queda con «Mail enviado» vacío, la página avisa que llega en las próximas horas y `limpiar()` lo manda solo, una vez, cuando vuelve a haber cupo.
