import React from "react";
import ReactDOM from "react-dom/client";
import { ChakraProvider, ColorModeScript } from "@chakra-ui/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import theme from "./themes/theme";
import { RouterProvider } from "react-router-dom";
import { router } from "./routes/Routes";
import { ToastContainer } from "react-toastify";
import { GoogleMapsProvider } from "./pages/GoogleMapContext";
import { AuthProvider } from "./life/context/AuthContext";
import { DescriptionProvider } from "./life/context/DescriptionContext";
import { BlueModeProvider } from "./life/context/BlueModeContext";
import BlueModeThemeProvider from "./life/context/BlueModeThemeProvider";
import "flag-icons/css/flag-icons.min.css";
import { UnsavedChangesProvider } from "./life/context/UnsavedChangesContext";

// ✅ Ajout de MSW pour le mode développement
// if (process.env.NODE_ENV === "development") {
//   import("./mocks/browser").then(({ worker }) => worker.start());
// }

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 3,
      gcTime: 300_000,
      staleTime: 10 * 1000,
    },
  },
});

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <AuthProvider>
      <BlueModeProvider>
        <BlueModeThemeProvider>
          <ChakraProvider theme={theme}>
            <GoogleMapsProvider apiKey="AIzaSyCOWqzOePEoJcn2xFhjB7USKuM5ypdFNbI">
              <ColorModeScript
                initialColorMode={theme.config.initialColorMode}
              />
              <QueryClientProvider client={queryClient}>
                <ToastContainer />
                <DescriptionProvider>
                  <UnsavedChangesProvider>
                    <RouterProvider router={router} />
                  </UnsavedChangesProvider>
                </DescriptionProvider>
                <ReactQueryDevtools />
              </QueryClientProvider>
            </GoogleMapsProvider>
          </ChakraProvider>
        </BlueModeThemeProvider>
      </BlueModeProvider>
    </AuthProvider>
  </React.StrictMode>
);
