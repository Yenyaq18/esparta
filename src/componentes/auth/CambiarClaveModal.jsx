import { useState } from "react";
import { Alert, Box, Button, IconButton, InputAdornment, TextField, Typography } from "@mui/material";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import VisibilityOffOutlinedIcon from "@mui/icons-material/VisibilityOffOutlined";
import Modal from "../ui/Modal";
import { apiAdmin } from "../../utils/apiAdmin";
import { useAuth } from "../../hooks/useAuth";

export default function CambiarClaveModal({ open, onClose }) {
  const { logout } = useAuth();
  const [actual, setActual] = useState("");
  const [nueva, setNueva] = useState("");
  const [confirmar, setConfirmar] = useState("");
  const [mostrar, setMostrar] = useState(false);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [guardando, setGuardando] = useState(false);

  const reset = () => {
    setActual("");
    setNueva("");
    setConfirmar("");
    setError("");
    setMensaje("");
    setMostrar(false);
  };

  const cerrar = () => {
    if (guardando) return;
    reset();
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMensaje("");

    if (!actual || !nueva || !confirmar) {
      setError("Completa todos los campos.");
      return;
    }
    if (nueva.length < 8 || !/[a-zA-Z]/.test(nueva) || !/\d/.test(nueva)) {
      setError("La nueva contraseña debe tener al menos 8 caracteres, letras y números.");
      return;
    }
    if (nueva !== confirmar) {
      setError("La confirmación no coincide con la nueva contraseña.");
      return;
    }

    try {
      setGuardando(true);
      const res = await apiAdmin.cambiarClave(actual, nueva);
      setMensaje(`${res.mensaje} Vuelve a iniciar sesión con tu nueva clave.`);
      setTimeout(() => {
        reset();
        onClose();
        logout();
      }, 1500);
    } catch (err) {
      setError(err.message || "No se pudo actualizar la contraseña.");
    } finally {
      setGuardando(false);
    }
  };

  const toggleBtn = (
    <InputAdornment position="end">
      <IconButton
        type="button"
        size="small"
        aria-label={mostrar ? "Ocultar contraseñas" : "Mostrar contraseñas"}
        onClick={() => setMostrar((v) => !v)}
      >
        {mostrar ? <VisibilityOffOutlinedIcon fontSize="small" /> : <VisibilityOutlinedIcon fontSize="small" />}
      </IconButton>
    </InputAdornment>
  );

  return (
    <Modal open={open} onClose={cerrar} title="Cambiar contraseña" maxWidth="xs">
      <Box component="form" onSubmit={handleSubmit} sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <Typography sx={{ fontSize: "0.82rem", color: "#64748B" }}>
          Usa al menos 8 caracteres combinando letras y números. Al guardar, se cerrará tu sesión para validar la nueva clave.
        </Typography>

        {error && <Alert severity="error">{error}</Alert>}
        {mensaje && <Alert severity="success">{mensaje}</Alert>}

        <TextField
          label="Contraseña actual"
          type={mostrar ? "text" : "password"}
          size="small"
          fullWidth
          value={actual}
          onChange={(e) => setActual(e.target.value)}
          disabled={guardando}
          slotProps={{ input: { endAdornment: toggleBtn } }}
        />

        <TextField
          label="Nueva contraseña"
          type={mostrar ? "text" : "password"}
          size="small"
          fullWidth
          value={nueva}
          onChange={(e) => setNueva(e.target.value)}
          disabled={guardando}
        />

        <TextField
          label="Confirmar nueva contraseña"
          type={mostrar ? "text" : "password"}
          size="small"
          fullWidth
          value={confirmar}
          onChange={(e) => setConfirmar(e.target.value)}
          disabled={guardando}
        />

        <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1, pt: 1 }}>
          <Button onClick={cerrar} disabled={guardando} sx={{ textTransform: "none" }}>
            Cancelar
          </Button>
          <Button type="submit" variant="contained" disabled={guardando} sx={{ textTransform: "none", fontWeight: 700 }}>
            {guardando ? "Guardando..." : "Actualizar clave"}
          </Button>
        </Box>
      </Box>
    </Modal>
  );
}
