import './global.css';

import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StatusBar, StyleSheet } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';

import { SettingsScreen } from './src/features/settings';
import { TemplatesScreen } from './src/features/templates';
import {
  ManagementScreenTransition,
  colors,
  getManagementKeyboardAvoidingBehavior,
  getManagementTabContentStyle,
  type ManagementTransitionDirection,
} from './src/shared/ui';

type ManagementScreen = 'templates' | 'settings';

function ManagementApp() {
  const safeAreaInsets = useSafeAreaInsets();
  const contentContainerStyle = getManagementTabContentStyle(safeAreaInsets);
  const [managementScreen, setManagementScreen] = useState<ManagementScreen>('templates');
  const [transitionDirection, setTransitionDirection] =
    useState<ManagementTransitionDirection>('forward');

  function openSettings() {
    setTransitionDirection('forward');
    setManagementScreen('settings');
  }

  function returnToTemplates() {
    setTransitionDirection('back');
    setManagementScreen('templates');
  }

  return (
    <KeyboardAvoidingView
      behavior={getManagementKeyboardAvoidingBehavior(Platform.OS)}
      style={styles.container}
    >
      <StatusBar backgroundColor={colors.gradientStart} barStyle="light-content" />
      <ManagementScreenTransition direction={transitionDirection} screenKey={managementScreen}>
        {managementScreen === 'settings' ? (
          <SettingsScreen contentContainerStyle={contentContainerStyle} onBack={returnToTemplates} />
        ) : (
          <TemplatesScreen contentContainerStyle={contentContainerStyle} onOpenSettings={openSettings} />
        )}
      </ManagementScreenTransition>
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
    backgroundColor: colors.gradientStart,
    flex: 1,
  },
});
