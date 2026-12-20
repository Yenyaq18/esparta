import { lazy, Suspense } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";

import { AuthProvider } from "../context/AuthContext";
import PrivateRoute from "./PrivateRoute";
import MainLayout from "../componentes/layout/MainLayout";
import Loader from "../componentes/ui/Loader";

// Auth
import Login from "../pages/auth/Login";

// Carga diferida por módulo para acelerar apertura en celular y producción
const AdminDashboard = lazy(() => import("../Admin/Dashboard"));
const Students = lazy(() => import("../Admin/students"));
const Grades = lazy(() => import("../Admin/Grades"));
const AdminSection = lazy(() => import("../Admin/Section"));
const Informes = lazy(() => import("../Admin/Informes"));
const AsistenciaGeneral = lazy(() => import("../componentes/admin/AsistenciaGeneral"));
const Cursos = lazy(() => import("../componentes/admin/Cursos"));

const StudentDashboard = lazy(() => import("../Estudiantes/Dashboard"));
const Bimestre = lazy(() => import("../Estudiantes/Bimestre"));
const Notas = lazy(() => import("../Estudiantes/Notas"));
const Asistencia = lazy(() => import("../Estudiantes/Asistencia"));
const Graficos = lazy(() => import("../Estudiantes/Graficos"));

const DirectorDashboard = lazy(() => import("../director/Dashboard"));
const DirectorBimestres = lazy(() => import("../director/Bimestres"));
const DirectorCursos = lazy(() => import("../director/Cursos"));
const DirectorProfesores = lazy(() => import("../director/Profesores"));
const DirectorAlumnos = lazy(() => import("../director/Alumnos"));
const DirectorNotas = lazy(() => import("../director/Notas"));
const DirectorCopiaSeguridad = lazy(() => import("../director/CopiaSeguridad"));

// Hace que Bimestre se vuelva a cargar cuando cambia la URL
function BimestreRoute() {
  const location = useLocation();

  return <Bimestre key={location.pathname} />;
}

export default function AppRouter() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Suspense fallback={<Loader label="Cargando vista..." />}>
          <Routes>
          {/* LOGIN */}
          <Route path="/login" element={<Login />} />

          {/* ==================== ADMIN ==================== */}
          <Route
            element={
              <PrivateRoute requireRole="admin">
                <MainLayout role="admin" />
              </PrivateRoute>
            }
          >
            <Route
              path="/admin/dashboard"
              element={<AdminDashboard />}
            />

            <Route
              path="/admin/alumnos"
              element={<Students />}
            />

            <Route
              path="/admin/cursos"
              element={<Cursos />}
            />

            <Route
              path="/admin/asistencia"
              element={
                <AsistenciaGeneral />
              }
            />

            <Route
              path="/admin/notas"
              element={<Grades />}
            />

            <Route
              path="/admin/reportes"
              element={
                <Informes />
              }
            />

            <Route
              path="/admin/configuracion"
              element={
                <AdminSection
                  title="Configuración"
                  description="Administra la configuración de tu panel."
                />
              }
            />
          </Route>

          {/* ==================== ESTUDIANTE ==================== */}
          <Route
            element={
              <PrivateRoute requireRole="estudiante">
                <MainLayout role="estudiante" />
              </PrivateRoute>
            }
          >
            <Route
              path="/estudiante/dashboard"
              element={<StudentDashboard />}
            />

            {/* BIMESTRES */}
            <Route
              path="/estudiante/bimestre/:numero"
              element={<BimestreRoute />}
            />

            <Route
              path="/estudiante/notas"
              element={<Notas />}
            />

            <Route
              path="/estudiante/asistencia"
              element={<Asistencia />}
            />

            <Route
              path="/estudiante/graficos"
              element={<Graficos />}
            />
          </Route>

          {/* ==================== DIRECTOR ==================== */}
          <Route
            element={
              <PrivateRoute requireRole="director">
                <MainLayout role="director" />
              </PrivateRoute>
            }
          >
            <Route
              path="/director/dashboard"
              element={<DirectorDashboard />}
            />
            <Route path="/director/bimestres" element={<DirectorBimestres />} />
            <Route path="/director/cursos" element={<DirectorCursos />} />
            <Route path="/director/profesores" element={<DirectorProfesores />} />
            <Route path="/director/alumnos" element={<DirectorAlumnos />} />
            <Route path="/director/notas" element={<DirectorNotas />} />
            <Route path="/director/copia-seguridad" element={<DirectorCopiaSeguridad />} />
          </Route>

          {/* RUTA POR DEFECTO */}
          <Route
            path="*"
            element={<Navigate to="/login" replace />}
          />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
  );
}