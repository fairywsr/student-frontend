import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import Layout from "./components/Layout";
import AdmissionHomePage from "./pages/AdmissionHomePage";
import AdmissionApplyPage from "./pages/AdmissionApplyPage";
import AdmissionStatusPage from "./pages/AdmissionStatusPage";

function App() {
  const data = "Hello React";

  console.log(data);
  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            borderRadius: "0.75rem",
            background: "#0f172a",
            color: "#f8fafc",
            fontSize: "0.875rem",
          },
          success: {
            iconTheme: {
              primary: "#10b981",
              secondary: "#f8fafc",
            },
          },
          error: {
            iconTheme: {
              primary: "#f43f5e",
              secondary: "#f8fafc",
            },
          },
        }}
      />
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<AdmissionHomePage />} />
          <Route path="/admission/apply" element={<AdmissionApplyPage />} />
          <Route path="/admission/status" element={<AdmissionStatusPage />} />
          <Route
            path="/admission/status/:id"
            element={<AdmissionStatusPage />}
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
