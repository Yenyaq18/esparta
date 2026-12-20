// ================================================================
//  API DIRECTOR  (backend PHP + MariaDB en XAMPP)
// ================================================================
import { request, subirArchivo, descargarArchivo } from "./http";

export const apiDirector = {
  resumen: () => request("dir_resumen"),
  promedios: () => request("dir_promedios"),
  bimestres: () => request("dir_bimestres"),
  setBimestre: (nombre, habilitado) => request("set_bimestre", { nombre, habilitado: habilitado ? 1 : 0 }, "POST"),
  aulas: () => request("dir_aulas"),
  profesores: () => request("dir_profesores"),
  cursos: () => request("dir_cursos"),
  guardarCurso: (curso_id, horas, area, profesor_id) =>
    request("dir_guardar_curso", { curso_id, horas, area, profesor_id }, "POST"),
  agregarProfesor: (datos) => request("dir_agregar_profesor", datos, "POST"),
  editarProfesor: (datos) => request("dir_editar_profesor", datos, "POST"),
  eliminarProfesor: (profesor_id) => request("dir_eliminar_profesor", { profesor_id }, "POST"),
  restaurarProfesor: (profesor_id) => request("dir_restaurar_profesor", { profesor_id }, "POST"),
  profesorCurso: (profesor_id, curso, accion) => request("dir_prof_curso", { profesor_id, curso, accion }, "POST"),
  // Copias de seguridad
  listarCopias: () => request("dir_copias_listar"),
  crearCopia: (etiqueta) => request("dir_copia_crear", { etiqueta }, "POST"),
  descargarCopia: (id = "actual", formato = "json") =>
    descargarArchivo("dir_copia_descargar", { id, formato }, `backup_academia.${formato}`),
  restaurarCopiaGuardada: (id) => request("dir_copia_restaurar", { id }, "POST"),
  restaurarCopiaArchivo: (archivo) => {
    const fd = new FormData();
    fd.append("archivo", archivo);
    return subirArchivo("dir_copia_restaurar", fd);
  },
  eliminarCopia: (id) => request("dir_copia_eliminar", { id }, "POST"),
  iniciarNuevoAnio: (limpiar_documentos = false) =>
    request("dir_nuevo_anio", { limpiar_documentos: limpiar_documentos ? 1 : 0 }, "POST"),
  consultarCopia: (id = "anterior") => request("dir_copia_consultar", { id }),
  descargarDocDeCopia: (id, doc_id, nombre) =>
    descargarArchivo("dir_copia_descargar_doc", { id, doc_id }, nombre || "documento.pdf"),
  agregarAlumno: (alumno, salon, tutor) => request("agregar_alumno", { alumno, salon, tutor }, "POST"),
};
