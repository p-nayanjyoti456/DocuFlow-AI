import { BrowserRouter, Routes, Route } from "react-router-dom";

import MainLayout from "./layouts/MainLayout";
import Dashboard from "./pages/Dashboard";
import Documents from "./pages/Documents";
import DocumentDetails from "./pages/DocumentDetails";
import Assistant from "./pages/Assistant";
import RiskAnalysis from "./pages/RiskAnalysis";
import PolicyComparison from "./pages/PolicyComparison";
import Reviews from "./pages/Reviews";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/documents" element={<Documents />} />
          <Route path="/documents/:documentId" element={<DocumentDetails />} />
          <Route path="/assistant" element={<Assistant />} />
          <Route path="/risk-analysis" element={<RiskAnalysis/>} />
          <Route path="/policy-comparison" element={<PolicyComparison/>} />
          <Route path="/reviews" element={<Reviews />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}