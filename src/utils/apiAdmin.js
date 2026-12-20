// ================================================================
//  API PROFESOR  (backend PHP + MariaDB en XAMPP)
// ================================================================
import { request, descargarPdf, subirArchivo, descargarArchivo } from "./http";

export const apiAdmin = {
  // Login único (profesor, director o alumno): el servidor detecta el tipo y limita los intentos fallidos
  loginAuto: (usuario, clave) => request("login_auto", { usuario, clave }, "POST"),
  cambiarClave: (actual, nueva) => request("cambiar_clave", { actual, nueva }, "POST"),
  getConfig: (profesor) => request("get_config", { profesor }),
  getAlumnos: (salon, curso) => request("get_alumnos", { salon, curso }),
  getAlumnosPorSalon: () => request("get_alumnos_por_salon"),
  getNotasBim: (bimestre, salon, curso) => request("get_notas_bim", { bimestre, salon, curso }),
  getInforme: (bimestre, salon, alumno) => request("get_informe", { bimestre, salon, alumno }),
  guardarNotas: (bimestre, salon, curso, profesor, fecha, tipo, datos) =>
    request("guardar_notas", { bimestre, salon, curso, profesor, fecha, tipo, datos }, "POST"),
  editarNota: (bimestre, salon, curso, alumno, col_idx, nueva_nota) =>
    request("editar_nota", { bimestre, salon, curso, alumno, col_idx, nueva_nota }, "POST"),
  agregarAlumno: (alumno, salon, tutor) => request("agregar_alumno", { alumno, salon, tutor }, "POST"),
  detalleAlumno: (params) => request("detalle_alumno", params),
  getAlumnosInactivos: () => request("get_alumnos_inactivos"),
  editarAlumno: (datos) => request("editar_alumno", datos, "POST"),
  eliminarAlumno: (datos) => request("eliminar_alumno", datos, "POST"),
  restaurarAlumno: (datos) => request("restaurar_alumno", datos, "POST"),
  // Asistencia
  getAsistenciaDia: (salon, fecha) => request("get_asistencia_dia", { salon, fecha }),
  guardarAsistencia: (fecha, datos) => request("guardar_asistencia", { fecha, datos }, "POST"),
  // PDF generados por el backend
  pdfInforme: (bimestre, salon, alumno, observacion) => descargarPdf("pdf_informe", { bimestre, salon, alumno, observacion }, "Informe.pdf"),
  pdfRegistro: (bimestre, salon, curso) => descargarPdf("pdf_registro", { bimestre, salon, curso }, "Registro.pdf"),
  pdfAsistencia: (salon, fecha) => descargarPdf("pdf_asistencia", { salon, fecha }, "Asistencia.pdf"),
  // Documentos PDF por curso (persistentes en base de datos)
  listarDocumentos: (curso) => request("listar_documentos", curso ? { curso } : {}),
  subirDocumento: (curso, archivo) => {
    const fd = new FormData();
    fd.append("curso", curso);
    fd.append("archivo", archivo);
    return subirArchivo("subir_documento", fd);
  },
  descargarDocumento: (id, nombre) => descargarArchivo("descargar_documento", { id }, nombre || "documento.pdf"),
  eliminarDocumento: (id) => request("eliminar_documento", { id }, "POST"),
  // Agenda de tareas con alertas
  listarAgenda: () => request("agenda_listar"),
  crearTareaAgenda: (texto, fecha, prioridad) => request("agenda_crear", { texto, fecha, prioridad }, "POST"),
  alternarTareaAgenda: (id, completada) => request("agenda_alternar", { id, completada: completada ? 1 : 0 }, "POST"),
  eliminarTareaAgenda: (id) => request("agenda_eliminar", { id }, "POST"),
};
