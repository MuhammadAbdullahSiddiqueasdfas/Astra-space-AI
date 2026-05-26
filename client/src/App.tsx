import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import Catalog from "./pages/Catalog";
import LaptopDetail from "./pages/LaptopDetail";
import Recommend from "./pages/Recommend";
import Compare from "./pages/Compare";
import Wishlist from "./pages/Wishlist";
import Admin from "./pages/Admin";
import Navbar from "./components/Navbar";

function Router() {
  return (
    <>
      <Navbar />
      <Switch>
        <Route path={"/"} component={Home} />
        <Route path={"/catalog"} component={Catalog} />
        <Route path={"/laptop/:id"} component={LaptopDetail} />
        <Route path={"/recommend"} component={Recommend} />
        <Route path={"/compare"} component={Compare} />
        <Route path={"/wishlist"} component={Wishlist} />
        <Route path={"/admin"} component={Admin} />
        <Route path={"/404"} component={NotFound} />
        {/* Final fallback route */}
        <Route component={NotFound} />
      </Switch>
    </>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
        switchable
      >
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
