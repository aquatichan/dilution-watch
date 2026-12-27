import { lazy } from "react";
import { Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import HomePage from "./pages/HomePage";
import NotFoundPage from "./pages/NotFoundPage";

const QueuePage = lazy(() => import("./pages/QueuePage"));
const TestPage = lazy(() => import("./pages/TestPage"));
const CutPage = lazy(() => import("./pages/CutPage"));
const MethodPage = lazy(() => import("./pages/MethodPage"));

/** Route table. Exported separately from main.tsx so tests can mount it in a MemoryRouter. */
export function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="queue" element={<QueuePage />} />
        <Route path="test" element={<TestPage />} />
        <Route path="cut" element={<CutPage />} />
        <Route path="method" element={<MethodPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
