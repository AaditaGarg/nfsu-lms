import { createBrowserRouter, Navigate, Outlet } from "react-router-dom";
import { ScrollToTop } from "./ScrollToTop";
import { RouteError } from "./RouteError";
import { PublicLayout } from "./layouts/PublicLayout";
import { DashboardLayout } from "./layouts/DashboardLayout";
import { ProtectedRoute } from "./guards/ProtectedRoute";
import { INSTRUCTOR_NAV, ADMIN_NAV } from "@/components/dashboard/Sidebar";
import { ROLES } from "@/lib/rbac";

import { Landing } from "@/features/marketing/Landing";
import { CourseCatalog } from "@/features/catalog/CourseCatalog";
import { CourseDetail } from "@/features/catalog/CourseDetail";
import { Checkout } from "@/features/checkout/Checkout";
import { CoursePlayer } from "@/features/player/CoursePlayer";
import { EventsList } from "@/features/events/EventsList";
import { EventDetail } from "@/features/events/EventDetail";
import { EventRegister } from "@/features/events/EventRegister";
import { MyEvents } from "@/features/events/MyEvents";
import { AdminEvents } from "@/features/admin/AdminEvents";
import { AdminEventDetail } from "@/features/admin/AdminEventDetail";
import { VerifyCertificate } from "@/features/verify/VerifyCertificate";
import { AboutNFSU } from "@/features/marketing/AboutNFSU";
import { SignIn } from "@/features/auth/SignIn";
import { AdminSignIn } from "@/features/auth/AdminSignIn";
import { ProgramPicker } from "@/features/application/ProgramPicker";
import { LearnerDashboard } from "@/features/dashboard/LearnerDashboard";
import { MyCourses } from "@/features/dashboard/MyCourses";
import { ExamsHub } from "@/features/exams/ExamsHub";
import { ExamRunner } from "@/features/exams/ExamRunner";
import { MyCertificates } from "@/features/certificates/MyCertificates";
import { CertificateView } from "@/features/certificates/CertificateView";
import { CohortView } from "@/features/cohort/CohortView";
import { AssignmentSubmit } from "@/features/cohort/AssignmentSubmit";
import { CohortsList } from "@/features/instructor/CohortsList";
import { CohortDetail } from "@/features/instructor/CohortDetail";
import { InstructorEarnings } from "@/features/instructor/InstructorEarnings";
import { InstructorOverview } from "@/features/instructor/InstructorOverview";
import { CourseAuthoring } from "@/features/instructor/CourseAuthoring";
import { CourseEditor } from "@/features/instructor/CourseEditor";
import { QuestionBank } from "@/features/instructor/QuestionBank";
import { ExamBuilder } from "@/features/instructor/ExamBuilder";
import { PayoutLedger } from "@/features/admin/PayoutLedger";
import { AdminOverview } from "@/features/admin/AdminOverview";
import { UserManagement } from "@/features/admin/UserManagement";
import { CourseModeration } from "@/features/admin/CourseModeration";
import { Coupons } from "@/features/admin/Coupons";
import { Reports } from "@/features/admin/Reports";
import { AuditLog } from "@/features/admin/AuditLog";
import { AdminSettings } from "@/features/admin/AdminSettings";
import { NotFound } from "@/features/misc/NotFound";
import { Placeholder } from "@/features/misc/Placeholder";
import { ApplicationForm } from "@/features/application/ApplicationForm";
import { VerifyIdentity } from "@/features/application/VerifyIdentity";
import { EnrolPayment } from "@/features/application/EnrolPayment";
import { MyApplications } from "@/features/application/MyApplications";
import { ApplicationStatus } from "@/features/application/ApplicationStatus";
import { ApplicationReview } from "@/features/admin/ApplicationReview";

function Root() {
  return (
    <>
      <ScrollToTop />
      <Outlet />
    </>
  );
}

// Placeholder factory for screens delivered in later phases.
const soon = (title, description, phase, back = "/", backLabel = "Go back") => (
  <Placeholder title={title} description={description} phase={phase} back={back} backLabel={backLabel} />
);

