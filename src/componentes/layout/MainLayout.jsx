import { useState } from "react";
import { Box, Drawer, IconButton, Typography } from "@mui/material";
import MenuRoundedIcon from "@mui/icons-material/MenuRounded";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Header from "./Header";
import Footer from "./Footer";
import { COLORS } from "../../utils/constants";

/**
 * role: "admin" | "director" | "estudiante" — decide qué menú muestra el Sidebar.
 */
export default function MainLayout({ role = "estudiante" }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", backgroundColor: COLORS.bgApp }}>
      {/* Sidebar fijo en escritorio */}
      <Sidebar role={role} />

      {/* Sidebar deslizable en celular/tablet */}
      <Drawer
        anchor="left"
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        sx={{ display: { xs: "block", md: "none" } }}
        PaperProps={{
          sx: {
            width: 250,
            border: "none",
            backgroundColor: "transparent",
          },
        }}
      >
        <Sidebar role={role} mobile onNavigate={() => setMobileMenuOpen(false)} />
      </Drawer>

      <Box
        sx={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          minWidth: 0,
          ml: { md: "230px" },
          width: { xs: "100%", md: "calc(100% - 230px)" },
          overflowX: "clip",
        }}
      >
        {role !== "estudiante" ? (
          <Header role={role} onOpenMenu={() => setMobileMenuOpen(true)} />
        ) : (
          <Box
            sx={{
              display: { xs: "flex", md: "none" },
              alignItems: "center",
              gap: 1.5,
              px: 2,
              py: 1.5,
              backgroundColor: COLORS.bgApp,
            }}
          >
            <IconButton
              aria-label="Abrir menú"
              onClick={() => setMobileMenuOpen(true)}
              sx={{
                width: 40,
                height: 40,
                backgroundColor: "#FFFFFF",
                border: "1px solid #E2E8F0",
                color: COLORS.navy,
              }}
            >
              <MenuRoundedIcon />
            </IconButton>
            <Typography sx={{ fontWeight: 800, color: COLORS.navy, fontSize: "1rem" }}>
              Academia Esparta
            </Typography>
          </Box>
        )}
        <Box
          sx={{
            flex: 1,
            px: { xs: 1.5, sm: 3 },
            pt: role === "estudiante" ? { xs: 0.5, md: 3 } : 0,
            pb: 3,
            minWidth: 0,
          }}
        >
          <Outlet />
        </Box>
        <Footer />
      </Box>
    </Box>
  );
}