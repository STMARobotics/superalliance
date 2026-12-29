import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { lazy, Suspense } from "react";
import Header from "./components/header";
import { SignedIn, SignedOut, useIdentity } from "@/lib/identity";
import { useSuperAlliance } from "./contexts/SuperAllianceProvider";
import { LoadingOverlay } from "@mantine/core";

const Home = lazy(() => import("./pages/client/Home"));
const SignInPage = lazy(() => import("./pages/handlers/login/page"));
const StandForm = lazy(() => import("./pages/forms/Stand"));
const NotFound = lazy(() => import("./pages/NotFound"));
const DataStandForm = lazy(() => import("./pages/data/form/stand/ViewForm"));
const DataForms = lazy(() => import("./pages/data/forms/ViewForms"));
const DataTeams = lazy(() => import("./pages/data/teams/ViewTeams"));
const PitForm = lazy(() => import("./pages/forms/Pit"));
const TeamSelection = lazy(() => import("./pages/analysis/selection/TeamSelection"));
const AdministrationSettings = lazy(() => import("./pages/admin/Settings"));
const AIScouting = lazy(() => import("./pages/admin/AIScouting"));
const CommentsForm = lazy(() => import("./pages/forms/Comments"));
const DataSorting = lazy(() => import("./pages/data/sorting/ViewSorting"));
const DataTeamProjections = lazy(() => import("./pages/data/projections/ViewTeamProjections"));
const DataMiddlePath = lazy(() => import("./pages/data/middle/ViewMiddlePath"));

function AdminRoute({ children }: { children: React.ReactNode }) {
  const { scout } = useIdentity();
  if (!scout?.isAdmin) {
    return <Navigate to="/" />;
  }
  return <>{children}</>;
}

