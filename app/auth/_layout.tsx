import { Stack } from 'expo-router';

export default function AuthLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="login" />
      <Stack.Screen name="phone-entry" />
      <Stack.Screen name="otp-verification" />
      <Stack.Screen name="register-form" />
      <Stack.Screen name="register" />
    </Stack>
  );
}