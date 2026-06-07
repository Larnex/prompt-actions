import { useEffect, useState } from "react";
import * as Clipboard from "expo-clipboard";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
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
  insertPromptHistoryItem,
  resetDefaultStoredTemplates,
  setAiHandoffTargetEnabled,
  setHistoryEnabledSetting,
  upsertStoredTemplate,
  type AiHandoffTargetSetting,
  type AppSettings,
  type PromptHistoryItem,
} from "./src/features/storage";
import {
  createPromptTemplateFromDraft,
  duplicatePromptTemplate,
  generatePromptFromTemplate,
  getTemplateBodyPreview,
  TemplateEditor,
  TemplateManagementList,
  TemplatePicker,
  updatePromptTemplateFromDraft,
  updateTemplateFavoriteState,
  updateTemplatePopupEnabledState,
  type PromptInterpolationResult,
  type PromptTemplate,
  type TemplateEditorDraft,
} from "./src/features/templates";
import {
  AppHeader,
  Card,
  CompactRow,
  EmptyState,
  ScreenContainer,
  SectionHeader,
  colors,
} from "./src/shared/ui";

const MIN_PROMPT_INPUT_HEIGHT = 220;
const PROMPT_INPUT_VERTICAL_PADDING = 28;

type GeneratedPromptState = {
  selectedText: string;
  templateId: string;
  templateTitle: string;
  editablePrompt: string;
  result: PromptInterpolationResult;
};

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
  Favorites: undefined;
  Settings: undefined;
};

const Tab = createBottomTabNavigator<ManagementTabParamList>();

