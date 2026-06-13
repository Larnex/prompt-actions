import { useEffect, useState } from "react";
import * as Clipboard from "expo-clipboard";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
} from "react-native";

import { HistorySection } from "./src/features/history";
import { SettingsSection } from "./src/features/settings";
import {
  clearPromptHistory,
  deletePromptHistoryItem,
  getAppSettings,
  getPromptHistoryItems,
  initializeHistoryStorage,
  initializeSettingsStorage,
  resetDefaultStoredTemplates,
  setAiHandoffTargetEnabled,
  type AiHandoffTargetSetting,
  type AppSettings,
  type PromptHistoryItem,
} from "./src/features/storage";
import { TemplatesScreen } from "./src/features/templates";
import {
  AppHeader,
  Card,
  ScreenContainer,
  colors,
  getManagementKeyboardAvoidingBehavior,
  getManagementTabBarStyle,
  getManagementTabContentStyle,
} from "./src/shared/ui";

type PromptHistoryState =
  | { status: "loading"; items: PromptHistoryItem[] }
  | { status: "success"; items: PromptHistoryItem[] }
  | { status: "failure"; items: PromptHistoryItem[]; message: string };

type SettingsState =
  | { status: "loading"; settings: AppSettings | null }
  | { status: "success"; settings: AppSettings }
  | { status: "failure"; settings: AppSettings | null; message: string };

type ManagementTabParamList = {
  Templates: undefined;
  History: undefined;
  Settings: undefined;
};

const Tab = createBottomTabNavigator<ManagementTabParamList>();

