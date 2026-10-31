import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import {
  AdminBookForm,
  AdminBooksPage,
  AdminDashboard,
  AdminLoginPage,
  BookDetailPage,
  CollectionPage,
  HomePage,
} from "./pages/Home";
import { AdminHelpPage, AdminMembersPage, AdminSettingsPage, AdminVisitsPage, ForgotPasswordPage } from "./pages/AdminExtra";
import { BorrowingsPage, StudentSuggestionsPage, StudentSuggestionsPublicPage, TeacherActivityPage } from "./pages/RolePages";

function AppRoutes() {
  return (
    <Switch>
      <Route path="/" component={HomePage} />
      <Route path="/koleksi" component={CollectionPage} />
      <Route path="/buku/:id">{(params) => <BookDetailPage id={params.id} />}</Route>
      <Route path="/admin/login" component={AdminLoginPage} />
      <Route path="/admin/peminjaman" component={BorrowingsPage} />
      <Route path="/admin/aktivitas-murid" component={TeacherActivityPage} />
      <Route path="/admin/usulan" component={StudentSuggestionsPage} />
      <Route path="/murid/usul-judul" component={StudentSuggestionsPublicPage} />
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/admin/buku" component={AdminBooksPage} />
      <Route path="/admin/buku/tambah">{() => <AdminBookForm />}</Route>
      <Route path="/admin/buku/:id/edit">{(params) => <AdminBookForm edit bookId={params.id} />}</Route>
      <Route path="/admin/anggota" component={AdminMembersPage} />
      <Route path="/admin/kunjungan" component={AdminVisitsPage} />
      <Route path="/admin/pengaturan" component={AdminSettingsPage} />
      <Route path="/admin/bantuan">{() => <AdminHelpPage />}</Route>
      <Route path="/admin/lupa-password" component={ForgotPasswordPage} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <AppRoutes />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
