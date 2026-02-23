import "./App.css";
import Layout from "./components/Layout/Layout";
import { Toaster } from "react-hot-toast";

function App() {
  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: "#1a1a2e",
            color: "#e0e6ef",
            border: "1px solid rgba(0,212,255,0.2)",
            borderRadius: "8px",
          },
          success: { iconTheme: { primary: "#22c55e", secondary: "#fff" } },
          error:   { iconTheme: { primary: "#ef4444", secondary: "#fff" } },
        }}
      />
      <Layout />
    </>
  );
}

export default App;
