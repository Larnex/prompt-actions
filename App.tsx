import { useEffect, useState } from "react";
import * as Clipboard from "expo-clipboard";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { HistorySection } from "./src/features/history";
import { SettingsSection } from "./src/features/settings";
import {
  clearPromptHistory,
  deletePromptHistoryItem,
  deleteStoredTemplate,
  getAllStoredTemplates,
  getAppSettings,
  getPromptHistoryItems,
  initializeHistoryStorage,
  initializeSettingsStorage,
  initializeTemplateStorage,
  resetDefaultStoredTemplates,
  setAiHandoffTargetEnabled,
  upsertStoredTemplate,
  type AiHandoffTargetSetting,
  type AppSettings,
  type PromptHistoryItem,
} from "./src/features/storage";
import {
  createPromptTemplateFromDraft,
  duplicatePromptTemplate,
  TemplateEditor,
  TemplateManagementList,
  updatePromptTemplateFromDraft,
  updateTemplatePopupEnabledState,
  type PromptTemplate,
  type TemplateEditorDraft,
} from "./src/features/templates";
import {
  AppHeader,
  Card,
  ScreenContainer,
  colors,
  getManagementKeyboardAvoidingBehavior,
  getManagementTabBarStyle,
  getManagementTabContentStyle,
} from "./src/shared/ui";

type StoredTemplatesState =
  | { status: "loading" }
  | { status: "success"; templates: PromptTemplate[] }
  | { status: "failure"; message: string };

