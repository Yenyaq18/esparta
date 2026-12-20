import {
	Alert,
	Box,
	Chip,
	Dialog,
	DialogActions,
	DialogContent,
	DialogTitle,
	FormControl,
	InputLabel,
	MenuItem,
	Select,
	Stack,
	TextField,
	Typography,
} from "@mui/material";
import PersonAddAlt1RoundedIcon from "@mui/icons-material/PersonAddAlt1Rounded";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Card from "../componentes/ui/Card";
import Table from "../componentes/ui/Table";
import Button from "../componentes/ui/Button";
import { COLORS } from "../utils/constants";
import { apiDirector } from "../utils/apiDirector";

export default function Alumnos() {
	const [aulas, setAulas] = useState({});
	const [aulaElegida, setAula] = useState("TODOS");
	const [error, setError] = useState("");
	const [modalOpen, setModalOpen] = useState(false);
	const [guardando, setGuardando] = useState(false);
	const [formError, setFormError] = useState("");
	const [form, setForm] = useState({ alumno: "", salon: "", tutor: "" });
	const [creado, setCreado] = useState(null); // { mensaje, usuario, clave_inicial }
	const aula = aulaElegida;

	const cargarAulas = () =>
		apiDirector
			.aulas()
			.then((res) => setAulas(res.aulas || {}))
			.catch((err) => setError(err.message));

	useEffect(() => {
		cargarAulas();
	}, []);

	const listaAulas = Object.keys(aulas);

	const abrirNuevoAlumno = () => {
		setFormError("");
		setForm({
			alumno: "",
			salon: aula !== "TODOS" ? aula : listaAulas[0] || "",
			tutor: "",
		});
		setModalOpen(true);
	};

	const guardarAlumno = async (e) => {
		e.preventDefault();
		if (!form.alumno.trim() || !form.salon) {
			setFormError("Completa el nombre completo y el aula.");
			return;
		}
		setGuardando(true);
		setFormError("");
		try {
			const res = await apiDirector.agregarAlumno(form.alumno, form.salon, form.tutor);
			setModalOpen(false);
			setCreado({
				nombre: form.alumno.trim().toUpperCase(),
				salon: form.salon,
				usuario: res.usuario,
				clave_inicial: res.clave_inicial,
				mensaje: res.mensaje,
			});
			await cargarAulas();
		} catch (err) {
			setFormError(err.message || "No se pudo registrar el alumno.");
		} finally {
			setGuardando(false);
		}
	};

	const todosLosAlumnos = Object.entries(aulas).flatMap(([nombreAula, alumnos]) =>
		alumnos.map((alumno) => ({ ...alumno, aula: alumno.aula || nombreAula }))
	);
	const alumnosVisibles = aula === "TODOS" ? todosLosAlumnos : (aulas[aula] || []);

	const columns = [
		{ key: "codigo", label: "Código" },
		{
			key: "nombre",
			label: "Alumno",
			render: (row) => (
				<Typography sx={{ fontWeight: 700, color: COLORS.navy, fontSize: "0.85rem" }}>
					{row.nombre}
				</Typography>
			),
		},
		{
			key: "aula",
			label: "Aula",
			render: (row) => <Chip label={row.aula} size="small" sx={{ fontWeight: 700 }} />,
		},
		{
			key: "cursos",
			label: "Cursos",
			render: (row) => (
				<Stack direction="row" spacing={0.5} useFlexGap flexWrap="wrap">
					{row.cursos?.length ? row.cursos.map((curso) => (
						<Chip key={curso} label={curso} size="small" sx={{ color: "#1D4ED8", backgroundColor: "#DBEAFE", fontWeight: 700, mb: 0.5 }} />
					)) : <Typography sx={{ color: COLORS.slate, fontSize: "0.8rem" }}>Sin cursos</Typography>}
				</Stack>
			),
		},
		{
			key: "estado",
			label: "Estado",
			render: () => <Chip label="Matriculado" size="small" sx={{ color: "#0F766E", backgroundColor: "#DCEDEA", fontWeight: 700 }} />,
		},
	];

	return (
		<Box sx={{ maxWidth: 1100, mx: "auto", py: { xs: 2, md: 3 } }}>
			<Box sx={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: 2, mb: 3 }}>
				<Box>
					<Typography sx={{ color: COLORS.slate, fontSize: "0.8rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em" }}>
						Comunidad educativa
					</Typography>
					<Typography component="h1" sx={{ color: COLORS.navy, fontSize: { xs: "1.7rem", md: "2.2rem" }, fontWeight: 800, mt: 0.5 }}>
						Alumnos
					</Typography>
					<Typography sx={{ color: COLORS.slate, mt: 0.5 }}>
						Consulta y registra alumnos con usuario y contraseña automática para su portal.
					</Typography>
				</Box>
				<Button startIcon={<PersonAddAlt1RoundedIcon />} onClick={abrirNuevoAlumno}>
					Nuevo Alumno
				</Button>
			</Box>
			{error && <Typography sx={{ color: "#DC2626", mb: 2 }}>{error}</Typography>}
			{creado && (
				<Alert severity="success" onClose={() => setCreado(null)} sx={{ mb: 2.5, borderRadius: "12px" }}>
					<strong>Alumno registrado:</strong> {creado.nombre} ({creado.salon}) ·{" "}
					<strong>Usuario:</strong> {creado.usuario}
					{creado.clave_inicial ? (
						<>
							{" "}· <strong>Clave inicial:</strong> {creado.clave_inicial}
						</>
					) : null}{" "}
					(anótala para entregarla al estudiante; al ingresar verá automáticamente su interfaz de alumno).
				</Alert>
			)}
			<Box sx={{ display: "flex", gap: 1, mb: 2, overflowX: "auto" }}>
				<Button variant={aula === "TODOS" ? "primary" : "outline"} onClick={() => setAula("TODOS")}>
					Todos ({todosLosAlumnos.length})
				</Button>
				{Object.keys(aulas).map((nombreAula) => (
					<Button key={nombreAula} variant={aula === nombreAula ? "primary" : "outline"} onClick={() => setAula(nombreAula)}>
						Aula {nombreAula} ({aulas[nombreAula].length})
					</Button>
				))}
			</Box>
			<Card
				title={aula === "TODOS" ? "Todos los alumnos" : `Alumnos del aula ${aula}`}
				subtitle={`${alumnosVisibles.length} alumno(s)`}
				action={<Button component={Link} to="/director/notas" variant="outline" size="small">Modificar notas</Button>}
			>
				<Table columns={columns} rows={alumnosVisibles} />
			</Card>

			<Dialog open={modalOpen} onClose={() => setModalOpen(false)} maxWidth="xs" fullWidth>
				<Box component="form" onSubmit={guardarAlumno}>
					<DialogTitle sx={{ fontWeight: 800 }}>Registrar nuevo alumno</DialogTitle>
					<DialogContent dividers sx={{ display: "flex", flexDirection: "column", gap: 2, pt: 2 }}>
						{formError && <Alert severity="error">{formError}</Alert>}
						<TextField
							label="Apellidos y nombres"
							placeholder="Ej: PÉREZ GÓMEZ LUCÍA"
							size="small"
							fullWidth
							required
							value={form.alumno}
							onChange={(e) => setForm((p) => ({ ...p, alumno: e.target.value }))}
						/>
						<FormControl fullWidth size="small" required>
							<InputLabel>Aula / Salón</InputLabel>
							<Select
								value={form.salon}
								label="Aula / Salón"
								onChange={(e) => setForm((p) => ({ ...p, salon: e.target.value }))}
							>
								{listaAulas.map((s) => (
									<MenuItem key={s} value={s}>
										Aula {s}
									</MenuItem>
								))}
							</Select>
						</FormControl>
						<TextField
							label="Tutor (opcional)"
							placeholder="Ej: AUGUSTO"
							size="small"
							fullWidth
							value={form.tutor}
							onChange={(e) => setForm((p) => ({ ...p, tutor: e.target.value }))}
						/>
						<Typography sx={{ fontSize: "0.78rem", color: COLORS.slate }}>
							Se creará su usuario, su contraseña aleatoria y quedará matriculado en los cursos del aula seleccionada.
						</Typography>
					</DialogContent>
					<DialogActions sx={{ p: 2 }}>
						<Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
							Cancelar
						</Button>
						<Button type="submit" loading={guardando}>
							Registrar alumno
						</Button>
					</DialogActions>
				</Box>
			</Dialog>
		</Box>
	);
}
