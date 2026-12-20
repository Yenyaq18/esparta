import { useState, useEffect, useMemo } from "react";
import {
  Alert,
  Badge,
  Box,
  SwipeableDrawer,
  IconButton,
  Snackbar,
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
import NotificationsActiveRoundedIcon from "@mui/icons-material/NotificationsActiveRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import CalendarTodayRoundedIcon from "@mui/icons-material/CalendarTodayRounded";
import CheckCircleOutlineRoundedIcon from "@mui/icons-material/CheckCircleOutlineRounded";
import PendingActionsRoundedIcon from "@mui/icons-material/PendingActionsRounded";
import MenuRoundedIcon from "@mui/icons-material/MenuRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";

import { COLORS } from "../../utils/constants";
import { apiAdmin } from "../../utils/apiAdmin";
import { useAuth } from "../../hooks/useAuth";

export default function Header({ role = "estudiante", onOpenMenu }) {
  const { user } = useAuth();
  const [agendaAbierta, setAgendaAbierta] = useState(false);
  const [nuevaNota, setNuevaNota] = useState("");
  const [prioridad, setPrioridad] = useState("normal");
  const [fecha, setFecha] = useState(new Date().toISOString().split("T")[0]);
  const [filtro, setFiltro] = useState("todas");
  const [notas, setNotas] = useState([]);
  const [guardando, setGuardando] = useState(false);
  const [errorAgenda, setErrorAgenda] = useState("");
  const [alertaAbierta, setAlertaAbierta] = useState(false);

  const hoyIso = new Date().toISOString().slice(0, 10);

  useEffect(() => {
    if (role !== "admin" && role !== "director") return undefined;
    let activo = true;
    apiAdmin
      .listarAgenda()
      .then((res) => {
        if (!activo) return;
        const lista = res.tareas || [];
        setNotas(lista);
        const pendientes = lista.filter((n) => !n.completada);
        const claveSession = `agenda_alerta_${role}_${user?.profesor || user?.usuario || "u"}`;
        if (pendientes.length > 0 && !sessionStorage.getItem(claveSession)) {
          sessionStorage.setItem(claveSession, "1");
          setAlertaAbierta(true);
        }
      })
      .catch(() => {});
    return () => {
      activo = false;
    };
  }, [role, user]);

  useEffect(() => {
    const abrirAgenda = () => setAgendaAbierta(true);
    window.addEventListener("open-agenda", abrirAgenda);
    return () => window.removeEventListener("open-agenda", abrirAgenda);
  }, []);

  const handleAgregarNota = async (e) => {
    e.preventDefault();
    if (!nuevaNota.trim()) return;
    setGuardando(true);
    setErrorAgenda("");
    try {
      const res = await apiAdmin.crearTareaAgenda(nuevaNota.trim(), fecha || hoyIso, prioridad);
      if (res.tarea) {
        setNotas((prev) => [res.tarea, ...prev]);
      }
      setNuevaNota("");
    } catch (err) {
      setErrorAgenda(err.message || "No se pudo guardar la tarea.");
    } finally {
      setGuardando(false);
    }
  };

  const handleToggleNota = async (nota) => {
    const nuevoEstado = !nota.completada;
    setNotas((prev) => prev.map((n) => (n.id === nota.id ? { ...n, completada: nuevoEstado } : n)));
    try {
      await apiAdmin.alternarTareaAgenda(nota.id, nuevoEstado);
    } catch (err) {
      setNotas((prev) => prev.map((n) => (n.id === nota.id ? { ...n, completada: !nuevoEstado } : n)));
      setErrorAgenda(err.message || "No se pudo actualizar la tarea.");
    }
  };

  const handleEliminarNota = async (id) => {
    const respaldo = notas;
    setNotas((prev) => prev.filter((nota) => nota.id !== id));
    try {
      await apiAdmin.eliminarTareaAgenda(id);
    } catch (err) {
      setNotas(respaldo);
      setErrorAgenda(err.message || "No se pudo eliminar la tarea.");
    }
  };

  const notasFiltradas = notas.filter((nota) => {
    if (filtro === "pendientes") return !nota.completada;
    if (filtro === "completadas") return nota.completada;
    return true;
  });

  const { pendientesCount, completadasCount, vencidasCount, paraHoyCount, urgentesCount, atencionCount } = useMemo(() => {
    const pendientes = notas.filter((n) => !n.completada);
    const vencidas = pendientes.filter((n) => n.fecha && n.fecha < hoyIso);
    const hoy = pendientes.filter((n) => n.fecha === hoyIso);
    const urgentes = pendientes.filter((n) => n.prioridad === "alta");
    const atencion = pendientes.filter((n) => n.prioridad === "alta" || (n.fecha && n.fecha <= hoyIso));
    return {
      pendientesCount: pendientes.length,
      completadasCount: notas.length - pendientes.length,
      vencidasCount: vencidas.length,
      paraHoyCount: hoy.length,
      urgentesCount: urgentes.length,
      atencionCount: atencion.length,
    };
  }, [notas, hoyIso]);

  return (
    <>
      {/* HEADER PRINCIPAL */}
      <Box
        sx={{
          minHeight: { xs: 64, md: 72 },
          px: { xs: 1.5, sm: 3 },
          display: "flex",
          alignItems: "center",
          justifyContent: { xs: "space-between", md: "flex-end" },
          gap: 1,
          backgroundColor: COLORS.bgApp,
        }}
      >
        <IconButton
          aria-label="Abrir menú"
          onClick={onOpenMenu}
          sx={{
            display: { xs: "inline-flex", md: "none" },
            width: 40,
            height: 40,
            backgroundColor: "#FFFFFF",
            border: "1px solid #E2E8F0",
            color: COLORS.navy,
            flexShrink: 0,
          }}
        >
          <MenuRoundedIcon />
        </IconButton>

        <Box sx={{ display: "flex", alignItems: "center", gap: 1, minWidth: 0 }}>
        {(role === "admin" || role === "director") && pendientesCount > 0 && (
          <Chip
            icon={<NotificationsActiveRoundedIcon sx={{ fontSize: 16 }} />}
            label={
              vencidasCount > 0
                ? `${pendientesCount} pendiente(s) · ${vencidasCount} vencida(s)`
                : paraHoyCount > 0
                  ? `${pendientesCount} pendiente(s) · ${paraHoyCount} para hoy`
                  : urgentesCount > 0
                    ? `${pendientesCount} pendiente(s) · ${urgentesCount} urgente(s)`
                    : `${pendientesCount} tarea(s) pendiente(s)`
            }
            onClick={() => setAgendaAbierta(true)}
            size="small"
            sx={{
              cursor: "pointer",
              maxWidth: { xs: "calc(100vw - 125px)", sm: "none" },
              fontWeight: 700,
              fontSize: { xs: "0.7rem", sm: "0.76rem" },
              px: 0.6,
              height: 32,
              backgroundColor: atencionCount > 0 ? "#FEF2F2" : "#FFFBEB",
              color: atencionCount > 0 ? "#B91C1C" : "#B45309",
              border: `1px solid ${atencionCount > 0 ? "#FECACA" : "#FDE68A"}`,
              "& .MuiChip-icon": { color: atencionCount > 0 ? "#DC2626" : "#D97706" },
              "&:hover": {
                backgroundColor: atencionCount > 0 ? "#FEE2E2" : "#FEF3C7",
              },
            }}
          />
        )}

        {(role === "admin" || role === "director") && (
          <Tooltip title={pendientesCount > 0 ? `Mi agenda (${pendientesCount} pendientes)` : "Abrir mi agenda"}>
            <IconButton
              aria-label="Abrir agenda"
              onClick={() => setAgendaAbierta(true)}
              sx={{
                width: 42,
                height: 42,
                flexShrink: 0,
                backgroundColor: "#FFFFFF",
                border: "1px solid #E2E8F0",
                color: "#475569",
                "&:hover": { backgroundColor: "#F1F5F9", color: "#0F766E" },
              }}
            >
              <Badge
                badgeContent={pendientesCount > 0 ? pendientesCount : null}
                color={atencionCount > 0 ? "error" : "warning"}
                max={99}
              >
                <EventNoteRoundedIcon sx={{ fontSize: 21 }} />
              </Badge>
            </IconButton>
          </Tooltip>
        )}
        </Box>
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
            width: { xs: "100%", sm: 540, md: 640 },
            height: { xs: "100dvh", sm: "calc(100svh - 48px)" },
            maxHeight: "none",
            top: { xs: 0, sm: "24px" },
            bottom: { xs: 0, sm: "24px" },
            px: { xs: 2, sm: 5 },
            py: { xs: 2, sm: 3 },
            backgroundColor: "#F8FAFC",
            display: "flex",
            flexDirection: "column",
            boxShadow: "-18px 0 50px rgba(15, 23, 42, 0.18)",
            borderRadius: { xs: 0, sm: "22px 0 0 22px" },
            borderLeft: { xs: "none", sm: "1px solid #E2E8F0" },
            boxSizing: "border-box",
          },
        }}
      >
        <Box
          aria-label="Arrastra para cerrar"
          sx={{
            display: { xs: "none", sm: "block" },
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
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2.5 }}>
          <Box sx={{ width: 32 }} />
          <Box sx={{ textAlign: "center" }}>
            <Typography sx={{ color: COLORS.navy, fontWeight: 850, fontSize: "1.25rem", lineHeight: 1.15 }}>
              Mi Agenda
            </Typography>
            <Typography sx={{ color: COLORS.slate, fontSize: "0.8rem", mt: 0.35 }}>
              Organiza tus tareas y compromisos
            </Typography>
          </Box>
          <IconButton aria-label="Cerrar agenda" size="small" onClick={() => setAgendaAbierta(false)}>
            <CloseRoundedIcon />
          </IconButton>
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
            disabled={!nuevaNota.trim() || guardando}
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
            {guardando ? "Guardando..." : "Guardar Tarea"}
          </Button>
        </Box>

        {errorAgenda && (
          <Alert severity="error" onClose={() => setErrorAgenda("")} sx={{ mb: 2, borderRadius: "10px" }}>
            {errorAgenda}
          </Alert>
        )}

        {atencionCount > 0 && (
          <Alert
            severity={vencidasCount > 0 ? "error" : "warning"}
            sx={{ mb: 2, borderRadius: "10px", fontSize: "0.8rem" }}
          >
            {vencidasCount > 0
              ? `Tienes ${vencidasCount} tarea(s) vencida(s)`
              : paraHoyCount > 0
                ? `Tienes ${paraHoyCount} tarea(s) programada(s) para hoy`
                : `Tienes ${urgentesCount} tarea(s) urgente(s) pendiente(s)`}
            .
          </Alert>
        )}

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
                      onChange={() => handleToggleNota(nota)}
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
                    {!nota.completada && nota.fecha && nota.fecha < hoyIso && (
                      <Chip
                        label="Vencida"
                        size="small"
                        sx={{
                          height: 20,
                          fontSize: "0.62rem",
                          backgroundColor: "#FEE2E2",
                          color: "#B91C1C",
                          fontWeight: 700,
                        }}
                      />
                    )}
                    {!nota.completada && nota.fecha === hoyIso && (
                      <Chip
                        label="Hoy"
                        size="small"
                        sx={{
                          height: 20,
                          fontSize: "0.62rem",
                          backgroundColor: "#FEF3C7",
                          color: "#B45309",
                          fontWeight: 700,
                        }}
                      />
                    )}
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

      {/* ALERTA DE RECORDATORIO DE AGENDA AL ENTRAR */}
      <Snackbar
        open={alertaAbierta && pendientesCount > 0}
        autoHideDuration={9000}
        onClose={() => setAlertaAbierta(false)}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert
          severity={atencionCount > 0 ? "warning" : "info"}
          onClose={() => setAlertaAbierta(false)}
          action={
            <Button
              color="inherit"
              size="small"
              onClick={() => {
                setAlertaAbierta(false);
                setAgendaAbierta(true);
              }}
              sx={{ fontWeight: 800, textTransform: "none" }}
            >
              Ver agenda
            </Button>
          }
          sx={{ borderRadius: "12px", boxShadow: "0 10px 30px rgba(15, 23, 42, 0.18)" }}
        >
          Tienes <strong>{pendientesCount}</strong> tarea(s) pendiente(s) en tu agenda
          {vencidasCount > 0
            ? ` (${vencidasCount} vencida(s))`
            : paraHoyCount > 0
              ? ` (${paraHoyCount} para hoy)`
              : urgentesCount > 0
                ? ` (${urgentesCount} urgente(s))`
                : ""}
          .
        </Alert>
      </Snackbar>
    </>
  );
}