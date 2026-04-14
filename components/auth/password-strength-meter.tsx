import AntDesign from '@expo/vector-icons/AntDesign';
import { Text, View } from 'react-native';

import { getPasswordChecks, getPasswordStrength } from '@/lib/validators/auth';

type PasswordStrengthMeterProps = {
  password: string;
};

const requirementLabels = [
  { key: 'minLength', label: 'Minimum 10 characters' },
  { key: 'uppercase', label: 'One uppercase letter' },
  { key: 'lowercase', label: 'One lowercase letter' },
  { key: 'number', label: 'One number' },
  { key: 'special', label: 'One special character' },
] as const;

export function PasswordStrengthMeter({ password }: PasswordStrengthMeterProps) {
  const checks = getPasswordChecks(password);
  const strength = getPasswordStrength(password);

  return (
    <View className="gap-3 rounded-2xl border border-black/6 bg-surface-secondary px-4 py-4">
      <View className="flex-row items-center justify-between gap-3">
        <Text className="text-sm font-semibold text-foreground">Password strength</Text>
        <Text className={`text-xs font-semibold ${strength.textClassName}`}>{strength.label}</Text>
      </View>

      <View className="flex-row gap-2">
        {Array.from({ length: 5 }).map((_, index) => (
          <View
            key={index}
            className={`h-2 flex-1 rounded-full ${index < strength.score ? strength.toneClassName : 'bg-black/8'}`}
          />
        ))}
      </View>

      <View className="gap-2">
        {requirementLabels.map((requirement) => {
          const isMet = checks[requirement.key];

          return (
            <View key={requirement.key} className="flex-row items-center gap-2">
              <AntDesign
                color={isMet ? '#0f9d58' : '#8b95a7'}
                name={isMet ? 'check-circle' : 'minus-circle'}
                size={14}
              />
              <Text className={`text-xs ${isMet ? 'text-foreground' : 'text-foreground/65'}`}>
                {requirement.label}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}
