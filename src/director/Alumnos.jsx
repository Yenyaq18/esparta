import { Box, Chip, Stack, Typography } from "@mui/material";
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
	const aula = aulaElegida;

	useEffect(() => {
		apiDirector
			.aulas()
			.then((res) => setAulas(res.aulas || {}))
			.catch((err) => setError(err.message));
	}, []);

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
			<Typography sx={{ color: COLORS.slate, fontSize: "0.8rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em" }}>
				Comunidad educativa
			</Typography>
			<Typography component="h1" sx={{ color: COLORS.navy, fontSize: { xs: "1.7rem", md: "2.2rem" }, fontWeight: 800, mt: 0.5 }}>
				Alumnos
			</Typography>
			{error && <Typography sx={{ color: "#DC2626", mb: 1 }}>{error}</Typography>}
			<Typography sx={{ color: COLORS.slate, mt: 0.5, mb: 3 }}>
				Consulta todos los alumnos matriculados, sus aulas y cursos desde una sola vista.
			</Typography>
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
		</Box>
	);
}
