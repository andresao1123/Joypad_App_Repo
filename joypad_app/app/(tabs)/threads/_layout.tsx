import useColors from "@/hooks/useColors";
import { Stack } from "expo-router";

export default function ThreadsStackLayout() {
  const colors = useColors();

  return (
    <Stack
      screenOptions={{
        headerShown: true,
        headerTintColor: colors.text,
        headerStyle: {
          backgroundColor: colors.background,
        },
        contentStyle: {
          backgroundColor: colors.background,
        },
      }}
    >
      <Stack.Screen
        name="index"
        options={{
          title: "Threads",
        }}
      />
      <Stack.Screen
        name="[gameId]"
        options={{
          title: "Discussions",
          headerBackTitle: "Threads",
        }}
      />
      <Stack.Screen
        name="[gameId]/thread/[threadId]"
        options={{
          title: "Conversation",
          headerBackTitle: "Back",
        }}
      />
    </Stack>
  );
}

