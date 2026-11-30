
import { createContext, useEffect, useState } from "react";
import { api } from "../utils/api";
import { apiAdmin } from "../utils/apiAdmin";

export const AuthContext = createContext(null);
const STORAGE_KEY = "academia_session";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); // { role: 'admin'|'director'|'estudiante', ...datos }
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const session = JSON.parse(saved);
        if (session.token) {
          setUser(session);
        } else {
          localStorage.removeItem(STORAGE_KEY);
        }
      } catch {
        localStorage.removeItem(STORAGE_KEY);
      }
    }
    setInitializing(false);
  }, []);

  const persist = (session) => {
    setUser(session);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  };

  // Login único: el servidor detecta si es profesor, director o alumno
  const loginAuto = async ({ email, password }) => {
    const res = await apiAdmin.loginAuto(email, password);
    const base = { role: res.role, token: res.token };
    const session =
      res.role === "admin"
        ? { ...base, profesor: res.profesor, cursos: res.cursos, salones: res.salones }
        : res.role === "director"
          ? { ...base, usuario: res.usuario, nombre: res.nombre, rol: res.rol }
          : { ...base, usuario: res.usuario, nombre: res.nombre, salon: res.salon };
    persist(session);
    return session;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        loginAuto,
        logout,
        initializing,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}