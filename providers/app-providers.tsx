import { HeroUINativeProvider } from 'heroui-native/provider';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthFlowProvider } from '@/providers/auth-flow-provider';

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <HeroUINativeProvider
          config={{
            devInfo: {
              stylingPrinciples: false,
            },
            toast: {
              defaultProps: {
                placement: 'top',
              },
            },
          }}>
          <AuthFlowProvider>{children}</AuthFlowProvider>
        </HeroUINativeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
