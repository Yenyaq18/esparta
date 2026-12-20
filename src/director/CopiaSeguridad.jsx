import { useEffect, useRef, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  IconButton,
  Snackbar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import BackupRoundedIcon from "@mui/icons-material/BackupRounded";
import CloudDownloadRoundedIcon from "@mui/icons-material/CloudDownloadRounded";
import RestoreRoundedIcon from "@mui/icons-material/RestoreRounded";
import UploadFileRoundedIcon from "@mui/icons-material/UploadFileRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import StorageRoundedIcon from "@mui/icons-material/StorageRounded";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";
import DataObjectRoundedIcon from "@mui/icons-material/DataObjectRounded";
import CodeRoundedIcon from "@mui/icons-material/CodeRounded";
import EventRepeatRoundedIcon from "@mui/icons-material/EventRepeatRounded";

import { apiDirector } from "../utils/apiDirector";

const formatearBytes = (bytes) => {
  const n = Number(bytes || 0);
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
};

const formatearFecha = (iso) => {
  if (!iso) return "—";
  const [fecha, hora] = String(iso).split(" ");
  const f = fecha ? fecha.split("-").reverse().join("/") : "";
  return hora ? `${f} · ${hora.slice(0, 5)}` : f;
};

const CARD_SX = {
  borderRadius: "16px",
  backgroundColor: "#FFFFFF",
  border: "1px solid #E2E8F0",
  boxShadow: "0px 4px 20px rgba(0, 0, 0, 0.03)",
  p: 2.5,
};

export default function CopiaSeguridad() {
  const [copias, setCopias] = useState([]);
  const [estadisticas, setEstadisticas] = useState(null);
  const [loading, setLoading] = useState(true);
  const [procesando, setProcesando] = useState(false);
  const [etiqueta, setEtiqueta] = useState("");
  const [toast, setToast] = useState({ open: false, texto: "", tipo: "success" });

  // Diálogo de confirmación para restaurar, eliminar o iniciar nuevo año
  const [confirmacion, setConfirmacion] = useState(null); // { tipo: 'restaurar_id'|'restaurar_archivo'|'eliminar'|'nuevo_anio', copia?, archivo? }
  const [limpiarDocsNuevoAnio, setLimpiarDocsNuevoAnio] = useState(false);
  const fileInputRef = useRef(null);

  const notificar = (texto, tipo = "success") => setToast({ open: true, texto, tipo });

  const cargar = () => {
    setLoading(true);
    return apiDirector
      .listarCopias()
      .then((res) => {
        setCopias(res.copias || []);
        setEstadisticas(res.estadisticas || null);
      })
      .catch((err) => notificar(err.message || "Error al cargar copias de seguridad.", "error"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    cargar();
  }, []);

  const handleCrearCopia = async (e) => {
    e.preventDefault();
    setProcesando(true);
    try {
      const res = await apiDirector.crearCopia(etiqueta.trim());
      setEtiqueta("");
      notificar(res.mensaje || "Copia de seguridad creada.", "success");
      await cargar();
    } catch (err) {
      notificar(err.message || "No se pudo crear la copia de seguridad.", "error");
    } finally {
      setProcesando(false);
    }
  };

  const handleDescargar = async (id, formato) => {
    try {
      await apiDirector.descargarCopia(id, formato);
    } catch (err) {
      notificar(err.message || "No se pudo descargar el respaldo.", "error");
    }
  };

  const handleSeleccionarArchivo = (e) => {
    const archivo = e.target.files?.[0];
    if (!archivo) return;
    setConfirmacion({ tipo: "restaurar_archivo", archivo });
    e.target.value = "";
  };

  const ejecutarConfirmacion = async () => {
    if (!confirmacion) return;
    const accion = confirmacion;
    setConfirmacion(null);
    setProcesando(true);
    try {
      let res;
      if (accion.tipo === "restaurar_id") {
        res = await apiDirector.restaurarCopiaGuardada(accion.copia.id);
      } else if (accion.tipo === "restaurar_archivo") {
        res = await apiDirector.restaurarCopiaArchivo(accion.archivo);
      } else if (accion.tipo === "eliminar") {
        res = await apiDirector.eliminarCopia(accion.copia.id);
      } else if (accion.tipo === "nuevo_anio") {
        res = await apiDirector.iniciarNuevoAnio(limpiarDocsNuevoAnio);
      }
      notificar(res?.mensaje || "Operación completada.", "success");
      await cargar();
    } catch (err) {
      notificar(err.message || "No se pudo completar la operación.", "error");
    } finally {
      setProcesando(false);
    }
  };

  const itemsResumen = estadisticas
    ? [
        { label: "Alumnos", valor: estadisticas.alumnos },
        { label: "Profesores", valor: estadisticas.profesores },
        { label: "Cursos", valor: estadisticas.cursos },
        { label: "Evaluaciones", valor: estadisticas.evaluaciones },
        { label: "Notas", valor: estadisticas.notas },
        { label: "Asistencias", valor: estadisticas.asistencia },
        { label: "Documentos PDF", valor: estadisticas.documentos_curso },
      ]
    : [];

  return (
    <Box sx={{ maxWidth: 1300, mx: "auto", px: { xs: 2, md: 4 }, py: { xs: 3, md: 4 } }}>
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,.gz,application/json"
        onChange={handleSeleccionarArchivo}
        style={{ display: "none" }}
      />

      {/* Encabezado */}
      <Box sx={{ mb: 3.5 }}>
        <Chip
          label="Respaldo del Sistema"
          size="small"
          sx={{
            backgroundColor: "rgba(37, 99, 235, 0.1)",
            color: "#2563EB",
            fontWeight: 800,
            fontSize: "0.75rem",
            mb: 1,
          }}
        />
        <Typography
          component="h1"
          sx={{
            color: "#0F172A",
            fontSize: { xs: "1.7rem", md: "2.3rem" },
            fontWeight: 800,
            letterSpacing: "-0.02em",
          }}
        >
          Copia de seguridad y restauración
        </Typography>
        <Typography sx={{ color: "#64748B", fontSize: "0.95rem", mt: 0.5 }}>
          Protege la información académica (alumnos, notas, asistencias, cursos y documentos PDF) creando respaldos descargables y puntos de restauración.
        </Typography>
      </Box>

      {/* Resumen de datos actuales en producción */}
      {itemsResumen.length > 0 && (
        <Box sx={{ ...CARD_SX, mb: 3 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
            <StorageRoundedIcon sx={{ color: "#2563EB", fontSize: 20 }} />
            <Typography sx={{ fontWeight: 800, color: "#0F172A", fontSize: "0.95rem" }}>
              Estado actual en base de datos
            </Typography>
          </Box>
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "repeat(2, 1fr)", sm: "repeat(4, 1fr)", lg: "repeat(7, 1fr)" }, gap: 1.5 }}>
            {itemsResumen.map((it) => (
              <Box
                key={it.label}
                sx={{
                  p: 1.5,
                  borderRadius: "12px",
                  backgroundColor: "#F8FAFC",
                  border: "1px solid #E2E8F0",
                }}
              >
                <Typography sx={{ fontSize: "0.72rem", fontWeight: 700, color: "#64748B", textTransform: "uppercase" }}>
                  {it.label}
                </Typography>
                <Typography sx={{ fontSize: "1.3rem", fontWeight: 800, color: "#0F172A", mt: 0.3 }}>
                  {it.valor}
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>
      )}

      {/* Acciones principales */}
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", lg: "repeat(3, 1fr)" }, gap: 2.5, mb: 3 }}>
        {/* 1. Crear snapshot en el sistema */}
        <Box component="form" onSubmit={handleCrearCopia} sx={{ ...CARD_SX, display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 2 }}>
          <Box>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
              <BackupRoundedIcon sx={{ color: "#0F766E" }} />
              <Typography sx={{ fontWeight: 800, color: "#0F172A", fontSize: "1.02rem" }}>
                Guardar punto de respaldo
              </Typography>
            </Box>
            <Typography sx={{ color: "#64748B", fontSize: "0.84rem", mb: 2 }}>
              Crea una copia comprimida dentro de la base de datos para restaurarla en cualquier momento.
            </Typography>
            <TextField
              fullWidth
              size="small"
              label="Nombre o etiqueta (opcional)"
              placeholder="Ej: Cierre Bimestre II"
              value={etiqueta}
              onChange={(e) => setEtiqueta(e.target.value)}
              disabled={procesando}
            />
          </Box>
          <Button
            type="submit"
            variant="contained"
            disabled={procesando}
            startIcon={procesando ? <CircularProgress size={16} color="inherit" /> : <BackupRoundedIcon />}
            sx={{
              backgroundColor: "#0F766E",
              textTransform: "none",
              fontWeight: 700,
              borderRadius: "10px",
              py: 1.1,
              "&:hover": { backgroundColor: "#0D6B65" },
            }}
          >
            {procesando ? "Procesando..." : "Crear copia de seguridad"}
          </Button>
        </Box>

        {/* 2. Descarga directa al equipo */}
        <Box sx={{ ...CARD_SX, display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 2 }}>
          <Box>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
              <CloudDownloadRoundedIcon sx={{ color: "#2563EB" }} />
              <Typography sx={{ fontWeight: 800, color: "#0F172A", fontSize: "1.02rem" }}>
                Descargar respaldo actual
              </Typography>
            </Box>
            <Typography sx={{ color: "#64748B", fontSize: "0.84rem" }}>
              Descarga una copia externa de toda la información actual a tu computadora en formato JSON (restaurable) o SQL.
            </Typography>
          </Box>
          <Box sx={{ display: "flex", gap: 1.2, flexWrap: "wrap" }}>
            <Button
              variant="contained"
              disabled={procesando}
              startIcon={<DataObjectRoundedIcon />}
              onClick={() => handleDescargar("actual", "json")}
              sx={{
                flex: 1,
                backgroundColor: "#2563EB",
                textTransform: "none",
                fontWeight: 700,
                borderRadius: "10px",
                py: 1.1,
              }}
            >
              Descargar .JSON
            </Button>
            <Button
              variant="outlined"
              disabled={procesando}
              startIcon={<CodeRoundedIcon />}
              onClick={() => handleDescargar("actual", "sql")}
              sx={{
                flex: 1,
                borderColor: "#CBD5E1",
                color: "#0F172A",
                textTransform: "none",
                fontWeight: 700,
                borderRadius: "10px",
                py: 1.1,
              }}
            >
              Descargar .SQL
            </Button>
          </Box>
        </Box>

        {/* 3. Restaurar desde archivo */}
        <Box sx={{ ...CARD_SX, display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 2 }}>
          <Box>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
              <UploadFileRoundedIcon sx={{ color: "#B45309" }} />
              <Typography sx={{ fontWeight: 800, color: "#0F172A", fontSize: "1.02rem" }}>
                Restaurar desde archivo
              </Typography>
            </Box>
            <Typography sx={{ color: "#64748B", fontSize: "0.84rem" }}>
              Carga un archivo <strong>.json</strong> exportado previamente. Antes de restaurar, el sistema guarda automáticamente un respaldo de seguridad del estado actual.
            </Typography>
          </Box>
          <Button
            variant="outlined"
            disabled={procesando}
            startIcon={<RestoreRoundedIcon />}
            onClick={() => fileInputRef.current?.click()}
            sx={{
              borderColor: "#F59E0B",
              color: "#B45309",
              textTransform: "none",
              fontWeight: 700,
              borderRadius: "10px",
              py: 1.1,
              "&:hover": { borderColor: "#D97706", backgroundColor: "#FFFBEB" },
            }}
          >
            Seleccionar archivo .JSON
          </Button>
        </Box>
      </Box>

      {/* Iniciar nuevo año académico */}
      <Box sx={{ ...CARD_SX, mb: 3, display: "flex", flexDirection: { xs: "column", md: "row" }, justifyContent: "space-between", alignItems: { xs: "flex-start", md: "center" }, gap: 2, borderColor: "#CBD5E1" }}>
        <Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.5 }}>
            <EventRepeatRoundedIcon sx={{ color: "#7C3AED" }} />
            <Typography sx={{ fontWeight: 800, color: "#0F172A", fontSize: "1.02rem" }}>
              Iniciar nuevo año académico
            </Typography>
          </Box>
          <Typography sx={{ color: "#64748B", fontSize: "0.85rem" }}>
            Conserva a todos los <strong>alumnos, profesores, cursos, salones y credenciales</strong>, mientras limpia las notas, evaluaciones y asistencias del ciclo anterior (guardando primero una copia de seguridad automática).
          </Typography>
        </Box>
        <Button
          variant="outlined"
          disabled={procesando}
          startIcon={<EventRepeatRoundedIcon />}
          onClick={() => {
            setLimpiarDocsNuevoAnio(false);
            setConfirmacion({ tipo: "nuevo_anio" });
          }}
          sx={{
            flexShrink: 0,
            borderColor: "#7C3AED",
            color: "#7C3AED",
            textTransform: "none",
            fontWeight: 700,
            borderRadius: "10px",
            px: 2.5,
            py: 1.1,
            "&:hover": { borderColor: "#6D28D9", backgroundColor: "#F5F3FF" },
          }}
        >
          Reiniciar para nuevo año
        </Button>
      </Box>

      {/* Historial de copias guardadas */}
      <Box sx={CARD_SX}>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2, flexWrap: "wrap", gap: 1 }}>
          <Typography sx={{ fontWeight: 800, color: "#0F172A", fontSize: "1.05rem" }}>
            Historial de copias guardadas ({copias.length})
          </Typography>
        </Box>

        {loading ? (
          <Box sx={{ py: 5, textAlign: "center" }}>
            <CircularProgress size={28} />
            <Typography sx={{ color: "#64748B", fontSize: "0.85rem", mt: 1 }}>
              Cargando historial de copias de seguridad...
            </Typography>
          </Box>
        ) : copias.length === 0 ? (
          <Box sx={{ py: 5, textAlign: "center", backgroundColor: "#F8FAFC", borderRadius: "12px", border: "1px dashed #CBD5E1" }}>
            <Typography sx={{ color: "#475569", fontWeight: 700 }}>
              Aún no hay copias de seguridad guardadas
            </Typography>
            <Typography sx={{ color: "#94A3B8", fontSize: "0.85rem", mt: 0.5 }}>
              Usa &quot;Crear copia de seguridad&quot; arriba para guardar tu primer punto de restauración.
            </Typography>
          </Box>
        ) : (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow sx={{ "& th": { fontWeight: 800, color: "#475569", fontSize: "0.75rem", textTransform: "uppercase", borderBottom: "2px solid #E2E8F0" } }}>
                  <TableCell>Etiqueta</TableCell>
                  <TableCell>Tipo</TableCell>
                  <TableCell>Fecha y hora</TableCell>
                  <TableCell>Creado por</TableCell>
                  <TableCell align="right">Registros</TableCell>
                  <TableCell align="right">Tamaño</TableCell>
                  <TableCell align="right">Acciones</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {copias.map((c) => (
                  <TableRow key={c.id} hover>
                    <TableCell sx={{ fontWeight: 700, color: "#0F172A" }}>{c.etiqueta}</TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        label={c.tipo === "pre_restauracion" ? "Automática" : "Manual"}
                        sx={{
                          fontWeight: 700,
                          fontSize: "0.7rem",
                          backgroundColor: c.tipo === "pre_restauracion" ? "#FEF3C7" : "#DCFCE7",
                          color: c.tipo === "pre_restauracion" ? "#B45309" : "#15803D",
                        }}
                      />
                    </TableCell>
                    <TableCell sx={{ color: "#475569", fontSize: "0.83rem" }}>{formatearFecha(c.creado_en)}</TableCell>
                    <TableCell sx={{ color: "#475569", fontSize: "0.83rem" }}>{c.creado_por || "—"}</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700, color: "#0F172A" }}>
                      {c.total_registros}
                    </TableCell>
                    <TableCell align="right" sx={{ color: "#64748B", fontSize: "0.83rem" }}>
                      {formatearBytes(c.tamano_bytes)}
                    </TableCell>
                    <TableCell align="right">
                      <Box sx={{ display: "inline-flex", gap: 0.5 }}>
                        <Tooltip title="Descargar .JSON">
                          <IconButton size="small" onClick={() => handleDescargar(c.id, "json")}>
                            <DataObjectRoundedIcon sx={{ fontSize: 18, color: "#2563EB" }} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Descargar .SQL">
                          <IconButton size="small" onClick={() => handleDescargar(c.id, "sql")}>
                            <CodeRoundedIcon sx={{ fontSize: 18, color: "#0F766E" }} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Restaurar este punto">
                          <IconButton
                            size="small"
                            disabled={procesando}
                            onClick={() => setConfirmacion({ tipo: "restaurar_id", copia: c })}
                          >
                            <RestoreRoundedIcon sx={{ fontSize: 18, color: "#B45309" }} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Eliminar copia">
                          <IconButton
                            size="small"
                            disabled={procesando}
                            onClick={() => setConfirmacion({ tipo: "eliminar", copia: c })}
                          >
                            <DeleteOutlineRoundedIcon sx={{ fontSize: 18, color: "#DC2626" }} />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Box>

      {/* Diálogo de confirmación */}
      <Dialog open={Boolean(confirmacion)} onClose={() => setConfirmacion(null)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1, fontWeight: 800 }}>
          <WarningAmberRoundedIcon sx={{ color: confirmacion?.tipo === "eliminar" ? "#DC2626" : "#D97706" }} />
          {confirmacion?.tipo === "eliminar"
            ? "Eliminar copia de seguridad"
            : confirmacion?.tipo === "nuevo_anio"
              ? "Iniciar nuevo año académico"
              : "Confirmar restauración"}
        </DialogTitle>
        <DialogContent>
          {confirmacion?.tipo === "eliminar" ? (
            <Typography sx={{ fontSize: "0.9rem", color: "#475569" }}>
              ¿Seguro que deseas eliminar la copia <strong>{confirmacion.copia?.etiqueta}</strong>? Esta acción no borra tus datos actuales, solo ese respaldo histórico.
            </Typography>
          ) : confirmacion?.tipo === "nuevo_anio" ? (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
              <Typography sx={{ fontSize: "0.9rem", color: "#475569" }}>
                Se conservarán <strong>alumnos, profesores, dirección, cursos, salones y matrículas</strong>, y se limpiarán las <strong>evaluaciones, notas y asistencias</strong> del año anterior (dejando habilitado solo el Bimestre 1).
              </Typography>
              <Typography sx={{ fontSize: "0.84rem", color: "#0F766E", fontWeight: 600 }}>
                Antes de limpiar, el sistema guardará automáticamente una copia de seguridad completa en el historial.
              </Typography>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={limpiarDocsNuevoAnio}
                    onChange={(e) => setLimpiarDocsNuevoAnio(e.target.checked)}
                    size="small"
                  />
                }
                label={
                  <Typography sx={{ fontSize: "0.84rem", color: "#334155" }}>
                    También eliminar los PDFs subidos en cursos del año anterior
                  </Typography>
                }
              />
            </Box>
          ) : (
            <Typography sx={{ fontSize: "0.9rem", color: "#475569" }}>
              Se restaurarán todas las tablas académicas desde{" "}
              <strong>
                {confirmacion?.tipo === "restaurar_archivo"
                  ? confirmacion.archivo?.name
                  : confirmacion?.copia?.etiqueta}
              </strong>
              . Antes de aplicar los cambios, se guardará automáticamente una copia de respaldo del estado actual.
            </Typography>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setConfirmacion(null)} sx={{ textTransform: "none", fontWeight: 700, color: "#64748B" }}>
            Cancelar
          </Button>
          <Button
            variant="contained"
            onClick={ejecutarConfirmacion}
            color={confirmacion?.tipo === "eliminar" ? "error" : confirmacion?.tipo === "nuevo_anio" ? "secondary" : "warning"}
            sx={{ textTransform: "none", fontWeight: 700, borderRadius: "10px" }}
          >
            {confirmacion?.tipo === "eliminar"
              ? "Sí, eliminar"
              : confirmacion?.tipo === "nuevo_anio"
                ? "Sí, iniciar nuevo año"
                : "Sí, restaurar datos"}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={toast.open}
        autoHideDuration={5000}
        onClose={() => setToast((p) => ({ ...p, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert severity={toast.tipo} onClose={() => setToast((p) => ({ ...p, open: false }))}>
          {toast.texto}
        </Alert>
      </Snackbar>
    </Box>
  );
}
