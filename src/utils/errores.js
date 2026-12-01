// Error con código HTTP. Los servicios lo lanzan y el controlador lo
// convierte en la respuesta: { success: false, codigo, message }.
export class ErrorApi extends Error {
  constructor(status, codigo, mensaje, extra = {}) {
    super(mensaje);
    this.status = status;
    this.codigo = codigo;
    this.extra = extra;
  }
}

export const sendError = (error, resp) => {
  if (error instanceof ErrorApi) {
    return resp.status(error.status).json({
      success: false,
      codigo: error.codigo,
      message: error.message,
      ...error.extra
    });
  }
  console.log(error);
  return resp.status(500).json({ success: false, codigo: 'ERROR_SERVIDOR', message: 'Ocurrió un error en el servidor.' });
}