function ManagementApp() {
  const [promptHistoryState, setPromptHistoryState] = useState<PromptHistoryState>({
    status: "loading",
    items: [],
  });
  const [historyStatus, setHistoryStatus] = useState<string | null>(null);
  const [historyBusy, setHistoryBusy] = useState(false);
  const [isClearHistoryPending, setIsClearHistoryPending] = useState(false);
  const [settingsState, setSettingsState] = useState<SettingsState>({
    status: "loading",
    settings: null,
  });
  const [settingsStatus, setSettingsStatus] = useState<string | null>(null);
  const [settingsBusy, setSettingsBusy] = useState(false);
  const [isResetDefaultTemplatesPending, setIsResetDefaultTemplatesPending] = useState(false);
  const [templateResetReloadToken, setTemplateResetReloadToken] = useState(0);
  const [templateResetStatus, setTemplateResetStatus] = useState<string | null>(null);
  const activeSettings = settingsState.settings;
  const aiTargetSettings = activeSettings?.aiTargets ?? [];

  useEffect(() => {
    let isMounted = true;

    async function loadInitialHistory() {
      const nextState = await loadPromptHistoryState();

      if (isMounted) {
        setPromptHistoryState(nextState);
      }
    }

    void loadInitialHistory();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function loadInitialSettings() {
      const nextState = await loadSettingsState();

      if (isMounted) {
        setSettingsState(nextState);
      }
    }

    void loadInitialSettings();

    return () => {
      isMounted = false;
    };
  }, []);

  async function refreshPromptHistory(): Promise<PromptHistoryState> {
    const nextState = await loadPromptHistoryState();
    setPromptHistoryState(nextState);
    return nextState;
  }

  async function refreshSettings(): Promise<SettingsState> {
    const nextState = await loadSettingsState();
    setSettingsState(nextState);
    return nextState;
  }

  async function handleCopyHistoryItem(item: PromptHistoryItem) {
    if (historyBusy) {
      return;
    }

    setHistoryBusy(true);
    setHistoryStatus(null);

    try {
      await Clipboard.setStringAsync(item.generatedPrompt);
      setHistoryStatus(`Copied ${item.templateTitle} prompt from history.`);
    } catch {
      setHistoryStatus("Could not copy the history prompt.");
    } finally {
      setHistoryBusy(false);
    }
  }

  async function handleDeleteHistoryItem(item: PromptHistoryItem) {
    if (historyBusy) {
      return;
    }

    setHistoryBusy(true);
    setHistoryStatus(null);
    setIsClearHistoryPending(false);

    try {
      await deletePromptHistoryItem(item.id);
      const nextState = await refreshPromptHistory();

      if (nextState.status === "success") {
        setHistoryStatus(`Deleted ${item.templateTitle} prompt from history.`);
      }
    } catch (error) {
      await refreshPromptHistory();
      setHistoryStatus(`Could not delete history item. ${getErrorMessage(error)}`);
    } finally {
      setHistoryBusy(false);
    }
  }

  async function handleClearHistory() {
    if (historyBusy || !isClearHistoryPending) {
      return;
    }

    setHistoryBusy(true);
    setHistoryStatus(null);

    try {
      await clearPromptHistory();
      const nextState = await refreshPromptHistory();

      if (nextState.status === "success") {
        setIsClearHistoryPending(false);
        setHistoryStatus("Cleared all local prompt history.");
      }
    } catch (error) {
      await refreshPromptHistory();
      setHistoryStatus(`Could not clear history. ${getErrorMessage(error)}`);
    } finally {
      setHistoryBusy(false);
    }
  }

  async function handleToggleAiTarget(target: AiHandoffTargetSetting) {
    if (settingsBusy) {
      return;
    }

    const nextIsEnabled = !target.isEnabled;
    setSettingsBusy(true);
    setSettingsStatus(null);
    setIsResetDefaultTemplatesPending(false);

    try {
      await setAiHandoffTargetEnabled(target.id, nextIsEnabled, new Date().toISOString());
      const nextState = await refreshSettings();

      if (nextState.status === "success") {
        setSettingsStatus(
          `${target.label} AI target ${nextIsEnabled ? "enabled" : "disabled"} locally. The native popup reads this setting when available and falls back safely if settings cannot load.`,
        );
      }
    } catch (error) {
      await refreshSettings();
      setSettingsStatus(`Could not update AI target setting. ${getErrorMessage(error)}`);
    } finally {
      setSettingsBusy(false);
    }
  }

  function handleRequestResetDefaultTemplates() {
    if (settingsBusy) {
      return;
    }

    setIsResetDefaultTemplatesPending(true);
    setSettingsStatus("Tap Confirm reset to restore bundled defaults. Custom templates, history, and settings will be kept.");
  }

  function handleCancelResetDefaultTemplates() {
    if (settingsBusy) {
      return;
    }

    setIsResetDefaultTemplatesPending(false);
    setSettingsStatus("Reset default templates canceled.");
  }

  async function handleConfirmResetDefaultTemplates() {
    if (settingsBusy || !isResetDefaultTemplatesPending) {
      return;
    }

    setSettingsBusy(true);
    setSettingsStatus(null);

    try {
      await resetDefaultStoredTemplates();
      setIsResetDefaultTemplatesPending(false);
      setTemplateResetReloadToken((currentToken) => currentToken + 1);
      setTemplateResetStatus("Bundled default templates restored locally.");
      setSettingsStatus("Bundled default templates restored. Custom templates, history, and settings were kept.");
    } catch (error) {
      setSettingsStatus(`Could not reset default templates. ${getErrorMessage(error)}`);
    } finally {
      setSettingsBusy(false);
    }
  }

  const safeAreaInsets = useSafeAreaInsets();
  const tabContentStyle = getManagementTabContentStyle(safeAreaInsets);

  return (
    <KeyboardAvoidingView
      behavior={getManagementKeyboardAvoidingBehavior(Platform.OS)}
      style={styles.container}
    >
      <StatusBar backgroundColor={colors.background} barStyle="dark-content" />
      <NavigationContainer>
        <Tab.Navigator
          initialRouteName="Templates"
          screenOptions={{
            headerShown: false,
            tabBarActiveTintColor: colors.primary,
            tabBarInactiveTintColor: colors.textSubtle,
            sceneStyle: styles.scene,
            tabBarLabelStyle: styles.tabBarLabel,
            tabBarStyle: getManagementTabBarStyle(safeAreaInsets),
          }}
        >
          <Tab.Screen
            name="Templates"
            options={{
              tabBarIcon: ({ color }) => <AppTabIcon color={color} label="⌘" />,
              title: "Templates",
            }}
          >
            {() => (
              <TemplatesScreen
                contentContainerStyle={tabContentStyle}
                externalStatusMessage={templateResetStatus}
                key={templateResetReloadToken}
                reloadToken={templateResetReloadToken}
              />
            )}
          </Tab.Screen>

          <Tab.Screen
            name="History"
            options={{
              tabBarIcon: ({ color }) => <AppTabIcon color={color} label="◷" />,
              title: "History",
            }}
          >
            {() => (
              <ScreenContainer>
                <ScrollView contentContainerStyle={tabContentStyle} keyboardShouldPersistTaps="handled">
                  <AppHeader
                    eyebrow="Local history"
                    subtitle="Saved prompts stay on this device and only appear after explicit Save actions in the native popup."
                    title="History"
                  />
                  <Card>
                    <HistorySection
                      clearConfirmationPending={isClearHistoryPending}
                      historyStatus={historyStatus}
                      isBusy={historyBusy || promptHistoryState.status === "loading"}
                      items={promptHistoryState.items}
                      loadError={
                        promptHistoryState.status === "failure"
                          ? promptHistoryState.message
                          : null
                      }
                      onCancelClearHistory={() => {
                        setIsClearHistoryPending(false);
                        setHistoryStatus(null);
                      }}
                      onClearHistory={() => {
                        void handleClearHistory();
                      }}
                      onCopyHistoryItem={(item) => {
                        void handleCopyHistoryItem(item);
                      }}
                      onDeleteHistoryItem={(item) => {
                        void handleDeleteHistoryItem(item);
                      }}
                      onRefreshHistory={() => {
                        setHistoryStatus(null);
                        setIsClearHistoryPending(false);
                        setPromptHistoryState({ status: "loading", items: promptHistoryState.items });
                        void refreshPromptHistory();
                      }}
                      onRequestClearHistory={() => {
                        setIsClearHistoryPending(true);
                        setHistoryStatus("Tap Confirm clear all to delete every saved history item.");
                      }}
                    />
                  </Card>
                </ScrollView>
              </ScreenContainer>
            )}
          </Tab.Screen>

          <Tab.Screen
            name="Settings"
            options={{
              tabBarIcon: ({ color }) => <AppTabIcon color={color} label="⚙" />,
              title: "Settings",
            }}
          >
            {() => (
              <ScreenContainer>
                <ScrollView contentContainerStyle={tabContentStyle} keyboardShouldPersistTaps="handled">
                  <AppHeader
                    eyebrow="Preferences"
                    subtitle="Adjust AI handoff choices and bundled template defaults."
                    title="Settings"
                  />
                  <Card>
                    <SettingsSection
                      aiTargets={aiTargetSettings}
                      isBusy={settingsBusy || settingsState.status === "loading"}
                      loadError={
                        settingsState.status === "failure" ? settingsState.message : null
                      }
                      onCancelResetDefaultTemplates={handleCancelResetDefaultTemplates}
                      onConfirmResetDefaultTemplates={() => {
                        void handleConfirmResetDefaultTemplates();
                      }}
                      onRefreshSettings={() => {
                        setSettingsStatus(null);
                        setIsResetDefaultTemplatesPending(false);
                        setSettingsState({ status: "loading", settings: activeSettings });
                        void refreshSettings();
                      }}
                      onRequestResetDefaultTemplates={handleRequestResetDefaultTemplates}
                      onToggleAiTarget={(target) => {
                        void handleToggleAiTarget(target);
                      }}
                      resetDefaultTemplatesPending={isResetDefaultTemplatesPending}
                      settingsStatus={settingsStatus}
                    />
                  </Card>
                </ScrollView>
              </ScreenContainer>
            )}
          </Tab.Screen>
        </Tab.Navigator>
      </NavigationContainer>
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

function AppTabIcon({ color, label }: { color: string; label: string }) {
  return <Text style={[styles.tabBarIcon, { color }]}>{label}</Text>;
}

async function loadPromptHistoryState(): Promise<PromptHistoryState> {
  try {
    await initializeHistoryStorage();
    const items = await getPromptHistoryItems();

    return { status: "success", items };
  } catch (error) {
    return {
      status: "failure",
      items: [],
      message: getErrorMessage(error),
    };
  }
}

async function loadSettingsState(): Promise<SettingsState> {
  try {
    await initializeSettingsStorage();
    const settings = await getAppSettings();

    return { status: "success", settings };
  } catch (error) {
    return {
      status: "failure",
      settings: null,
      message: getErrorMessage(error),
    };
  }
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }

  return "Unknown storage error.";
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  scene: {
    backgroundColor: colors.background,
  },
  tabBarIcon: {
    fontSize: 18,
    fontWeight: "800",
  },
  tabBarLabel: {
    fontSize: 12,
    fontWeight: "700",
  },
});
