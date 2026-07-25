import { RouterProvider } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { ThemeProvider } from "@/context/ThemeContext";
import { AuthProvider } from "@/context/AuthContext";
import { TooltipProvider } from "@/components/ui/tooltip";
import { DataBootstrap } from "@/app/DataBootstrap";
import { router } from "@/app/router";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 60_000, retry: 1, refetchOnWindowFocus: false },
  },
});

function App() {
  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <TooltipProvider delayDuration={200}>
            <DataBootstrap>
              <RouterProvider router={router} />
            </DataBootstrap>
            <Toaster
              position="top-right"
              toastOptions={{
                classNames: {
                  toast: "!bg-card !border-border !text-card-foreground !rounded-lg",
                  title: "!font-medium",
                  description: "!text-muted-foreground",
                },
              }}
            />
          </TooltipProvider>
        </AuthProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
