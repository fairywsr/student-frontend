import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import AdmissionHomePage from "./pages/AdmissionHomePage";
import AdmissionApplyPage from "./pages/AdmissionApplyPage";
import AdmissionStatusPage from "./pages/AdmissionStatusPage";

function App() {
  return (
    <BrowserRouter>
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
