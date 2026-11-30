import { useMemo, useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Alert,
  Box,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Snackbar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  Paper,
  InputAdornment,
  Button,
  CircularProgress,
  Pagination,
} from "@mui/material";

import SaveRoundedIcon from "@mui/icons-material/SaveRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import AddCircleOutlineRoundedIcon from "@mui/icons-material/AddCircleOutlineRounded";
import CheckCircleOutlineRoundedIcon from "@mui/icons-material/CheckCircleOutlineRounded";

import { apiAdmin } from "../utils/apiAdmin";
import { apiDirector } from "../utils/apiDirector";
import { useAuth } from "../hooks/useAuth";

const VACIO = { columnas: [], col_indices: [], notas: {} };

export default function Notas() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();

  const [bimestres, setBimestres] = useState([]);
  const [aulas, setAulas] = useState({});
  const [cursos, setCursos] = useState([]);

  const [bimestreSel, setBimestre] = useState(searchParams.get("bimestre") || "");
  const [aulaSel, setAula] = useState("");
  const [cursoSel, setCurso] = useState(searchParams.get("curso") || "");

  const [data, setData] = useState(VACIO);
  const [cambios, setCambios] = useState({}); // { "alumnoId|evaluacionId": valor }
  const [guardado, setGuardado] = useState(false);
  const [error, setError] = useState("");
  const [loadingNotas, setLoadingNotas] = useState(false);
  const [searchAlumno, setSearchAlumno] = useState("");
  const [pagina, setPagina] = useState(1);
  const ALUMNOS_POR_PAGINA = 10;

  // Listas base necesarias para los filtros
  useEffect(() => {
    Promise.all([apiDirector.bimestres(), apiDirector.aulas(), apiDirector.cursos()])
      .then(([b, a, c]) => {
        setBimestres(b.bimestres || []);
        setAulas(a.aulas || {});
        setCursos(c.cursos || []);
      })
      .catch((err) => setError(err.message));
  }, []);

  const bimestre = bimestreSel || String(bimestres.find((b) => b.habilitado)?.id || bimestres[0]?.id || "");
  const aula = aulaSel || Object.keys(aulas)[0] || "";
  const curso = cursoSel || cursos[0]?.nombre || "";
  const bimestreActual = bimestres.find((item) => String(item.id) === String(bimestre));
  const nombreBimestre = bimestreActual ? bimestreActual.nombre.toUpperCase() : "";

  const cargarNotas = () => {
    if (!nombreBimestre || !aula || !curso) return;
    setLoadingNotas(true);
    apiAdmin
      .getNotasBim(nombreBimestre, aula, curso)
      .then((res) => {
        setData(res);
        setCambios({});
      })
      .catch((err) => {
        setData(VACIO);
        setError(err.message);
      })
      .finally(() => setLoadingNotas(false));
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(cargarNotas, [nombreBimestre, aula, curso]);

  const columnas = data.columnas;
  const alumnos = (aulas[aula] || []).filter((a) =>
    data.notas && Object.prototype.hasOwnProperty.call(data.notas, a.nombre)
  );

  const alumnosFiltrados = useMemo(() => {
    return alumnos.filter((a) =>
      a.nombre.toLowerCase().includes(searchAlumno.toLowerCase())
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aulas, aula, data, searchAlumno]);

  const totalPaginas = Math.max(1, Math.ceil(alumnosFiltrados.length / ALUMNOS_POR_PAGINA));
  const alumnosPagina = alumnosFiltrados.slice(
    (pagina - 1) * ALUMNOS_POR_PAGINA,
    pagina * ALUMNOS_POR_PAGINA
  );

  useEffect(() => {
    setPagina(1);
  }, [bimestre, aula, curso, searchAlumno]);

  // Valores que se muestran: lo guardado en la BD + lo que el director va escribiendo
  const valoresDe = (alumno) =>
    columnas.map((_, i) => {
      const clave = `${alumno.id}|${data.col_indices[i]}`;
      if (clave in cambios) return cambios[clave];
      const original = data.notas[alumno.nombre]?.[i] ?? "";
      return original === "S.N." ? "" : original;
    });

  const cambiarNota = (alumnoId, columnaIndex, valor) => {
    const numVal = valor === "" ? "" : Math.min(20, Math.max(0, Number(valor)));
    setCambios((actuales) => ({ ...actuales, [`${alumnoId}|${data.col_indices[columnaIndex]}`]: numVal }));
  };

  // Crea una nueva evaluación (columna) en la BD
  const agregarEvaluacion = async () => {
    const tipo = window.prompt("Tipo de evaluación (PC, TAREA, ACTITUD, EXAMEN):", "PC");
    if (!tipo) return;
    const hoy = new Date().toLocaleDateString("es-PE", { day: "2-digit", month: "2-digit", year: "numeric" });
    const fecha = window.prompt("Fecha (dd/mm/aaaa):", hoy);
    if (!fecha) return;
    try {
      await apiAdmin.guardarNotas(nombreBimestre, aula, curso, user?.usuario, fecha, tipo, []);
      setError("");
      cargarNotas();
    } catch (err) {
      setError(err.message);
    }
  };

  // Guarda en la BD todas las notas modificadas
  const guardarNotas = async () => {
    const pendientes = Object.entries(cambios);
    try {
      for (const [clave, valor] of pendientes) {
        const [alumnoId, evaluacionId] = clave.split("|");
        const alumno = alumnos.find((a) => String(a.id) === alumnoId);
        if (!alumno) continue;
        await apiAdmin.editarNota(nombreBimestre, aula, curso, alumno.nombre, evaluacionId, String(valor));
      }
      setError("");
      setGuardado(true);
      cargarNotas();
    } catch (err) {
      setError(err.message);
    }
  };

  // Colores limpios y legibles para las calificaciones
  const getNotaColor = (val) => {
    if (val === "" || val === undefined || isNaN(val)) return { bg: "#FFFFFF", color: "#64748B", border: "#E2E8F0" };
    const num = Number(val);
    if (num < 11) return { bg: "#FEF2F2", color: "#991B1B", border: "#FECACA" }; // Desaprobado
    if (num >= 16) return { bg: "#F0F9FF", color: "#0369A1", border: "#BAE6FD" }; // Excelente
    return { bg: "#F0FDF4", color: "#15803D", border: "#BBF7D0" }; // Aprobado
  };

  return (
    <Box sx={{ maxWidth: 1250, mx: "auto", py: { xs: 2, md: 3 } }}>
      
      {error && <Typography sx={{ color: "#DC2626", mb: 2 }}>{error}</Typography>}
      <Typography component="h1" sx={{ fontSize: { xs: "1.35rem", md: "1.7rem" }, fontWeight: 800, color: "#0F172A", mb: 2 }}>
        Notas
      </Typography>

      {/* ── FILTROS DE BÚSQUEDA Y SELECCIÓN ── */}
      <Paper
        elevation={0}
        sx={{
          p: 2.5,
          borderRadius: "16px",
          backgroundColor: "#FFFFFF",
          border: "1px solid #E2E8F0",
          boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
          mb: 2
        }}
      >
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" }, gap: 2 }}>
          <FormControl fullWidth size="small">
            <InputLabel sx={{ color: "#475569", fontWeight: 600 }}>Bimestre</InputLabel>
            <Select
              value={bimestre}
              label="Bimestre"
              onChange={(e) => setBimestre(e.target.value)}
              sx={{
                borderRadius: "10px",
                backgroundColor: "#F8FAFC",
                color: "#0F172A",
                fontWeight: 600,
                "& .MuiOutlinedInput-notchedOutline": { borderColor: "#CBD5E1" }
              }}
            >
              {bimestres.map((item) => (
                <MenuItem key={item.id} value={String(item.id)}>
                  {item.nombre}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl fullWidth size="small">
            <InputLabel sx={{ color: "#475569", fontWeight: 600 }}>Aula</InputLabel>
            <Select
              value={aula}
              label="Aula"
              onChange={(e) => setAula(e.target.value)}
              sx={{
                borderRadius: "10px",
                backgroundColor: "#F8FAFC",
                color: "#0F172A",
                fontWeight: 600,
                "& .MuiOutlinedInput-notchedOutline": { borderColor: "#CBD5E1" }
              }}
            >
              {Object.keys(aulas).map((nombre) => (
                <MenuItem key={nombre} value={nombre}>
                  Aula {nombre}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl fullWidth size="small">
            <InputLabel sx={{ color: "#475569", fontWeight: 600 }}>Curso</InputLabel>
            <Select
              value={curso}
              label="Curso"
              onChange={(e) => setCurso(e.target.value)}
              sx={{
                borderRadius: "10px",
                backgroundColor: "#F8FAFC",
                color: "#0F172A",
                fontWeight: 600,
                "& .MuiOutlinedInput-notchedOutline": { borderColor: "#CBD5E1" }
              }}
            >
              {cursos.map((item) => (
                <MenuItem key={item.id} value={item.nombre}>
                  {item.nombre}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>
      </Paper>

      {/* ── TABLA PRINCIPAL LIMPIA Y ELEGANTE ── */}
      <Paper
        elevation={0}
        sx={{
          borderRadius: "16px",
          border: "1px solid #E2E8F0",
          overflow: "hidden",
          backgroundColor: "#FFFFFF",
          boxShadow: "0 1px 3px rgba(0,0,0,0.05)"
        }}
      >
        {/* FILTRO DE BÚSQUEDA INTERNO */}
        <Box
          sx={{
            p: 2,
            borderBottom: "1px solid #E2E8F0",
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            justifyContent: "space-between",
            alignItems: "center",
            gap: 2,
            backgroundColor: "#FFFFFF"
          }}
        >
          <TextField
            placeholder="Buscar por alumno..."
            size="small"
            value={searchAlumno}
            onChange={(e) => setSearchAlumno(e.target.value)}
            sx={{
              width: { xs: "100%", sm: 280 },
              "& .MuiOutlinedInput-root": {
                borderRadius: "8px",
                backgroundColor: "#F8FAFC",
                "& fieldset": { borderColor: "#CBD5E1" }
              }
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchRoundedIcon sx={{ color: "#94A3B8", fontSize: 20 }} />
                </InputAdornment>
              ),
            }}
          />

          <Button
            startIcon={<AddCircleOutlineRoundedIcon />}
            onClick={agregarEvaluacion}
            variant="outlined"
            sx={{
              color: "#334155",
              borderColor: "#CBD5E1",
              fontWeight: 700,
              textTransform: "none",
              fontSize: "0.85rem",
              borderRadius: "8px",
              "&:hover": { backgroundColor: "#F8FAFC", borderColor: "#94A3B8" }
            }}
          >
            Agregar Evaluación
          </Button>
        </Box>

        <TableContainer>
          <Table sx={{ minWidth: 700 }}>
            <TableHead>
              {/* ENCABEZADO CLARO CONSISTENTE CON OTRAS SECCIONES DE LA APP */}
              <TableRow sx={{ backgroundColor: "#F8FAFC", borderBottom: "1px solid #E2E8F0" }}>
                <TableCell sx={{ color: "#334155", fontWeight: 800, fontSize: "0.88rem" }}>Estudiante</TableCell>
                {columnas.map((columna, i) => (
                  <TableCell key={`${columna}-${i}`} align="center" sx={{ color: "#334155", fontWeight: 800, fontSize: "0.88rem" }}>
                    {columna}
                  </TableCell>
                ))}
                <TableCell align="center" sx={{ color: "#334155", fontWeight: 800, fontSize: "0.88rem" }}>
                  Promedio
                </TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {loadingNotas && (
                <TableRow>
                  <TableCell colSpan={columnas.length + 2} align="center" sx={{ py: 5 }}>
                    <CircularProgress size={28} sx={{ color: "#0F766E" }} />
                    <Typography sx={{ mt: 1, color: "#64748B", fontSize: "0.82rem" }}>
                      Cargando alumnos y notas...
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
              {!loadingNotas && alumnosPagina.map((alumno, index) => {
                const valores = valoresDe(alumno);
                const numericos = valores.map(Number).filter((valor) => Number.isFinite(valor));
                const promedioAlumno = numericos.length
                  ? (numericos.reduce((total, valor) => total + valor, 0) / numericos.length).toFixed(1)
                  : "--";

                const estiloPromedio = getNotaColor(promedioAlumno);

                return (
                  <TableRow
                    key={alumno.id}
                    sx={{
                      backgroundColor: index % 2 ? "#FAFAFA" : "#FFFFFF",
                      "&:hover": { backgroundColor: "#F1F5F9" },
                      transition: "background-color 0.15s ease"
                    }}
                  >
                    {/* NOMBRE DEL ALUMNO */}
                    <TableCell sx={{ color: "#0F172A", fontWeight: 700 }}>
                      <Typography sx={{ color: "#0F172A", fontWeight: 600, fontSize: "0.88rem" }}>
                        {alumno.nombre}
                      </Typography>
                    </TableCell>

                    {/* CAMPOS DE NOTA */}
                    {columnas.map((columna, columnaIndex) => {
                      const valNota = valores[columnaIndex] ?? "";
                      const notaStyle = getNotaColor(valNota);

                      return (
                        <TableCell key={`${columna}-${columnaIndex}`} align="center">
                          <TextField
                            value={valNota}
                            onChange={(event) => cambiarNota(alumno.id, columnaIndex, event.target.value)}
                            size="small"
                            type="number"
                            inputProps={{
                              min: 0,
                              max: 20,
                              step: 1,
                              "aria-label": `${columna} de ${alumno.nombre}`
                            }}
                            sx={{
                              width: 72,
                              "& .MuiOutlinedInput-root": {
                                borderRadius: "8px",
                                backgroundColor: notaStyle.bg,
                                "& fieldset": {
                                  borderColor: notaStyle.border,
                                  borderWidth: 1
                                },
                                "&:hover fieldset": {
                                  borderColor: "#0F172A"
                                },
                                "&.Mui-focused fieldset": {
                                  borderColor: "#0F172A",
                                  borderWidth: 1.5
                                }
                              },
                              "& input": {
                                textAlign: "center",
                                fontWeight: 800,
                                color: notaStyle.color,
                                fontSize: "0.9rem",
                                py: 0.8
                              }
                            }}
                          />
                        </TableCell>
                      );
                    })}

                    {/* PROMEDIO FINAL */}
                    <TableCell align="center">
                      <Box
                        sx={{
                          fontWeight: 800,
                          fontSize: "0.85rem",
                          backgroundColor: estiloPromedio.bg,
                          color: estiloPromedio.color,
                          border: `1px solid ${estiloPromedio.border}`,
                          minWidth: "55px",
                          display: "inline-block",
                          px: 1,
                          py: 0.6,
                          borderRadius: "6px",
                        }}
                      >
                        {promedioAlumno}
                      </Box>
                    </TableCell>
                  </TableRow>
                );
              })}
              {!loadingNotas && alumnosFiltrados.length === 0 && (
                <TableRow>
                  <TableCell colSpan={columnas.length + 2} align="center" sx={{ py: 5 }}>
                    <Typography sx={{ color: "#64748B", fontSize: "0.85rem", fontWeight: 600 }}>
                      No hay alumnos o notas disponibles para esta combinación.
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {!loadingNotas && alumnosFiltrados.length > ALUMNOS_POR_PAGINA && (
          <Box sx={{ display: "flex", justifyContent: "center", px: 2, py: 1.5, borderTop: "1px solid #E2E8F0" }}>
            <Pagination
              count={totalPaginas}
              page={pagina}
              onChange={(_, value) => setPagina(value)}
              size="small"
              shape="rounded"
            />
          </Box>
        )}

        {/* PIE DE REGISTRO CON BOTÓN DE ACCIÓN */}
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", p: 2, borderTop: "1px solid #E2E8F0", backgroundColor: "#F8FAFC" }}>
          <Typography sx={{ color: "#64748B", fontSize: "0.85rem", fontWeight: 600 }}>
            Sincronización activa — {bimestreActual?.nombre || "Bimestre"}
          </Typography>

          <Button
            variant="contained"
            startIcon={<SaveRoundedIcon />}
            onClick={guardarNotas}
            disabled={Object.keys(cambios).length === 0}
            sx={{
              backgroundColor: "#0F172A",
              color: "#FFFFFF",
              fontWeight: 700,
              borderRadius: "8px",
              textTransform: "none",
              px: 3,
              py: 0.9,
              boxShadow: "none",
              "&:hover": { backgroundColor: "#1E293B", boxShadow: "none" }
            }}
          >
            Guardar Cambios
          </Button>
        </Box>
      </Paper>

      {/* SNACKBAR / TOAST DE CONFIRMACIÓN */}
      <Snackbar open={guardado} autoHideDuration={3000} onClose={() => setGuardado(false)}>
        <Alert
          severity="success"
          icon={<CheckCircleOutlineRoundedIcon fontSize="inherit" />}
          onClose={() => setGuardado(false)}
          sx={{ borderRadius: "10px", fontWeight: 700, backgroundColor: "#15803D", color: "#FFFFFF", "& .MuiAlert-icon": { color: "#FFFFFF" } }}
        >
          ¡Las notas han sido guardadas con éxito!
        </Alert>
      </Snackbar>
    </Box>
  );
}