import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { CssBaseline, ThemeProvider, createTheme } from "@mui/material";
import { App } from "./App";
import "./styles.css";

const theme = createTheme({
  palette: {
    primary: { main: "#006451", contrastText: "#fff" },
    background: { default: "#f5f7f9", paper: "#ffffff" },
    text: { primary: "#152c32", secondary: "#596b72" }
  },
  typography: { fontFamily: 'Inter, "Segoe UI", Arial, sans-serif', button: { textTransform: "none", fontWeight: 700 } },
  shape: { borderRadius: 10 }
});

createRoot(document.getElementById("root")!).render(
  <StrictMode><ThemeProvider theme={theme}><CssBaseline /><App /></ThemeProvider></StrictMode>
);
