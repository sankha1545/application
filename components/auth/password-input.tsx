import AntDesign from '@expo/vector-icons/AntDesign';
import { Pressable } from 'react-native';

import { HeroInput } from '@/components/auth/hero-input';

type PasswordInputProps = Omit<React.ComponentProps<typeof HeroInput>, 'secureTextEntry' | 'rightAdornment'> & {
  isVisible: boolean;
  onToggleVisibility: () => void;
};

export function PasswordInput({
  isVisible,
  onToggleVisibility,
  ...props
}: PasswordInputProps) {
  return (
    <HeroInput
      {...props}
      inputClassName="pr-14"
      rightAdornment={
        <Pressable
          accessibilityLabel={isVisible ? 'Hide password' : 'Show password'}
          accessibilityRole="button"
          className="h-10 w-10 items-center justify-center rounded-full"
          onPress={onToggleVisibility}>
          <AntDesign
            color="#6b7280"
            name={isVisible ? 'eye-invisible' : 'eye'}
            size={18}
          />
        </Pressable>
      }
      secureTextEntry={!isVisible}
    />
  );
}
