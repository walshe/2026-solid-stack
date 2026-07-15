// Example screen: same notifications feature as apps/web's home page, proving
// out the shared contracts package (@repo/contracts) and the Clerk-JWT-to-Nest
// calling pattern on a second, independent client.
import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useAuth } from "@clerk/clerk-expo";
import type { Notification } from "@repo/contracts";
import { apiFetch } from "../lib/api";

export function NotificationsScreen() {
  const { getToken } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    (async () => {
      const token = await getToken();
      const res = await apiFetch("/notifications", token);
      if (res.ok) setNotifications(await res.json());
    })();
  }, [getToken]);

  return (
    <View style={styles.container}>
      {notifications.map((n) => (
        <Text key={n.id}>{n.message}</Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center" },
});
