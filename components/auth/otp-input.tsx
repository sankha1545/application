import { InputOTP } from 'heroui-native/input-otp';
import { View } from 'react-native';

export function OtpInput({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <View className="w-full items-center">
      <InputOTP
        className="w-full max-w-[420px] items-center"
        inputMode="numeric"
        maxLength={6}
        onChange={onChange}
        pattern="^[0-9]*$"
        textInputProps={{
          keyboardType: 'number-pad',
          textAlign: 'center',
        }}
        value={value}>
        <InputOTP.Group className="w-full flex-row justify-between gap-2">
          {Array.from({ length: 6 }).map((_, index) => (
            <InputOTP.Slot
              key={index}
              className="h-14 flex-1 basis-0 min-w-0 items-center justify-center rounded-2xl bg-field-background"
              index={index}>
              <InputOTP.SlotValue className="text-xl font-semibold text-foreground" />
              <InputOTP.SlotCaret className="h-6 w-[2px] bg-accent" />
            </InputOTP.Slot>
          ))}
        </InputOTP.Group>
      </InputOTP>
    </View>
  );
}
