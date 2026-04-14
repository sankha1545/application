import { Input } from 'heroui-native/input';
import { Text, View } from 'react-native';

import { FieldLabel } from '@/components/auth/field-label';

type HeroInputProps = React.ComponentProps<typeof Input> & {
  label: string;
  hint?: string;
  error?: string | null;
  inputClassName?: string;
  rightAdornment?: React.ReactNode;
};

export function HeroInput({
  label,
  hint,
  error,
  inputClassName,
  rightAdornment,
  ...props
}: HeroInputProps) {
  return (
    <View>
      <FieldLabel label={label} hint={hint} />
      <View className="relative w-full justify-center">
        <Input
          className={`w-full rounded-2xl bg-field-background px-4 py-4 text-base text-field-foreground ${inputClassName ?? ''}`}
          placeholderTextColor="#6b7280"
          {...props}
        />
        {rightAdornment ? (
          <View className="absolute right-3 z-10">{rightAdornment}</View>
        ) : null}
      </View>
      {error ? <Text className="mt-2 text-xs text-danger">{error}</Text> : null}
    </View>
  );
}