export default function App() {
  const [localSourceText, setLocalSourceText] = useState("");
  const selectedText = localSourceText;
  const hasPromptSourceText = selectedText.trim().length > 0;
  const [generatedPrompt, setGeneratedPrompt] =
    useState<GeneratedPromptState | null>(null);
  const [promptInputHeight, setPromptInputHeight] = useState(
    MIN_PROMPT_INPUT_HEIGHT,
  );
  const [handoffStatus, setHandoffStatus] = useState<string | null>(null);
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
  const visibleGeneratedPrompt =
    generatedPrompt?.selectedText === selectedText ? generatedPrompt : null;
  const currentEditedPrompt = visibleGeneratedPrompt?.editablePrompt ?? "";
  const canHandoffPrompt = currentEditedPrompt.trim().length > 0;
  const activeSettings = settingsState.settings;
  const isHistorySavingEnabled = activeSettings?.historyEnabled ?? true;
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

  async function handleSavePromptToHistory() {
    if (historyBusy) {
      return;
    }

    if (!isHistorySavingEnabled) {
      setHistoryStatus("History saving is turned off in settings. Existing history remains local and unchanged.");
      return;
    }

    if (!visibleGeneratedPrompt || !canHandoffPrompt) {
      setHistoryStatus("Generate prompt text before saving to history.");
      return;
    }

    const createdAt = new Date().toISOString();
    const historyItem: PromptHistoryItem = {
      id: createPromptHistoryId(createdAt),
      templateId: visibleGeneratedPrompt.templateId,
      templateTitle: visibleGeneratedPrompt.templateTitle,
      selectedText,
      generatedPrompt: currentEditedPrompt,
      handoffTarget: null,
      createdAt,
    };

    setHistoryBusy(true);
    setHistoryStatus(null);
    setIsClearHistoryPending(false);

    try {
      await insertPromptHistoryItem(historyItem);
      const nextState = await refreshPromptHistory();

      if (nextState.status === "success") {
        setHistoryStatus("Saved prompt to local history.");
      }
    } catch (error) {
      await refreshPromptHistory();
      setHistoryStatus(`Could not save history. ${getErrorMessage(error)}`);
    } finally {
      setHistoryBusy(false);
    }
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

  async function handleToggleHistoryEnabled() {
    if (settingsBusy || !activeSettings) {
      return;
    }

    const nextHistoryEnabled = !activeSettings.historyEnabled;
    setSettingsBusy(true);
    setSettingsStatus(null);
    setIsResetDefaultTemplatesPending(false);

    try {
      await setHistoryEnabledSetting(nextHistoryEnabled, new Date().toISOString());
      const nextState = await refreshSettings();

      if (nextState.status === "success") {
        setSettingsStatus(
          nextHistoryEnabled
            ? "History saving is enabled. Save to history can add local entries."
            : "History saving is disabled. Existing history remains local.",
        );
      }
    } catch (error) {
      await refreshSettings();
      setSettingsStatus(`Could not update history setting. ${getErrorMessage(error)}`);
    } finally {
      setSettingsBusy(false);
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

  async function handleToggleFavorite(template: PromptTemplate) {
    if (updatingTemplateId) {
      return;
    }

    const updatedTemplate = updateTemplateFavoriteState(
      template,
      !template.isFavorite,
      new Date().toISOString(),
    );

    await persistTemplateUpdate(updatedTemplate, `${updatedTemplate.title} favorite setting saved.`);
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

  function handleSelectTemplate(template: PromptTemplate) {
    const result = generatePromptFromTemplate(template, selectedText);

    setPromptInputHeight(MIN_PROMPT_INPUT_HEIGHT);
    setHandoffStatus(null);
    setGeneratedPrompt({
      selectedText,
      templateId: template.id,
      templateTitle: template.title,
      editablePrompt: result.prompt,
      result,
    });
  }

  async function handleCopyPrompt() {
    if (!canHandoffPrompt) {
      setHandoffStatus("Enter prompt text before copying.");
      return;
    }

    try {
      await Clipboard.setStringAsync(currentEditedPrompt);
      setHandoffStatus("Copied edited prompt to clipboard.");
    } catch {
      setHandoffStatus("Could not copy the edited prompt.");
    }
  }

  async function handleSharePrompt() {
    if (!canHandoffPrompt) {
      setHandoffStatus("Enter prompt text before sharing.");
      return;
    }

    try {
      await Share.share(
        { message: currentEditedPrompt },
        { dialogTitle: "Share generated prompt" },
      );
      setHandoffStatus("Share sheet opened for the edited prompt.");
    } catch {
      setHandoffStatus("Could not open the share sheet.");
    }
  }

  const favoriteTemplates =
    storedTemplatesState.status === "success"
      ? storedTemplatesState.templates.filter((template) => template.isFavorite)
      : [];

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <StatusBar barStyle="dark-content" />
      <NavigationContainer>
        <Tab.Navigator
          initialRouteName="Templates"
          screenOptions={{
            headerShown: false,
            tabBarActiveTintColor: colors.primary,
            tabBarInactiveTintColor: colors.textSubtle,
            tabBarLabelStyle: styles.tabBarLabel,
            tabBarStyle: styles.tabBar,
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
                  contentContainerStyle={styles.tabContent}
                  keyboardShouldPersistTaps="handled"
                >
                  <AppHeader
                    eyebrow="Management app"
                    subtitle="Manage templates for the native selected-text popup, then preview drafts locally when needed."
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
                            {templateEditorState.mode === "edit" ? (
                              <View style={styles.editorActionsPanel}>
                                <Text style={styles.editorActionsTitle}>Template actions</Text>
                                <Text style={styles.emptyText}>
                                  Duplicate or delete this local template from its editor.
                                </Text>
                                <View style={styles.editorActionsRow}>
                                  <Pressable
                                    accessibilityLabel={`Duplicate ${templateEditorState.template.title}`}
                                    accessibilityRole="button"
                                    disabled={updatingTemplateId !== null}
                                    onPress={() => {
                                      void handleDuplicateTemplate(templateEditorState.template);
                                    }}
                                    style={({ pressed }) => [
                                      styles.secondaryUtilityButton,
                                      updatingTemplateId !== null ? styles.actionButtonDisabled : null,
                                      pressed ? styles.handoffButtonPressed : null,
                                    ]}
                                    testID="template-management-duplicate-button"
                                  >
                                    <Text style={styles.secondaryUtilityButtonText}>Duplicate template</Text>
                                  </Pressable>
                                  <Pressable
                                    accessibilityLabel={`Delete ${templateEditorState.template.title}`}
                                    accessibilityRole="button"
                                    disabled={updatingTemplateId !== null}
                                    onPress={() => {
                                      setPendingDeleteTemplateId(templateEditorState.template.id);
                                      setTemplateStorageStatus(null);
                                    }}
                                    style={({ pressed }) => [
                                      styles.destructiveUtilityButton,
                                      updatingTemplateId !== null ? styles.actionButtonDisabled : null,
                                      pressed ? styles.handoffButtonPressed : null,
                                    ]}
                                    testID="template-management-delete-button"
                                  >
                                    <Text style={styles.destructiveUtilityButtonText}>Delete template</Text>
                                  </Pressable>
                                </View>
                                {pendingDeleteTemplateId === templateEditorState.template.id ? (
                                  <View
                                    style={styles.editorDeleteConfirmation}
                                    testID="template-management-delete-confirmation"
                                  >
                                    <Text style={styles.editorActionsTitle}>Delete this template?</Text>
                                    <Text style={styles.emptyText}>
                                      This removes only the local template. History and selected text are not deleted.
                                    </Text>
                                    <View style={styles.editorActionsRow}>
                                      <Pressable
                                        accessibilityRole="button"
                                        disabled={updatingTemplateId !== null}
                                        onPress={() => {
                                          setPendingDeleteTemplateId(null);
                                        }}
                                        style={({ pressed }) => [
                                          styles.secondaryUtilityButton,
                                          updatingTemplateId !== null ? styles.actionButtonDisabled : null,
                                          pressed ? styles.handoffButtonPressed : null,
                                        ]}
                                        testID="template-management-cancel-delete-button"
                                      >
                                        <Text style={styles.secondaryUtilityButtonText}>Cancel delete</Text>
                                      </Pressable>
                                      <Pressable
                                        accessibilityRole="button"
                                        disabled={updatingTemplateId !== null}
                                        onPress={() => {
                                          void handleConfirmDeleteTemplate(templateEditorState.template);
                                        }}
                                        style={({ pressed }) => [
                                          styles.destructiveUtilityButton,
                                          updatingTemplateId !== null ? styles.actionButtonDisabled : null,
                                          pressed ? styles.handoffButtonPressed : null,
                                        ]}
                                        testID="template-management-confirm-delete-button"
                                      >
                                        <Text style={styles.destructiveUtilityButtonText}>Confirm delete</Text>
                                      </Pressable>
                                    </View>
                                  </View>
                                ) : null}
                              </View>
                            ) : null}
                          </View>
                        ) : null}
                        <TemplateManagementList
                          onCancelDeleteTemplate={() => {
                            setPendingDeleteTemplateId(null);
                          }}
                          onConfirmDeleteTemplate={(template) => {
                            void handleConfirmDeleteTemplate(template);
                          }}
                          onCreateTemplate={() => {
                            setPendingDeleteTemplateId(null);
                            setTemplateEditorError(null);
                            setTemplateEditorState({ mode: "create" });
                          }}
                          onDuplicateTemplate={(template) => {
                            void handleDuplicateTemplate(template);
                          }}
                          onEditTemplate={(template) => {
                            setPendingDeleteTemplateId(null);
                            setTemplateEditorError(null);
                            setTemplateEditorState({ mode: "edit", template });
                          }}
                          onRequestDeleteTemplate={(template) => {
                            setTemplateEditorState(null);
                            setTemplateEditorError(null);
                            setPendingDeleteTemplateId(template.id);
                            setTemplateStorageStatus(null);
                          }}
                          onToggleFavorite={(template) => {
                            void handleToggleFavorite(template);
                          }}
                          onTogglePopupEnabled={(template) => {
                            void handleTogglePopupEnabled(template);
                          }}
                          pendingDeleteTemplateId={pendingDeleteTemplateId}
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

                  <Card>
                    <Text style={styles.sectionTitle}>Local prompt draft source</Text>
                    <Text style={styles.emptyText}>
                      Paste or type text here to preview templates and save prompts locally. Android selected-text actions continue to open the native popup.
                    </Text>
                    <TextInput
                      accessibilityLabel="Local source text for prompt generation"
                      multiline
                      onChangeText={setLocalSourceText}
                      placeholder="Paste or type text to use with templates"
                      style={styles.localSourceInput}
                      testID="local-source-text-input"
                      textAlignVertical="top"
                      value={localSourceText}
                    />
                  </Card>

                  <Card>
                    {storedTemplatesState.status === "success" ? (
                      <TemplatePicker
                        canGeneratePrompt={hasPromptSourceText}
                        onSelectTemplate={handleSelectTemplate}
                        onToggleFavorite={(template) => {
                          void handleToggleFavorite(template);
                        }}
                        onTogglePopupEnabled={(template) => {
                          void handleTogglePopupEnabled(template);
                        }}
                        templates={storedTemplatesState.templates}
                        updatingTemplateId={updatingTemplateId}
                      />
                    ) : (
                      <View style={styles.emptyBox}>
                        <Text style={styles.emptyTitle}>Local draft preview unavailable</Text>
                        <Text style={styles.emptyText}>
                          The template picker will appear after local template storage opens.
                        </Text>
                      </View>
                    )}
                  </Card>

                  {visibleGeneratedPrompt ? (
                    <Card>
                      <Text style={styles.sectionTitle}>Prompt preview</Text>
                      <Text style={styles.generatedMeta}>
                        Template: {visibleGeneratedPrompt.templateTitle}
                      </Text>
                      {visibleGeneratedPrompt.result.status === "empty-selection" ? (
                        <View style={styles.emptyBox}>
                          <Text style={styles.emptyTitle}>Selected text is required</Text>
                          <Text style={styles.emptyText}>
                            {visibleGeneratedPrompt.result.message}
                          </Text>
                        </View>
                      ) : null}
                      <TextInput
                        accessibilityLabel="Editable generated prompt"
                        multiline
                        onChangeText={(nextPrompt) => {
                          setHandoffStatus(null);
                          setGeneratedPrompt((currentPrompt) => {
                            if (
                              !currentPrompt ||
                              currentPrompt.selectedText !== selectedText
                            ) {
                              return currentPrompt;
                            }

                            return {
                              ...currentPrompt,
                              editablePrompt: nextPrompt,
                            };
                          });
                        }}
                        onContentSizeChange={(event) => {
                          setPromptInputHeight(
                            Math.max(
                              MIN_PROMPT_INPUT_HEIGHT,
                              event.nativeEvent.contentSize.height +
                                PROMPT_INPUT_VERTICAL_PADDING,
                            ),
                          );
                        }}
                        scrollEnabled={false}
                        style={[
                          styles.generatedPromptInput,
                          { height: promptInputHeight },
                        ]}
                        textAlignVertical="top"
                        value={visibleGeneratedPrompt.editablePrompt}
                      />
                      <View style={styles.handoffActions}>
                        <Pressable
                          accessibilityRole="button"
                          disabled={!canHandoffPrompt}
                          onPress={() => {
                            void handleCopyPrompt();
                          }}
                          style={({ pressed }) => [
                            styles.handoffButton,
                            !canHandoffPrompt ? styles.handoffButtonDisabled : null,
                            pressed ? styles.handoffButtonPressed : null,
                          ]}
                        >
                          <Text
                            style={
                              canHandoffPrompt
                                ? styles.handoffButtonText
                                : styles.handoffButtonTextDisabled
                            }
                          >
                            Copy prompt
                          </Text>
                        </Pressable>
                        <Pressable
                          accessibilityRole="button"
                          disabled={!canHandoffPrompt}
                          onPress={() => {
                            void handleSharePrompt();
                          }}
                          style={({ pressed }) => [
                            styles.handoffButton,
                            !canHandoffPrompt ? styles.handoffButtonDisabled : null,
                            pressed ? styles.handoffButtonPressed : null,
                          ]}
                        >
                          <Text
                            style={
                              canHandoffPrompt
                                ? styles.handoffButtonText
                                : styles.handoffButtonTextDisabled
                            }
                          >
                            Share prompt
                          </Text>
                        </Pressable>
                        <Pressable
                          accessibilityRole="button"
                          disabled={!canHandoffPrompt || historyBusy}
                          onPress={() => {
                            void handleSavePromptToHistory();
                          }}
                          style={({ pressed }) => [
                            styles.handoffButton,
                            !canHandoffPrompt || historyBusy || !isHistorySavingEnabled
                              ? styles.handoffButtonDisabled
                              : null,
                            pressed ? styles.handoffButtonPressed : null,
                          ]}
                          testID="prompt-preview-save-history-button"
                        >
                          <Text
                            style={
                              canHandoffPrompt && !historyBusy && isHistorySavingEnabled
                                ? styles.handoffButtonText
                                : styles.handoffButtonTextDisabled
                            }
                          >
                            {isHistorySavingEnabled ? "Save to history" : "History saving off"}
                          </Text>
                        </Pressable>
                      </View>
                      {handoffStatus ? (
                        <Text style={styles.handoffStatus}>{handoffStatus}</Text>
                      ) : null}
                    </Card>
                  ) : null}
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
                <ScrollView contentContainerStyle={styles.tabContent} keyboardShouldPersistTaps="handled">
                  <AppHeader
                    eyebrow="Local history"
                    subtitle="Saved prompts stay on this device and only appear after explicit Save to history actions."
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
            name="Favorites"
            options={{
              tabBarIcon: ({ color }) => <AppTabIcon color={color} label="★" />,
              title: "Favorites",
            }}
          >
            {() => (
              <ScreenContainer>
                <ScrollView contentContainerStyle={styles.tabContent} keyboardShouldPersistTaps="handled">
                  <AppHeader
                    eyebrow="Quick access"
                    subtitle="Favorite templates you mark in Templates appear here for the next redesign slice."
                    title="Favorites"
                  />
                  <Card testID="favorites-tab-root">
                    <SectionHeader
                      count={favoriteTemplates.length}
                      helperText="Use Templates to add or remove favorites. Full favorite row actions come in the dedicated Favorites task."
                      title="Favorite templates"
                    />
                    {storedTemplatesState.status === "loading" ? (
                      <EmptyState
                        body="Favorites will appear after local templates finish loading."
                        title="Loading favorites"
                      />
                    ) : null}
                    {storedTemplatesState.status === "failure" ? (
                      <EmptyState
                        body="Local templates could not be opened, so favorites are unavailable right now."
                        title="Favorites unavailable"
                      />
                    ) : null}
                    {storedTemplatesState.status === "success" && favoriteTemplates.length === 0 ? (
                      <EmptyState
                        body="Mark templates as favorites in Templates to see them here."
                        title="No favorites yet"
                      />
                    ) : null}
                    {favoriteTemplates.map((template) => (
                      <CompactRow
                        body={getTemplateBodyPreview(template.body)}
                        key={template.id}
                        leading={<Text style={styles.favoriteGlyph}>★</Text>}
                        title={template.title}
                        trailing={
                          <Text style={styles.favoriteMeta}>
                            {template.isEnabledInPopup ? "Shown" : "Hidden"}
                          </Text>
                        }
                      />
                    ))}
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
                <ScrollView contentContainerStyle={styles.tabContent} keyboardShouldPersistTaps="handled">
                  <AppHeader
                    eyebrow="Preferences"
                    subtitle="Adjust local history, AI handoff choices, and bundled template defaults."
                    title="Settings"
                  />
                  <Card>
                    <SettingsSection
                      aiTargets={aiTargetSettings}
                      historyEnabled={isHistorySavingEnabled}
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
                      onToggleHistoryEnabled={() => {
                        void handleToggleHistoryEnabled();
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

function createPromptHistoryId(createdAt: string): string {
  return `history-${createdAt}-${Math.random().toString(36).slice(2, 10)}`;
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
  tabContent: {
    flexGrow: 1,
    gap: 16,
    justifyContent: "flex-start",
    padding: 20,
    paddingBottom: 36,
  },
  tabBar: {
    borderTopColor: "#dbeafe",
    height: 68,
    paddingBottom: 10,
    paddingTop: 8,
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
  favoriteGlyph: {
    color: colors.primary,
    fontSize: 18,
    fontWeight: "800",
  },
  favoriteMeta: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: "700",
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
