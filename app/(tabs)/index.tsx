import { Button } from 'heroui-native/button';
import { Card } from 'heroui-native/card';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { authClient } from '@/lib/auth-client';
import { useAuthFlow } from '@/providers/auth-flow-provider';

export default function HomeScreen() {
  const { accountStatus } = useAuthFlow();

  return (
    <SafeAreaView className="flex-1 bg-background px-5 py-6">
      <View className="gap-5">
        <View className="overflow-hidden rounded-[28px] border border-accent/35 bg-accent px-6 py-7">
          <View className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-white/35" />
          <Text className="text-xs uppercase tracking-[3px] text-accent-foreground/70">
            Auth Ready
          </Text>
          <Text className="mt-3 text-3xl font-semibold text-accent-foreground">
            Welcome, {accountStatus?.name ?? 'there'}.
          </Text>
          <Text className="mt-2 text-base leading-6 text-accent-foreground/80">
            You are now inside the protected tab experience after completing the login and account
            workflow.
          </Text>
        </View>

        <Card className="rounded-[28px] border border-black/6 bg-surface shadow-sm">
          <Card.Body className="gap-3 p-5">
            <Card.Title>Your verified email</Card.Title>
            <Card.Description>{accountStatus?.email}</Card.Description>
          </Card.Body>
        </Card>

        <Button
          className="h-14 items-center justify-center rounded-2xl border border-black/6 bg-surface-secondary px-4"
          onPress={() => authClient.signOut()}
          variant="secondary">
          <Text className="text-base font-semibold text-foreground">Sign out</Text>
        </Button>
      </View>
    </SafeAreaView>
  );
}
