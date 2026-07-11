import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import { ProtectedRoute } from "./ProtectedRoute";
import { PublicOnlyRoute } from "./PublicOnlyRoute";
import { AuthLayout } from "@/layouts/AuthLayout";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { PageSpinner } from "@/components/ui/Spinner";
import { APP_ROUTES } from "@/constants/appRoutes";

const LandingPage = lazy(() => import("@/pages/marketing/LandingPage"));
const LoginPage = lazy(() => import("@/pages/auth/LoginPage"));
const RegisterPage = lazy(() => import("@/pages/auth/RegisterPage"));
const GoogleCallbackPage = lazy(() => import("@/pages/auth/GoogleCallbackPage"));
const DashboardHomePage = lazy(() => import("@/pages/dashboard/DashboardHomePage"));
const WorkspacePage = lazy(() => import("@/pages/workspace/WorkspacePage"));
const DashboardEditorPage = lazy(() => import("@/pages/dashboard/DashboardEditorPage"));
const JoinWorkspacePage = lazy(() => import("@/pages/workspace/JoinWorkspacePage"));
const SharedDashboardPage = lazy(() => import("@/pages/share/SharedDashboardPage"));
const DatasetsPage = lazy(() => import("@/pages/dataset/DatasetsPage"));
const ProfilePage = lazy(() => import("@/pages/profile/ProfilePage"));
const SettingsPage = lazy(() => import("@/pages/settings/SettingsPage"));
const NotFoundPage = lazy(() => import("@/pages/NotFoundPage"));
const ForbiddenPage = lazy(() => import("@/pages/ForbiddenPage"));

export function AppRoutes() {
  return (
    <Suspense fallback={<PageSpinner />}>
      <Routes>
        <Route path={APP_ROUTES.home} element={<LandingPage />} />
        <Route path="/signin" element={<GoogleCallbackPage />} />
        <Route path="/403" element={<ForbiddenPage />} />
        <Route path={APP_ROUTES.join()} element={<JoinWorkspacePage />} />
        <Route path={APP_ROUTES.share()} element={<SharedDashboardPage />} />

        <Route element={<PublicOnlyRoute />}>
          <Route element={<AuthLayout />}>
            <Route path={APP_ROUTES.login} element={<LoginPage />} />
            <Route path={APP_ROUTES.register} element={<RegisterPage />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route path={APP_ROUTES.dashboardHome} element={<DashboardHomePage />} />
            <Route path={APP_ROUTES.workspace()} element={<WorkspacePage />} />
            <Route path={APP_ROUTES.datasets()} element={<DatasetsPage />} />
            <Route path={APP_ROUTES.dashboardEditor()} element={<DashboardEditorPage />} />
            <Route path={APP_ROUTES.profile} element={<ProfilePage />} />
            <Route path={APP_ROUTES.settings} element={<SettingsPage />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
