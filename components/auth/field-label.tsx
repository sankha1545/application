import { Text, View } from 'react-native';

export function FieldLabel({
  label,
  hint,
}: {
  label: string;
  hint?: string | null;
}) {
  return (
    <View className="mb-2 gap-1">
      <Text className="text-sm font-medium text-foreground">{label}</Text>
      {hint ? <Text className="text-xs leading-5 text-muted">{hint}</Text> : null}
    </View>
  );
}