type TemplateEditorState =
  | { mode: "create" }
  | { mode: "edit"; template: PromptTemplate };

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
  const [storedTemplatesState, setStoredTemplatesState] =
    useState<StoredTemplatesState>({ status: "loading" });
  const [updatingTemplateId, setUpdatingTemplateId] = useState<string | null>(
    null,
  );
  const [templateStorageStatus, setTemplateStorageStatus] = useState<
    string | null
  >(null);
  const [templateEditorState, setTemplateEditorState] =
    useState<TemplateEditorState | null>(null);
  const [templateEditorError, setTemplateEditorError] = useState<string | null>(
    null,
  );
  const [pendingDeleteTemplateId, setPendingDeleteTemplateId] = useState<
    string | null
  >(null);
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
  const activeSettings = settingsState.settings;
  const aiTargetSettings = activeSettings?.aiTargets ?? [];

  useEffect(() => {
    let isMounted = true;

    async function loadInitialTemplates() {
      const nextState = await loadStoredTemplatesState();

      if (isMounted) {
        setStoredTemplatesState(nextState);
      }
    }

    void loadInitialTemplates();

    return () => {
      isMounted = false;
    };
  }, []);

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

  async function refreshStoredTemplates(): Promise<StoredTemplatesState> {
    const nextState = await loadStoredTemplatesState();
    setStoredTemplatesState(nextState);
    return nextState;
  }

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
      const refreshedState = await refreshStoredTemplates();

      if (refreshedState.status === "success") {
        setIsResetDefaultTemplatesPending(false);
        setPendingDeleteTemplateId(null);
        setTemplateEditorState(null);
        setTemplateEditorError(null);
        setTemplateStorageStatus("Bundled default templates restored locally.");
        setSettingsStatus("Bundled default templates restored. Custom templates, history, and settings were kept.");
      } else if (refreshedState.status === "failure") {
        setSettingsStatus(`Default templates were reset, but the template list could not refresh. ${refreshedState.message}`);
      }
    } catch (error) {
      await refreshStoredTemplates();
      setSettingsStatus(`Could not reset default templates. ${getErrorMessage(error)}`);
    } finally {
      setSettingsBusy(false);
    }
  }

  async function handleTogglePopupEnabled(template: PromptTemplate) {
    if (updatingTemplateId) {
      return;
    }

    const updatedTemplate = updateTemplatePopupEnabledState(
      template,
      !template.isEnabledInPopup,
      new Date().toISOString(),
    );

    await persistTemplateUpdate(
      updatedTemplate,
      `${updatedTemplate.title} ${
        updatedTemplate.isEnabledInPopup ? "will appear in the native popup." : "is hidden from the native popup."
      }`,
    );
  }

  async function handleSaveTemplateEditorDraft(draft: TemplateEditorDraft) {
    if (updatingTemplateId || storedTemplatesState.status !== "success" || !templateEditorState) {
      return;
    }

    const timestamp = new Date().toISOString();
    const updatedTemplate =
      templateEditorState.mode === "create"
        ? createPromptTemplateFromDraft(
            draft,
            storedTemplatesState.templates,
            timestamp,
          )
        : updatePromptTemplateFromDraft(
            templateEditorState.template,
            draft,
            timestamp,
          );

    setUpdatingTemplateId(updatedTemplate.id);
    setPendingDeleteTemplateId(null);
    setTemplateEditorError(null);
    setTemplateStorageStatus(null);

    try {
      await upsertStoredTemplate(updatedTemplate);
      const refreshedState = await refreshStoredTemplates();

      if (refreshedState.status === "success") {
        setTemplateEditorState(null);
        setTemplateStorageStatus(
          `${updatedTemplate.title} template saved locally.`,
        );
      }
    } catch (error) {
      setTemplateEditorError(`Could not save template. ${getErrorMessage(error)}`);
      await refreshStoredTemplates();
    } finally {
      setUpdatingTemplateId(null);
    }
  }

  async function handleDuplicateTemplate(template: PromptTemplate) {
    if (updatingTemplateId || storedTemplatesState.status !== "success") {
      return;
    }

    const duplicatedTemplate = duplicatePromptTemplate(
      template,
      storedTemplatesState.templates,
      new Date().toISOString(),
    );

    setUpdatingTemplateId(duplicatedTemplate.id);
    setPendingDeleteTemplateId(null);
    setTemplateEditorError(null);
    setTemplateStorageStatus(null);

    try {
      await upsertStoredTemplate(duplicatedTemplate);
      const refreshedState = await refreshStoredTemplates();

      if (refreshedState.status === "success") {
        setTemplateEditorState(null);
        setTemplateStorageStatus(
          `${duplicatedTemplate.title} duplicated locally.`,
        );
      }
    } catch (error) {
      await refreshStoredTemplates();
      setTemplateStorageStatus(`Could not duplicate template. ${getErrorMessage(error)}`);
    } finally {
      setUpdatingTemplateId(null);
    }
  }

  async function handleConfirmDeleteTemplate(template: PromptTemplate) {
    if (updatingTemplateId || pendingDeleteTemplateId !== template.id) {
      return;
    }

    setUpdatingTemplateId(template.id);
    setTemplateEditorError(null);
    setTemplateStorageStatus(null);

    try {
      await deleteStoredTemplate(template.id);
      const refreshedState = await refreshStoredTemplates();

      if (refreshedState.status === "success") {
        setPendingDeleteTemplateId(null);
        setTemplateEditorState((currentState) =>
          currentState?.mode === "edit" && currentState.template.id === template.id
            ? null
            : currentState,
        );
        setTemplateStorageStatus(`${template.title} template deleted locally.`);
      }
    } catch (error) {
      await refreshStoredTemplates();
      setTemplateStorageStatus(`Could not delete template. ${getErrorMessage(error)}`);
    } finally {
      setUpdatingTemplateId(null);
    }
  }

  async function persistTemplateUpdate(updatedTemplate: PromptTemplate, successMessage: string) {
    setUpdatingTemplateId(updatedTemplate.id);
    setTemplateStorageStatus(null);

    if (storedTemplatesState.status === "success") {
      setStoredTemplatesState({
        status: "success",
        templates: storedTemplatesState.templates.map((template) =>
          template.id === updatedTemplate.id ? updatedTemplate : template,
        ),
      });
    }

    try {
      await upsertStoredTemplate(updatedTemplate);
      const refreshedState = await refreshStoredTemplates();

      if (refreshedState.status === "success") {
        setTemplateStorageStatus(successMessage);
      }
    } catch (error) {
      const message = getErrorMessage(error);
      await refreshStoredTemplates();
      setTemplateStorageStatus(`Could not save template setting. ${message}`);
    } finally {
      setUpdatingTemplateId(null);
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
              <ScreenContainer>
                <ScrollView
                  contentContainerStyle={tabContentStyle}
                  keyboardShouldPersistTaps="handled"
                >
                  <AppHeader
                    eyebrow="Management app"
                    subtitle="Manage which templates appear in the native selected-text popup."
                    title="Prompt Actions"
                  />

                  <Card>
                    {storedTemplatesState.status === "loading" ? (
                      <View style={styles.emptyBox}>
                        <Text style={styles.emptyTitle}>Loading template management</Text>
                        <Text style={styles.emptyText}>Opening local templates for this device…</Text>
                      </View>
                    ) : null}
                    {storedTemplatesState.status === "failure" ? (
                      <View style={styles.errorBox}>
                        <Text style={styles.emptyTitle}>Template management is unavailable</Text>
                        <Text style={styles.emptyText}>
                          Local templates could not be opened. Nothing was sent off device. {storedTemplatesState.message}
                        </Text>
                        <Pressable
                          accessibilityRole="button"
                          onPress={() => {
                            setStoredTemplatesState({ status: "loading" });
                            void refreshStoredTemplates();
                          }}
                          style={({ pressed }) => [
                            styles.retryButton,
                            pressed ? styles.handoffButtonPressed : null,
                          ]}
                          testID="template-storage-retry-button"
                        >
                          <Text style={styles.handoffButtonText}>Retry local template storage</Text>
                        </Pressable>
                      </View>
                    ) : null}
                    {storedTemplatesState.status === "success" ? (
                      <>
                        {templateEditorState ? (
                          <View style={styles.editorPanel}>
                            <TemplateEditor
                              isDeleteConfirmationVisible={
                                templateEditorState.mode === "edit" &&
                                pendingDeleteTemplateId === templateEditorState.template.id
                              }
                              isSaving={updatingTemplateId !== null}
                              key={
                                templateEditorState.mode === "edit"
                                  ? `edit-${templateEditorState.template.id}`
                                  : "create"
                              }
                              mode={templateEditorState.mode}
                              onCancel={() => {
                                setTemplateEditorState(null);
                                setTemplateEditorError(null);
                              }}
                              onCancelDelete={() => {
                                setPendingDeleteTemplateId(null);
                              }}
                              onConfirmDelete={
                                templateEditorState.mode === "edit"
                                  ? () => {
                                      void handleConfirmDeleteTemplate(templateEditorState.template);
                                    }
                                  : undefined
                              }
                              onDuplicate={
                                templateEditorState.mode === "edit"
                                  ? () => {
                                      void handleDuplicateTemplate(templateEditorState.template);
                                    }
                                  : undefined
                              }
                              onRequestDelete={
                                templateEditorState.mode === "edit"
                                  ? () => {
                                      setPendingDeleteTemplateId(templateEditorState.template.id);
                                      setTemplateStorageStatus(null);
                                    }
                                  : undefined
                              }
                              onSave={(draft) => {
                                void handleSaveTemplateEditorDraft(draft);
                              }}
                              saveError={templateEditorError}
                              template={
                                templateEditorState.mode === "edit"
                                  ? templateEditorState.template
                                  : undefined
                              }
                            />
                          </View>
                        ) : null}
                        <TemplateManagementList
                          onCreateTemplate={() => {
                            setPendingDeleteTemplateId(null);
                            setTemplateEditorError(null);
                            setTemplateEditorState({ mode: "create" });
                          }}
                          onEditTemplate={(template) => {
                            setPendingDeleteTemplateId(null);
                            setTemplateEditorError(null);
                            setTemplateEditorState({ mode: "edit", template });
                          }}
                          onTogglePopupEnabled={(template) => {
                            void handleTogglePopupEnabled(template);
                          }}
                          templates={storedTemplatesState.templates}
                          updatingTemplateId={updatingTemplateId}
                        />
                        {templateStorageStatus ? (
                          <Text style={getTemplateStorageStatusTextStyle(templateStorageStatus)}>
                            {templateStorageStatus}
                          </Text>
                        ) : null}
                      </>
                    ) : null}
                  </Card>

                </ScrollView>
              </ScreenContainer>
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

function getTemplateStorageStatusTextStyle(message: string) {
  if (message.startsWith("Could not")) {
    return [styles.statusText, styles.statusTextFailure];
  }

  return [styles.statusText, styles.statusTextSuccess];
}

async function loadStoredTemplatesState(): Promise<StoredTemplatesState> {
  try {
    await initializeTemplateStorage();
    const templates = await getAllStoredTemplates();

    return { status: "success", templates };
  } catch (error) {
    return {
      status: "failure",
      message: getErrorMessage(error),
    };
  }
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
  content: {
    flexGrow: 1,
    gap: 16,
    justifyContent: "flex-start",
    padding: 24,
    paddingBottom: 48,
  },
  eyebrow: {
    marginBottom: 8,
    color: "#2563eb",
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 0.4,
    textAlign: "center",
    textTransform: "uppercase",
  },
  title: {
    marginBottom: 12,
    color: "#0f172a",
    fontSize: 32,
    fontWeight: "700",
    textAlign: "center",
  },
  subtitle: {
    marginBottom: 24,
    color: "#475569",
    fontSize: 16,
    lineHeight: 23,
    textAlign: "center",
  },
  card: {
    width: "100%",
    maxWidth: 640,
    alignSelf: "center",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 20,
    padding: 18,
    backgroundColor: "#ffffff",
  },
  sectionTitle: {
    marginBottom: 12,
    color: "#0f172a",
    fontSize: 18,
    fontWeight: "700",
  },
  editorPanel: {
    marginBottom: 18,
    borderWidth: 1,
    borderColor: "#bfdbfe",
    borderRadius: 16,
    padding: 14,
    backgroundColor: "#eff6ff",
  },
  editorActionsPanel: {
    gap: 10,
    marginTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#bfdbfe",
    paddingTop: 14,
  },
  editorActionsTitle: {
    color: "#0f172a",
    fontSize: 15,
    fontWeight: "700",
  },
  editorActionsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  secondaryUtilityButton: {
    borderWidth: 1,
    borderColor: "#bfdbfe",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: "#ffffff",
  },
  secondaryUtilityButtonText: {
    color: "#1d4ed8",
    fontSize: 14,
    fontWeight: "700",
  },
  destructiveUtilityButton: {
    borderWidth: 1,
    borderColor: "#fecaca",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: "#fef2f2",
  },
  destructiveUtilityButtonText: {
    color: "#b91c1c",
    fontSize: 14,
    fontWeight: "700",
  },
  editorDeleteConfirmation: {
    gap: 10,
    borderWidth: 1,
    borderColor: "#fecaca",
    borderRadius: 14,
    padding: 12,
    backgroundColor: "#fff7ed",
  },
  actionButtonDisabled: {
    opacity: 0.55,
  },
  generatedMeta: {
    marginBottom: 12,
    color: "#475569",
    fontSize: 14,
  },
  generatedPromptInput: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 14,
    padding: 14,
    color: "#0f172a",
    backgroundColor: "#f8fafc",
    fontSize: 15,
    lineHeight: 22,
  },
  handoffActions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 14,
  },
  handoffButton: {
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: "#2563eb",
  },
  retryButton: {
    alignSelf: "flex-start",
    marginTop: 12,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: "#2563eb",
  },
  handoffButtonDisabled: {
    backgroundColor: "#cbd5e1",
  },
  handoffButtonPressed: {
    opacity: 0.8,
  },
  handoffButtonText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "700",
  },
  handoffButtonTextDisabled: {
    color: "#64748b",
    fontSize: 14,
    fontWeight: "700",
  },
  handoffStatus: {
    marginTop: 10,
    color: "#475569",
    fontSize: 14,
    lineHeight: 20,
  },
  statusText: {
    marginTop: 10,
    color: "#475569",
    fontSize: 14,
    lineHeight: 20,
  },
  statusTextSuccess: {
    color: "#166534",
  },
  statusTextFailure: {
    color: "#b91c1c",
  },
  emptyBox: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 14,
    padding: 18,
    backgroundColor: "#f8fafc",
  },
  errorBox: {
    borderWidth: 1,
    borderColor: "#fecaca",
    borderRadius: 14,
    padding: 18,
    backgroundColor: "#fef2f2",
  },
  emptyTitle: {
    marginBottom: 8,
    color: "#0f172a",
    fontSize: 16,
    fontWeight: "700",
  },
  emptyText: {
    color: "#475569",
    fontSize: 15,
    lineHeight: 22,
  },
  localSourceInput: {
    minHeight: 120,
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 12,
    padding: 12,
    color: "#0f172a",
    backgroundColor: "#ffffff",
    fontSize: 15,
    lineHeight: 21,
  },
});
