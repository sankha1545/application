import { Card } from 'heroui-native/card';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ExploreScreen() {
  return (
    <SafeAreaView className="flex-1 bg-background px-5 py-6">
      <View className="gap-4">
        <Card className="rounded-[28px] border border-black/6 bg-surface shadow-sm">
          <Card.Body className="gap-3 p-5">
            <Card.Title>Workflow summary</Card.Title>
            <Card.Description>
              Login is the opening screen. Signup uses email OTP with resend cooldown. Google OAuth
              users also pass through account completion before the app unlocks.
            </Card.Description>
          </Card.Body>
        </Card>

        <Card className="rounded-[28px] border border-accent/20 bg-surface-secondary">
          <Card.Body className="gap-3 p-5">
            <Card.Title>Backend summary</Card.Title>
            <Card.Description>
              Expo API routes host Better Auth, PostgreSQL stores the auth and onboarding schema,
              and the UI is built around HeroUI Native components.
            </Card.Description>
          </Card.Body>
        </Card>
      </View>
    </SafeAreaView>
  );
}