export const router = createBrowserRouter([
  {
    element: <Root />,
    errorElement: <RouteError />,
    children: [
      // ---- Public site ----
      {
        element: <PublicLayout />,
        children: [
          { index: true, element: <Landing /> },
          { path: "courses", element: <CourseCatalog /> },
          { path: "courses/:slug", element: <CourseDetail /> },
          { path: "apply", element: <ProgramPicker /> },
          { path: "events", element: <EventsList /> },
          { path: "events/:slug", element: <EventDetail /> },
          { path: "verify", element: <VerifyCertificate /> },
          { path: "verify/:id", element: <VerifyCertificate /> },
          { path: "campus", element: soon("For Campus", "How NFSU runs on-campus cohorts on the platform.", "P4 · Offline cohorts") },
          { path: "instructors", element: soon("Our Instructors", "Instructor profiles and credentials.", "P3 · Instructor depth") },
          { path: "about", element: <AboutNFSU /> },
          { path: "contact", element: soon("Contact", "Support and enquiries.") },
          { path: "terms", element: soon("Terms of Use") },
          { path: "privacy", element: soon("Privacy Policy") },
          { path: "refund-policy", element: soon("Refund Policy") },
          { path: "*", element: <NotFound /> },
        ],
      },

      // ---- Auth ----
      { path: "sign-in", element: <SignIn /> },
      // Students have no separate sign-up: the email-code sign-in creates the account.
      { path: "sign-up", element: <Navigate to="/sign-in" replace /> },
      { path: "admin/sign-in", element: <AdminSignIn /> },
      { path: "reset-password", element: soon("Reset password", "Staff password reset via email.", null, "/admin/sign-in", "Back to staff sign in") },

      // ---- Authenticated app ----
      {
        element: <ProtectedRoute />,
        children: [
          {
            element: <DashboardLayout />,
            children: [
              { path: "dashboard", element: <LearnerDashboard /> },
              { path: "dashboard/courses", element: <MyCourses /> },
              { path: "dashboard/applications", element: <MyApplications /> },
              { path: "dashboard/applications/:id", element: <ApplicationStatus /> },
              { path: "dashboard/exams", element: <ExamsHub /> },
              { path: "dashboard/certificates", element: <MyCertificates /> },
              { path: "dashboard/cohort", element: <CohortView /> },
              { path: "dashboard/cohort/:cohortId/assignment/:assignmentId", element: <AssignmentSubmit /> },
              { path: "dashboard/events", element: <MyEvents /> },
              { path: "dashboard/settings", element: soon("Settings", "Profile and account settings.", "P3", "/dashboard", "Back to dashboard") },
              { path: "dashboard/search", element: soon("Search", "Search across your courses and content.", "P1", "/dashboard", "Back to dashboard") },
            ],
          },
          { path: "checkout/:slug", element: <Checkout /> },
          { path: "apply/:slug", element: <ApplicationForm /> },
          { path: "application/:id/verify", element: <VerifyIdentity /> },
          { path: "application/:id/enrol", element: <EnrolPayment /> },
          { path: "learn/:slug", element: <CoursePlayer /> },
          { path: "exam/:courseId", element: <ExamRunner /> },
          { path: "certificate/:id", element: <CertificateView /> },
          { path: "events/:slug/register", element: <EventRegister /> },
        ],
      },

      // ---- Instructor workspace ----
      {
        element: <ProtectedRoute roles={[ROLES.INSTRUCTOR, ROLES.ADMIN]} redirectTo="/admin/sign-in" />,
        children: [
          {
            element: <DashboardLayout nav={INSTRUCTOR_NAV} />,
            children: [
              { path: "instructor", element: <InstructorOverview /> },
              { path: "instructor/earnings", element: <InstructorEarnings /> },
              { path: "instructor/courses", element: <CourseAuthoring /> },
              { path: "instructor/courses/:id", element: <CourseEditor /> },
              { path: "instructor/questions", element: <QuestionBank /> },
              { path: "instructor/exams", element: <ExamBuilder /> },
              { path: "instructor/cohorts", element: <CohortsList /> },
              { path: "instructor/cohorts/:id", element: <CohortDetail /> },
              { path: "instructor/settings", element: soon("Instructor Settings", "Your instructor profile and payout details.", "P3", "/instructor", "Instructor home") },
            ],
          },
        ],
      },

      // ---- Admin console ----
      {
        element: <ProtectedRoute roles={[ROLES.STAFF, ROLES.ADMIN]} redirectTo="/admin/sign-in" />,
        children: [
          {
            element: <DashboardLayout nav={ADMIN_NAV} />,
            children: [
              { path: "admin", element: <AdminOverview /> },
              { path: "admin/finance", element: <PayoutLedger /> },
              { path: "admin/applications", element: <ApplicationReview /> },
              { path: "admin/users", element: <UserManagement /> },
              { path: "admin/courses", element: <CourseModeration /> },
              { path: "admin/coupons", element: <Coupons /> },
              { path: "admin/events", element: <AdminEvents /> },
              { path: "admin/events/:id", element: <AdminEventDetail /> },
              { path: "admin/certificates", element: soon("Certificate Management", "Templates, issued list and revocations.", "P3 · Admin depth", "/admin", "Admin home") },
              { path: "admin/reports", element: <Reports /> },
              { path: "admin/audit", element: <AuditLog /> },
              { path: "admin/settings", element: <AdminSettings /> },
            ],
          },
        ],
      },
    ],
  },
]);
