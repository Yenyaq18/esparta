import { useState, useEffect } from "react";
import {
  Box,
  SwipeableDrawer,
  IconButton,
  Typography,
  TextField,
  Button,
  List,
  ListItem,
  Checkbox,
  Chip,
  Tooltip,
  ToggleButtonGroup,
  ToggleButton,
} from "@mui/material";
import EventNoteRoundedIcon from "@mui/icons-material/EventNoteRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import CalendarTodayRoundedIcon from "@mui/icons-material/CalendarTodayRounded";
import CheckCircleOutlineRoundedIcon from "@mui/icons-material/CheckCircleOutlineRounded";
import PendingActionsRoundedIcon from "@mui/icons-material/PendingActionsRounded";

import { COLORS } from "../../utils/constants";

const notasIniciales = () => [
  {
    id: 1,
    texto: "Revisar entregas del proyecto integrador",
    completada: false,
    prioridad: "alta",
    fecha: new Date().toISOString().split("T")[0],
  },
  {
    id: 2,
    texto: "Preparar material de la siguiente sesión",
    completada: true,
    prioridad: "normal",
    fecha: new Date().toISOString().split("T")[0],
  },
];

export default function Header({ role = "estudiante" }) {
  const agendaStorageKey = `agenda_notas_${role}`;
  const [agendaAbierta, setAgendaAbierta] = useState(false);
  const [nuevaNota, setNuevaNota] = useState("");
  const [prioridad, setPrioridad] = useState("normal");
  const [fecha, setFecha] = useState(new Date().toISOString().split("T")[0]);
  const [filtro, setFiltro] = useState("todas");

  const [notas, setNotas] = useState(() => {
    try {
      const saved = localStorage.getItem(agendaStorageKey);
      const parsed = saved ? JSON.parse(saved) : null;
      return Array.isArray(parsed) ? parsed : notasIniciales();
    } catch {
      localStorage.removeItem("agenda_notas");
      return notasIniciales();
    }
  });

  useEffect(() => {
    localStorage.setItem(agendaStorageKey, JSON.stringify(notas));
  }, [notas, agendaStorageKey]);

  useEffect(() => {
    const abrirAgenda = () => setAgendaAbierta(true);
    window.addEventListener("open-agenda", abrirAgenda);
    return () => window.removeEventListener("open-agenda", abrirAgenda);
  }, []);

  const handleAgregarNota = (e) => {
    e.preventDefault();
    if (!nuevaNota.trim()) return;

    const nueva = {
      id: Date.now(),
      texto: nuevaNota.trim(),
      completada: false,
      prioridad,
      fecha: fecha || new Date().toISOString().split("T")[0],
    };

    setNotas([nueva, ...notas]);
    setNuevaNota("");
  };

  const handleToggleNota = (id) => {
    setNotas(
      notas.map((nota) =>
        nota.id === id ? { ...nota, completada: !nota.completada } : nota
      )
    );
  };

  const handleEliminarNota = (id) => {
    setNotas(notas.filter((nota) => nota.id !== id));
  };

  const notasFiltradas = notas.filter((nota) => {
    if (filtro === "pendientes") return !nota.completada;
    if (filtro === "completadas") return nota.completada;
    return true;
  });

  const pendientesCount = notas.filter((n) => !n.completada).length;
  const completadasCount = notas.filter((n) => n.completada).length;

  return (
    <>
      {/* HEADER PRINCIPAL */}
      <Box
        sx={{
          height: 72,
          px: 3,
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-end",
          backgroundColor: COLORS.bgApp,
        }}
      >
        {(role === "admin" || role === "director") && (
          <Tooltip title="Abrir mi agenda">
            <IconButton
              aria-label="Abrir agenda"
              onClick={() => setAgendaAbierta(true)}
              sx={{
                width: 42,
                height: 42,
                backgroundColor: "#FFFFFF",
                border: "1px solid #E2E8F0",
                color: "#475569",
                "&:hover": { backgroundColor: "#F1F5F9", color: "#0F766E" },
              }}
            >
              <EventNoteRoundedIcon sx={{ fontSize: 21 }} />
              {pendientesCount > 0 && (
                <Box
                  sx={{
                    position: "absolute",
                    top: 7,
                    right: 7,
                    width: 9,
                    height: 9,
                    borderRadius: "50%",
                    backgroundColor: "#DC2626",
                    border: "2px solid #FFFFFF",
                  }}
                />
              )}
            </IconButton>
          </Tooltip>
        )}
      </Box>

      {/* AGENDA DRAWER */}
      <SwipeableDrawer
        anchor="right"
        open={agendaAbierta}
        onClose={() => setAgendaAbierta(false)}
        onOpen={() => setAgendaAbierta(true)}
        disableBackdropTransition
        disableDiscovery
        slotProps={{
          backdrop: {
            sx: {
              backgroundColor: "rgba(15, 23, 42, 0.38)",
              backdropFilter: "blur(7px)",
            },
          },
        }}
        PaperProps={{
          sx: {
            width: { xs: "100vw", sm: 640, md: 680 },
            height: "calc(100svh - 48px)",
            maxHeight: "none",
            top: "24px",
            bottom: "24px",
            px: { xs: 3, sm: 5 },
            py: 3,
            backgroundColor: "#F8FAFC",
            display: "flex",
            flexDirection: "column",
            boxShadow: "-18px 0 50px rgba(15, 23, 42, 0.18)",
            borderRadius: { xs: "22px 0 0 22px", sm: "22px 0 0 22px" },
            borderLeft: "1px solid #E2E8F0",
            "&::before": {
              content: '""',
              position: "absolute",
              left: 10,
              top: "50%",
              width: 5,
              height: 88,
              transform: "translateY(-50%)",
              borderRadius: "999px",
              background: "linear-gradient(180deg, #CBD5E1 0%, #94A3B8 100%)",
              boxShadow: "0 2px 8px rgba(15, 23, 42, 0.12)",
            },
          },
        }}
      >
        <Box
          aria-label="Arrastra para cerrar"
          sx={{
            width: 42,
            height: 4,
            borderRadius: "999px",
            backgroundColor: "#CBD5E1",
            mx: "auto",
            mb: 1.5,
            flexShrink: 0,
          }}
        />

        {/* CABECERA */}
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", mb: 3 }}>
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 1.5, width: "100%" }}>
            <Box sx={{ textAlign: "center" }}>
              <Typography sx={{ color: COLORS.navy, fontWeight: 850, fontSize: "1.32rem", lineHeight: 1.15 }}>
                Mi Agenda
              </Typography>
              <Typography sx={{ color: COLORS.slate, fontSize: "0.82rem", mt: 0.45 }}>
                Organiza tus tareas y compromisos
              </Typography>
            </Box>
          </Box>
        </Box>

        {/* MÉTRICAS DE RESUMEN */}
        <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1.5, mb: 2.5 }}>
          <Box
            sx={{
              p: 1.8,
              backgroundColor: "#FFFFFF",
              borderRadius: "10px",
              border: "1px solid #E2E8F0",
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              boxShadow: "none",
            }}
          >
            <Box sx={{ width: 38, height: 38, borderRadius: "8px", backgroundColor: "#F8FAFC", display: "grid", placeItems: "center" }}>
              <PendingActionsRoundedIcon sx={{ color: "#D97706", fontSize: 22 }} />
            </Box>
            <Box>
              <Typography sx={{ fontSize: "0.65rem", color: "#92400E", fontWeight: 800, letterSpacing: 0.6 }}>
                PENDIENTES
              </Typography>
              <Typography sx={{ fontSize: "1.35rem", lineHeight: 1.1, fontWeight: 850, color: COLORS.navy, mt: 0.25 }}>
                {pendientesCount}
              </Typography>
            </Box>
          </Box>

          <Box
            sx={{
              p: 1.8,
              backgroundColor: "#FFFFFF",
              borderRadius: "10px",
              border: "1px solid #E2E8F0",
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              boxShadow: "none",
            }}
          >
            <Box sx={{ width: 38, height: 38, borderRadius: "8px", backgroundColor: "#F8FAFC", display: "grid", placeItems: "center" }}>
              <CheckCircleOutlineRoundedIcon sx={{ color: "#059669", fontSize: 22 }} />
            </Box>
            <Box>
              <Typography sx={{ fontSize: "0.65rem", color: "#047857", fontWeight: 800, letterSpacing: 0.6 }}>
                COMPLETADAS
              </Typography>
              <Typography sx={{ fontSize: "1.35rem", lineHeight: 1.1, fontWeight: 850, color: COLORS.navy, mt: 0.25 }}>
                {completadasCount}
              </Typography>
            </Box>
          </Box>
        </Box>

        {/* FORMULARIO DE NUEVA TAREA */}
        <Box
          component="form"
          onSubmit={handleAgregarNota}
          sx={{
            mb: 2.5,
            p: 2,
            backgroundColor: "#FFFFFF",
            borderRadius: "10px",
            border: "1px solid #E2E8F0",
            display: "flex",
            flexDirection: "column",
            gap: 1.5,
            boxShadow: "none",
          }}
        >
          <Typography sx={{ color: COLORS.navy, fontWeight: 800, fontSize: "0.82rem" }}>
            Nueva tarea
          </Typography>
          <TextField
            fullWidth
            size="small"
            placeholder="Escribe una nueva nota o tarea..."
            value={nuevaNota}
            onChange={(e) => setNuevaNota(e.target.value)}
            sx={{
              "& .MuiOutlinedInput-root": {
                fontSize: "0.85rem",
                borderRadius: "11px",
                backgroundColor: "#F8FAFC",
              },
            }}
          />

          <Box sx={{ display: "flex", gap: 1.5, alignItems: "center" }}>
            <TextField
              type="date"
              size="small"
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
              sx={{
                flex: 1,
                "& .MuiOutlinedInput-root": { fontSize: "0.78rem", borderRadius: "8px" },
              }}
            />
            <Chip
              label={prioridad === "alta" ? "Urgente" : "Normal"}
              size="small"
              onClick={() => setPrioridad(prioridad === "alta" ? "normal" : "alta")}
              sx={{
                fontSize: "0.75rem",
                cursor: "pointer",
                height: 38,
                px: 1.5,
                backgroundColor: prioridad === "alta" ? "#FEE2E2" : "#F1F5F9",
                color: prioridad === "alta" ? "#EF4444" : COLORS.slate,
                fontWeight: 700,
              }}
            />
          </Box>

          <Button
            type="submit"
            variant="contained"
            fullWidth
            startIcon={<AddRoundedIcon />}
            disabled={!nuevaNota.trim()}
            sx={{
              fontSize: "0.82rem",
              textTransform: "none",
              borderRadius: "8px",
              backgroundColor: COLORS.blue,
              py: 0.9,
              boxShadow: "none",
              fontWeight: 600,
              "&:hover": { boxShadow: "none" },
            }}
          >
            Guardar Tarea
          </Button>
        </Box>

        {/* CONTROLES DE FILTRO */}
        <Box sx={{ mb: 2, display: "flex", justifyContent: "center" }}>
          <ToggleButtonGroup
            value={filtro}
            exclusive
            onChange={(_, val) => val && setFiltro(val)}
            size="small"
            sx={{
              backgroundColor: "#FFFFFF",
              p: 0.4,
              borderRadius: "10px",
              border: `1px solid ${COLORS.border}`,
              width: "100%",
              display: "flex",
              "& .MuiToggleButton-root": {
                flex: 1,
                border: 0,
                fontSize: "0.75rem",
                textTransform: "none",
                fontWeight: 600,
                py: 0.5,
                borderRadius: "8px",
                color: COLORS.slate,
                "&.Mui-selected": {
                  backgroundColor: COLORS.blueSoft,
                  color: COLORS.blue,
                },
              },
            }}
          >
            <ToggleButton value="todas">Todas</ToggleButton>
            <ToggleButton value="pendientes">Pendientes</ToggleButton>
            <ToggleButton value="completadas">Listas</ToggleButton>
          </ToggleButtonGroup>
        </Box>

        {/* LISTA DE TAREAS */}
        <Box sx={{ flex: 1, overflowY: "auto", pr: 0.5 }}>
          {notasFiltradas.length === 0 ? (
            <Typography
              sx={{
                color: COLORS.slate,
                fontSize: "0.82rem",
                textAlign: "center",
                mt: 4,
                fontStyle: "italic",
              }}
            >
              No hay tareas en esta sección.
            </Typography>
          ) : (
            <List disablePadding sx={{ display: "flex", flexDirection: "column", gap: 1.2 }}>
              {notasFiltradas.map((nota) => (
                <ListItem
                  key={nota.id}
                  disablePadding
                  sx={{
                    p: 1.7,
                    backgroundColor: "#FFFFFF",
                    border: `1px solid ${COLORS.border}`,
                    borderLeft: `3px solid ${nota.completada ? "#94A3B8" : nota.prioridad === "alta" ? "#B91C1C" : "#0F766E"}`,
                    borderRadius: "8px",
                    display: "flex",
                    alignItems: "flex-start",
                    justifyContent: "space-between",
                    transition: "all 180ms ease",
                    opacity: nota.completada ? 0.72 : 1,
                    boxShadow: "none",
                    "&:hover": {
                      backgroundColor: "#F8FAFC",
                    },
                  }}
                >
                  <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.2, flex: 1, minWidth: 0 }}>
                    <Checkbox
                      checked={nota.completada}
                      onChange={() => handleToggleNota(nota.id)}
                      size="small"
                      sx={{ p: 0, mt: 0.2, color: COLORS.slate, "&.Mui-checked": { color: COLORS.blue } }}
                    />
                    <Box sx={{ flex: 1 }}>
                      <Typography
                        sx={{
                          fontSize: "0.85rem",
                          color: COLORS.navy,
                          fontWeight: 500,
                          textDecoration: nota.completada ? "line-through" : "none",
                          wordBreak: "break-word",
                          lineHeight: 1.35,
                        }}
                      >
                        {nota.texto}
                      </Typography>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.6, mt: 0.8 }}>
                        <CalendarTodayRoundedIcon sx={{ fontSize: 13, color: COLORS.slate }} />
                        <Typography sx={{ fontSize: "0.7rem", color: COLORS.slate }}>
                          {nota.fecha}
                        </Typography>
                      </Box>
                    </Box>
                  </Box>

                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, ml: 1 }}>
                    {nota.prioridad === "alta" && !nota.completada && (
                      <Chip
                        label="Urgente"
                        size="small"
                        sx={{
                          height: 20,
                          fontSize: "0.62rem",
                          backgroundColor: "#FEE2E2",
                          color: "#EF4444",
                          fontWeight: 700,
                        }}
                      />
                    )}
                    <IconButton
                      size="small"
                      onClick={() => handleEliminarNota(nota.id)}
                      sx={{
                        color: COLORS.slate,
                        "&:hover": { color: "#EF4444" },
                      }}
                    >
                      <DeleteOutlineRoundedIcon sx={{ fontSize: 18 }} />
                    </IconButton>
                  </Box>
                </ListItem>
              ))}
            </List>
          )}
        </Box>
      </SwipeableDrawer>
    </>
  );
}