function AppRouter() {
  const { loading } = useSuperAlliance();
  return (
    <Router>
      {/* HEADER */}
      <Header />
      <Suspense
        fallback={
          <div className="h-[calc(100vh-3.6rem)] w-full">
            <LoadingOverlay
              visible={true}
              zIndex={1000}
              overlayProps={{ radius: "sm", blur: 2, bg: "#000000" }}
              loaderProps={{ color: "red", type: "bars" }}
            />
          </div>
        }
      >
        <Routes>
        {/* CLIENT ROUTES */}
        <Route index element={<Home />} />
        <Route path="/login" element={<SignInPage />} />
        <Route path="/login/*" element={<SignInPage />} />
        {/* NEW FORM ROUTES */}
        <Route
          path="/new/stand"
          element={
            <>
              <SignedIn>
                <StandForm />
              </SignedIn>
              <SignedOut>
                <Navigate to="/login" />
              </SignedOut>
            </>
          }
        />
        <Route
          path="/new/comments"
          element={
            <>
              <SignedIn>
                <CommentsForm />
              </SignedIn>
              <SignedOut>
                <Navigate to="/login" />
              </SignedOut>
            </>
          }
        />
        <Route
          path="/new/pit"
          element={
            <>
              <SignedIn>
                <PitForm />
              </SignedIn>
              <SignedOut>
                <Navigate to="/login" />
              </SignedOut>
            </>
          }
        />
        {/* DATA ROUTES */}
        <Route
          path="/data/form/stand/:formId"
          element={
            <div className="h-[calc(100vh-3.6rem)] w-full">
              <SignedIn>
                <AdminRoute>
                  <DataStandForm />
                </AdminRoute>
              </SignedIn>
              <SignedOut>
                <Navigate to="/login" />
              </SignedOut>
            </div>
          }
        />
        <Route
          path="/data"
          element={
            <div className="h-[calc(100vh-3.6rem)] w-full">
              <SignedIn>
                <AdminRoute>
                  <Navigate to="/data/forms" />
                </AdminRoute>
              </SignedIn>
              <SignedOut>
                <Navigate to="/login" />
              </SignedOut>
            </div>
          }
        />
        <Route
          path="/data/forms"
          element={
            <div className="h-[calc(100vh-3.6rem)] w-full">
              <SignedIn>
                <AdminRoute>
                  {loading ? (
                    <div>
                      <LoadingOverlay
                        visible={true}
                        zIndex={1000}
                        overlayProps={{ radius: "sm", blur: 2, bg: "#000000" }}
                        loaderProps={{ color: "red", type: "bars" }}
                      />
                    </div>
                  ) : (
                    <>
                      <DataForms />
                    </>
                  )}
                </AdminRoute>
              </SignedIn>
              <SignedOut>
                <Navigate to="/login" />
              </SignedOut>
            </div>
          }
        />
        <Route
          path="/data/teams"
          element={
            <div className="h-[calc(100vh-3.6rem)] w-full">
              <SignedIn>
                <AdminRoute>
                  {loading ? (
                    <div>
                      <LoadingOverlay
                        visible={true}
                        zIndex={1000}
                        overlayProps={{ radius: "sm", blur: 2, bg: "#000000" }}
                        loaderProps={{ color: "red", type: "bars" }}
                      />
                    </div>
                  ) : (
                    <>
                      <DataTeams />
                    </>
                  )}
                </AdminRoute>
              </SignedIn>
              <SignedOut>
                <Navigate to="/login" />
              </SignedOut>
            </div>
          }
        />
        <Route
          path="/data/sorting"
          element={
            <div className="h-[calc(100vh-3.6rem)] w-full">
              <SignedIn>
                <AdminRoute>
                  {loading ? (
                    <div>
                      <LoadingOverlay
                        visible={true}
                        zIndex={1000}
                        overlayProps={{ radius: "sm", blur: 2, bg: "#000000" }}
                        loaderProps={{ color: "red", type: "bars" }}
                      />
                    </div>
                  ) : (
                    <>
                      <DataSorting />
                    </>
                  )}
                </AdminRoute>
              </SignedIn>
              <SignedOut>
                <Navigate to="/login" />
              </SignedOut>
            </div>
          }
        />
        <Route
          path="/data/team/projections"
          element={
            <div className="h-[calc(100vh-3.6rem)] w-full">
              <SignedIn>
                <AdminRoute>
                  {loading ? (
                    <div>
                      <LoadingOverlay
                        visible={true}
                        zIndex={1000}
                        overlayProps={{ radius: "sm", blur: 2, bg: "#000000" }}
                        loaderProps={{ color: "red", type: "bars" }}
                      />
                    </div>
                  ) : (
                    <>
                      <DataTeamProjections />
                    </>
                  )}
                </AdminRoute>
              </SignedIn>
              <SignedOut>
                <Navigate to="/login" />
              </SignedOut>
            </div>
          }
        />
        <Route
          path="/data/team/middlepath"
          element={
            <div className="h-[calc(100vh-3.6rem)] w-full">
              <SignedIn>
                <AdminRoute>
                  <DataMiddlePath />
                </AdminRoute>
              </SignedIn>
              <SignedOut>
                <Navigate to="/login" />
              </SignedOut>
            </div>
          }
        />
        {/* ANALYSIS ROUTES */}
        <Route
          path="/analysis"
          element={
            <div className="h-[calc(100vh-3.6rem)] w-full">
              <SignedIn>
                <AdminRoute>
                  <Navigate to="/analysis/selection" />
                </AdminRoute>
              </SignedIn>
              <SignedOut>
                <Navigate to="/login" />
              </SignedOut>
            </div>
          }
        />
        <Route
          path="/analysis/selection"
          element={
            <div className="h-[calc(100vh-3.6rem)] w-full relative">
              <SignedIn>
                <AdminRoute>
                  {loading ? (
                    <div>
                      <LoadingOverlay
                        visible={true}
                        zIndex={1000}
                        overlayProps={{ radius: "sm", blur: 2, bg: "#000000" }}
                        loaderProps={{ color: "red", type: "bars" }}
                      />
                    </div>
                  ) : (
                    <>
                      <TeamSelection />
                    </>
                  )}
                </AdminRoute>
              </SignedIn>
              <SignedOut>
                <Navigate to="/login" />
              </SignedOut>
            </div>
          }
        />
        {/* ADMINISTRATION ROUTES */}
        <Route
          path="/admin"
          element={
            <div className="h-[calc(100vh-3.6rem)] w-full">
              <SignedIn>
                <AdminRoute>
                  <Navigate to="/admin/settings" />
                </AdminRoute>
              </SignedIn>
              <SignedOut>
                <Navigate to="/login" />
              </SignedOut>
            </div>
          }
        />
        <Route
          path="/admin/settings"
          element={
            <div className="h-[calc(100vh-3.6rem)] w-full">
              <SignedIn>
                <AdminRoute>
                  <AdministrationSettings />
                </AdminRoute>
              </SignedIn>
              <SignedOut>
                <Navigate to="/login" />
              </SignedOut>
            </div>
          }
        />
        <Route
          path="/admin/ai-scouting"
          element={
            <div className="h-[calc(100vh-3.6rem)] w-full">
              <SignedIn>
                <AdminRoute>
                  <AIScouting />
                </AdminRoute>
              </SignedIn>
              <SignedOut>
                <Navigate to="/login" />
              </SignedOut>
            </div>
          }
        />
        {/* 404 ROUTES */}
        <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </Router>
  );
}

export default AppRouter;
