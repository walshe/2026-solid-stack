// Root component — wraps the app in ClerkProvider with a persistent token
// cache (see lib/clerk-token-cache.ts) so sign-in survives app restarts.
import { StatusBar } from "expo-status-bar";
import { ClerkProvider } from "@clerk/clerk-expo";
import { tokenCache } from "./lib/clerk-token-cache";
import { NotificationsScreen } from "./screens/NotificationsScreen";

export default function App() {
  return (
    <ClerkProvider
      publishableKey={process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY!}
      tokenCache={tokenCache}
    >
      <NotificationsScreen />
      <StatusBar style="auto" />
    </ClerkProvider>
  );
}
