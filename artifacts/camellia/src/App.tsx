import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { Suspense, lazy } from "react";

const MenuPage = lazy(() => import("@/pages/menu"));
const LoginPage = lazy(() => import("@/pages/admin/login"));
const DashboardPage = lazy(() => import("@/pages/admin/dashboard"));
const MenuItemsPage = lazy(() => import("@/pages/admin/menu-items"));
const CategoriesPage = lazy(() => import("@/pages/admin/categories"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
  },
});

function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground gap-4">
      <h1 className="text-4xl font-serif font-semibold">404</h1>
      <p className="text-muted-foreground">Page not found.</p>
      <a href="/" className="text-primary hover:underline text-sm">Back to menu</a>
    </div>
  );
}

function Router() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Switch>
        <Route path="/" component={MenuPage} />
        <Route path="/admin/login" component={LoginPage} />
        <Route path="/admin/dashboard" component={DashboardPage} />
        <Route path="/admin/menu-items" component={MenuItemsPage} />
        <Route path="/admin/categories" component={CategoriesPage} />
        <Route component={NotFound} />
      </Switch>
    </Suspense>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <TooltipProvider>
            <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
              <Router />
            </WouterRouter>
            <Toaster />
          </TooltipProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
