import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import NotFound from "@/pages/not-found";
import HomePage from "@/pages/home-page";
import RiiversePage from "@/pages/riiverse-page";
import TviiPage from "@/pages/tvii-page";
import DiscordPage from "@/pages/discord-page";
import SettingsPage from "@/pages/settings-page";
import AuthPage from "@/pages/auth-page";
import ProfilePage from "@/pages/profile-page";
import WiiUPage from "@/pages/wiiu-page";
import ThreeDSPage from "@/pages/3ds-page";
import WiiPage from "@/pages/wii-page";
import HomeMailPage from "@/pages/home-mail-page";
import HomeNewsPage from "@/pages/home-news-page";
import OptionPlusPage from "@/pages/option-plus-page";
import HomeWeatherPage from "@/pages/home-weather-page";
import HomeGPTPage from "@/pages/home-gpt-page";
import { ProtectedRoute } from "./lib/protected-route";
import { AuthProvider } from "./hooks/use-auth";
import { LanguageProvider } from "./hooks/use-language";

function Router() {
  return (
    <Switch>
      <Route path="/auth" component={AuthPage} />
      <Route path="/" component={HomePage} />
      <Route path="/profile" component={ProfilePage} />
      <Route path="/wiiu" component={WiiUPage} />
      <Route path="/3ds" component={ThreeDSPage} />
      <Route path="/wii" component={WiiPage} />
      <Route path="/riiverse" component={RiiversePage} />
      <Route path="/tvii" component={TviiPage} />
      <Route path="/discord" component={DiscordPage} />
      <Route path="/home-mail" component={HomeMailPage} />
      <Route path="/home-news" component={HomeNewsPage} />
      <Route path="/option-plus" component={OptionPlusPage} />
      <Route path="/home-weather" component={HomeWeatherPage} />
      <Route path="/home-gpt" component={HomeGPTPage} />
      <Route path="/settings" component={SettingsPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <LanguageProvider>
          <Router />
          <Toaster />
        </LanguageProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
