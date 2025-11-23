import { AppProvider } from "@shopify/polaris";
import "@shopify/polaris/build/esm/styles.css";
import { Switch, Route } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import AdminDashboard from "./pages/AdminDashboard";
import WidgetEditor from "./pages/WidgetEditor";
import NotFound from "./pages/not-found";
import enTranslations from "@shopify/polaris/locales/en.json";
import { useEffect } from "react";
import createApp from "@shopify/app-bridge";
import { initializeApp } from "./lib/api";

function Router() {
  return (
    <Switch>
      <Route path="/" component={AdminDashboard} />
      <Route path="/new" component={WidgetEditor} />
      <Route path="/edit/:id" component={WidgetEditor} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  useEffect(() => {
    // Initialize Shopify App Bridge
    const urlParams = new URLSearchParams(window.location.search);
    const host = urlParams.get("host");
    const apiKey = import.meta.env.VITE_SHOPIFY_API_KEY;
    
    if (host && apiKey) {
      const app = createApp({
        apiKey,
        host,
      });
      
      initializeApp(app);
    }
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <AppProvider i18n={enTranslations}>
        <Router />
        <Toaster />
      </AppProvider>
    </QueryClientProvider>
  );
}

export default App;
