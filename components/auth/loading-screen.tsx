import { ActivityIndicator, Text, View } from 'react-native';

export function LoadingScreen({ label = 'Checking your session...' }: { label?: string }) {
  return (
    <View className="flex-1 items-center justify-center bg-background px-6">
      <View className="items-center rounded-[28px] border border-accent/20 bg-surface px-8 py-8 shadow-sm">
        <ActivityIndicator color="#c99610" size="large" />
        <Text className="mt-4 text-base font-medium text-foreground">{label}</Text>
        <Text className="mt-2 text-sm text-muted">Please wait while we prepare your screen.</Text>
      </View>
    </View>
  );
}
