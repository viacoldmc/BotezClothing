/* ==========================================================================
   CONFIGURACIÓN DE LA TIENDA  ·  edita SOLO este archivo para datos de marca,
   contacto, pedidos y pagos. Los datos de contacto que trae hoy son INVENTADOS
   para que la tienda se vea completa: reemplázalos por los reales antes de
   usarla con clientes.
   ========================================================================== */
window.STORE_CONFIG = {

  /* ---- MARCA -------------------------------------------------------------
     Nombre de la marca: aparece en el encabezado, la portada, el pie y el título
     de la pestaña. */
  brand: {
    name: "Botez",                          // nombre de la marca
    footerNote: "",                         // opcional: dirección, horario, etc.
    aiNotice: "Contenido ilustrativo hecho con IA"   // etiqueta pequeña al final de la página; "" = sin etiqueta
  },

  /* ---- MONEDA -----------------------------------------------------------
     Confirma la moneda real de tus precios (código ISO 4217). */
  currency: { code: "MXN", locale: "es-MX" },

  /* ---- CONTACTO ---------------------------------------------------------
     Valores INVENTADOS (no existen): el número no corresponde a ninguna línea
     y el correo usa el dominio reservado .example. Reemplázalos por los tuyos.
     Con "" ese canal no se muestra.
       whatsapp  → solo dígitos con código de país, ej. "5215512345678"
       email     → "hola@tudominio.com"
       instagram → "https://instagram.com/tu_cuenta"                      */
  contact: {
    whatsapp: "5215500000000", // inventado: reemplázalo por tu número real
    email: "hola@botez.example", // inventado: reemplázalo por tu correo real
    instagram: "",           // opcional: no se inventó para no apuntar a una cuenta real
    messages: {
      question: "Hola, tengo una duda sobre sus prendas.",
      order: "Hola, quiero hacer un pedido."
    }
  },

  /* ---- PEDIDOS ----------------------------------------------------------
     A dónde lleva el botón «Hacer pedido» (esquina superior y pie de página).
       "whatsapp" → usa contact.whatsapp (abre un chat con mensaje listo)
       "url"      → abre orders.url (formulario, Instagram DM, otra tienda…)
       "email"    → usa contact.email                                      */
  orders: {
    mode: "whatsapp",
    url: ""                  // solo si mode === "url"
  },

  /* ---- MÉTODOS DE PAGO --------------------------------------------------
     Vacío = la ventana de compra explica que el pago se coordina al confirmar
     el pedido (no se cobra en línea). NO se inventaron cuentas ni pasarelas.
     Cada método puede ser de un tipo:

       { id: "transferencia", label: "Transferencia bancaria",
         description: "Datos para transferir…", type: "info",
         details: "Banco · CLABE · titular (los escribes tú)" }

       { id: "link", label: "Pagar con tarjeta", type: "link",
         description: "Te llevamos a la pasarela segura.",
         url: "https://TU-LINK-DE-PAGO" }              // enlace de pago real

       { id: "custom", label: "Pasarela X", type: "custom",
         description: "…",
         handler(order) { aquí llamas a tu integración real } }

     `order` = { lines:[{name,size,color,qty,unitPrice}], subtotal, currency }.
     Mientras no exista una integración real, NO se procesa ningún pago.     */
  payments: []
};
