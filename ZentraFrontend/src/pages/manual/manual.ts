/** The user manual. The screen and the PDF (scripts/manual-pdf.mjs) read this same text. */
export interface ManualSection { id: string; title: string; intro?: string; steps?: string[]; notes?: string[]; image?: string }

export const MANUAL: ManualSection[] = [
  {
    id: 'idea', title: 'Cómo funciona Zentra', image: 'inicio',
    intro: 'Al empezar el mes repartes tu plata en sobres: comida, transporte, arriendo. Cada gasto sale de un sobre. Zentra te dice cuánto puedes gastar hoy sin quedarte corto antes de fin de mes.',
    notes: [
      'Todo se guarda en tu teléfono. Zentra no usa internet, no tiene cuenta ni contraseña y no se conecta con tu banco.',
      'Zentra no mueve plata: solo lleva las cuentas.',
    ],
  },
  {
    id: 'empezar', title: 'Empezar',
    steps: [
      'Abre Zentra y toca «Crear presupuesto».',
      'Anota lo que esperas recibir este mes en «Ingresos».',
      'Crea un sobre por cada tipo de gasto y ponle el dinero del mes.',
      'En Ajustes → Catálogos → Cuentas, toca + y agrega tus cuentas: Nequi, Nu, efectivo. Escribe cuánto tienes hoy en cada una.',
    ],
    notes: ['Deja algo en «Sin asignar» si todavía no sabes en qué lo vas a gastar.'],
  },
  {
    id: 'hoy', title: 'Cuánto puedes gastar hoy',
    intro: 'El número grande del inicio reparte lo que queda en tus sobres entre los días que faltan del mes. Si hoy gastas menos, mañana sube. Si te pasas, baja.',
    notes: ['Los gastos fijos que faltan por pagar no cuentan como plata disponible, porque ya están apartados.'],
  },
  {
    id: 'gasto', title: 'Registrar un gasto', image: 'nuevo-gasto',
    steps: ['Toca el botón + de la barra de abajo.', 'Escribe el monto y elige el sobre.', 'Guarda.'],
    notes: ['Si el sobre no alcanza, Zentra te propone pasar dinero desde otro. Ningún sobre queda en negativo.'],
  },
  {
    id: 'comprobantes', title: 'Usar un comprobante', image: 'comprobante',
    intro: 'Zentra lee la foto o el PDF que te da el banco y llena el gasto por ti.',
    steps: [
      'En la app del banco, abre el comprobante, toca «Compartir» y elige «Registrar en Zentra». También puedes tomarle una captura y subirla desde Movimientos → Comprobantes.',
      'Compara el monto, la persona, la fecha y la hora con tu comprobante, y corrige lo que haga falta.',
      'Escribe el motivo si quieres recordarlo y elige el sobre.',
      'Toca «Guardar gasto».',
    ],
    notes: [
      'La foto no se guarda. Solo quedan la persona, la fecha, la hora, el motivo y el monto.',
      'La próxima vez que le envíes a la misma persona, Zentra elige el sobre que usaste. Puedes cambiarlo.',
      'Si ese pago ya estaba registrado, Zentra te avisa para que no lo cuentes dos veces.',
    ],
  },
  {
    id: 'captura', title: 'Captura automática de pagos',
    intro: 'Si tu banco muestra una notificación cuando pagas, Zentra puede leerla y registrar el gasto solo.',
    steps: [
      'Entra a Ajustes → Captura de pagos y toca «Dar permiso». Activa Zentra en la lista.',
      'Toca «Abrir ficha de la app» y en Batería elige «Sin restricciones».',
      'En Xiaomi y POCO, activa también «Inicio automático».',
    ],
    notes: [
      'Si el banco no muestra notificación, no hay nada que leer. En ese caso usa el comprobante o el botón +.',
      'Un comercio nuevo queda en Movimientos → Por clasificar. Al elegirle un sobre, los siguientes pagos ahí se registran solos.',
      'Los avisos de otras apps se descartan en el teléfono.',
    ],
  },
  {
    id: 'corregir', title: 'Corregir o borrar', image: 'editar',
    steps: [
      'Un gasto: tócalo en Movimientos y elige «Editar» o «Eliminar gasto».',
      'Un ingreso: Presupuesto → Ingresos, y toca su nombre.',
      'Un sobre: tócalo y elige «Editar sobre». También puedes quitarlo de este mes.',
      'Cuentas, categorías y comercios: Ajustes → Catálogos, y toca el que quieras cambiar.',
    ],
    notes: ['Para borrar hay que tocar dos veces. Lo borrado no se puede recuperar, salvo desde una copia de seguridad.'],
  },
  {
    id: 'mes', title: 'Mes nuevo y meses anteriores', image: 'mes-nuevo',
    intro: 'Cuando empieza un mes, los sobres están en blanco. Toca «Usar los de diciembre» (o el mes que haya terminado) para copiar los mismos sobres e ingresos, y luego ajusta lo que cambie.',
    notes: ['En Movimientos, Comprobantes y Reporte puedes elegir el mes que quieres ver.', 'Lo que sobra en un sobre no pasa al mes siguiente.'],
  },
  {
    id: 'fijos', title: 'Gastos fijos', image: 'fijos',
    intro: 'Son los que pagas todos los meses: arriendo, internet, Netflix. Zentra aparta esa plata del sobre para que no la gastes por error.',
    steps: ['En el inicio, toca «Gastos fijos» y agrega cada uno con su monto, el día que vence y su sobre.', 'Cuando lo pagues, tócalo y elige «Ya lo pagué».'],
    notes: ['Si registras un pago con el mismo monto y del mismo sobre, Zentra lo marca como pagado. Si no era ese, ábrelo y toca «Ese pago no era este gasto».'],
  },
  {
    id: 'reporte', title: 'Reporte del mes', image: 'reporte',
    intro: 'En el inicio, toca «Ver el reporte del mes». Muestra en qué se fue la plata, a quién le pagaste y cuánto cambió frente al mes anterior.',
    notes: ['«Guardar PDF» y «Guardar Excel» crean un archivo con todos los movimientos del mes.', 'Mientras el mes no termina, se compara con los mismos días del mes anterior.'],
  },
  {
    id: 'deben', title: 'Me deben', image: 'deben',
    steps: ['En el inicio, toca «Me deben» y anota a quién le prestaste, cuánto y, si quieres, para cuándo.', 'Cuando te pague, toca su nombre y guarda el pago, completo o una parte.'],
    notes: ['Los préstamos no cambian tus sobres ni cuentan como gasto.'],
  },
  {
    id: 'deudas', title: 'Deudas y metas',
    intro: 'En Ajustes → Deudas y metas llevas lo que debes, cuota por cuota, y lo que estás ahorrando. Las cuotas y el ahorro del mes se apartan de tus ingresos antes de repartir los sobres.',
    notes: ['Ajustes → Simulador de compras compara pagar de contado o a cuotas.'],
  },
  {
    id: 'semana', title: 'Tu semana',
    intro: 'En Semana anotas lo que vas a hacer y cuánto te va a costar. Zentra aparta esa plata del sobre. Al completar la actividad, el gasto queda registrado.',
  },
  {
    id: 'recordatorios', title: 'Recordatorios',
    intro: 'En Ajustes → Recordatorios eliges de qué quieres que te avise: gastos fijos, cuotas, sobres casi vacíos, lo que te deben y la copia de seguridad.',
    notes: ['Los avisos nunca muestran montos.', 'Pueden llegar hasta una hora después de la que elijas.', 'En Xiaomi y POCO activa «Inicio automático»; sin eso el teléfono puede no mostrarlos.'],
  },
  {
    id: 'huella', title: 'Bloqueo con huella',
    intro: 'Actívalo en Ajustes → «Bloquear con huella». Zentra pide la huella, el rostro o la clave del teléfono al abrir, y también si pasas más de un minuto en otra app.',
    notes: ['Con el bloqueo activo no se pueden tomar capturas de pantalla de Zentra.', 'El widget sigue mostrando cuánto puedes gastar hoy. Si no quieres que se vea, no lo pongas.'],
  },
  {
    id: 'widget', title: 'Widget en la pantalla de inicio',
    steps: ['Deja presionado un espacio vacío de la pantalla de inicio del teléfono.', 'Toca «Widgets», busca Zentra y arrástralo.'],
    notes: ['Muestra lo que puedes gastar hoy. El + abre Zentra para registrar un gasto.', 'Los pagos capturados con Zentra cerrada se descuentan cuando la abres.'],
  },
  {
    id: 'copia', title: 'Copia de seguridad',
    intro: 'Tus datos solo están en tu teléfono. Si lo pierdes o desinstalas Zentra sin tener una copia, no hay forma de recuperarlos.',
    steps: ['Entra a Ajustes → Copia de seguridad y toca «Guardar una copia».', 'Elige dónde guardarla. Lo mejor es un lugar fuera del teléfono, como Google Drive.', 'Para recuperarla, toca «Restaurar una copia» y elige el archivo.'],
    notes: ['El archivo no tiene contraseña: guárdalo en un lugar privado.', 'Restaurar reemplaza todo lo que haya en Zentra.', 'Para actualizar Zentra, instala la versión nueva encima. No la desinstales.'],
  },
  {
    id: 'problemas', title: 'Si algo no sale bien',
    notes: [
      'Pagué y no apareció: mira en Movimientos → Por clasificar. Si no está, tu banco no mostró notificación o falta el permiso de Captura de pagos.',
      'El interruptor del permiso sale gris: abre la ficha de Zentra en los ajustes del teléfono, toca ⋮ y elige «Permitir ajustes restringidos».',
      'El comprobante se leyó mal: usa una captura completa y nítida, y corrige el dato antes de guardar.',
      'No llegan los recordatorios: revisa las notificaciones de Zentra, el «Inicio automático» y la batería «Sin restricciones».',
      'El saldo de una cuenta no coincide: ábrela en Ajustes → Catálogos y escribe cuánto tienes hoy.',
    ],
  },
]
