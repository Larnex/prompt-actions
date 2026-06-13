import { KeyboardAvoidingView, Platform, StatusBar, StyleSheet } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';

import { TemplatesScreen } from './src/features/templates';
import {
  colors,
  getManagementKeyboardAvoidingBehavior,
  getManagementTabContentStyle,
} from './src/shared/ui';

function ManagementApp() {
  const safeAreaInsets = useSafeAreaInsets();
  const contentContainerStyle = getManagementTabContentStyle(safeAreaInsets);

  return (
    <KeyboardAvoidingView
      behavior={getManagementKeyboardAvoidingBehavior(Platform.OS)}
      style={styles.container}
    >
      <StatusBar backgroundColor={colors.background} barStyle="dark-content" />
      <TemplatesScreen contentContainerStyle={contentContainerStyle} />
    </KeyboardAvoidingView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ManagementApp />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    flex: 1,
  },
});
