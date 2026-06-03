import { useState } from 'react';
import * as Clipboard from 'expo-clipboard';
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
} from 'react-native';

import { hasSelectedText } from './src/features/processText/processTextHandoff';
import { useProcessTextHandoff } from './src/features/processText/useProcessTextHandoff';
import {
  generatePromptFromTemplate,
  TemplatePicker,
  type PromptInterpolationResult,
  type PromptTemplate,
} from './src/features/templates';

const MIN_PROMPT_INPUT_HEIGHT = 220;
const PROMPT_INPUT_VERTICAL_PADDING = 28;

type GeneratedPromptState = {
  selectedText: string;
  templateTitle: string;
  editablePrompt: string;
  result: PromptInterpolationResult;
};

export default function App() {
  const handoff = useProcessTextHandoff();
  const hasHandoffText = hasSelectedText(handoff);
  const selectedText = handoff?.selectedText ?? '';
  const [generatedPrompt, setGeneratedPrompt] = useState<GeneratedPromptState | null>(null);
  const [promptInputHeight, setPromptInputHeight] = useState(MIN_PROMPT_INPUT_HEIGHT);
  const [handoffStatus, setHandoffStatus] = useState<string | null>(null);
  const visibleGeneratedPrompt = generatedPrompt?.selectedText === selectedText ? generatedPrompt : null;
  const currentEditedPrompt = visibleGeneratedPrompt?.editablePrompt ?? '';
  const canHandoffPrompt = currentEditedPrompt.trim().length > 0;

  function handleSelectTemplate(template: PromptTemplate) {
    const result = generatePromptFromTemplate(template, selectedText);

    setPromptInputHeight(MIN_PROMPT_INPUT_HEIGHT);
    setHandoffStatus(null);
    setGeneratedPrompt({
      selectedText,
      templateTitle: template.title,
      editablePrompt: result.prompt,
      result,
    });
  }

  async function handleCopyPrompt() {
    if (!canHandoffPrompt) {
      setHandoffStatus('Enter prompt text before copying.');
      return;
    }

    try {
      await Clipboard.setStringAsync(currentEditedPrompt);
      setHandoffStatus('Copied edited prompt to clipboard.');
    } catch {
      setHandoffStatus('Could not copy the edited prompt.');
    }
  }

  async function handleSharePrompt() {
    if (!canHandoffPrompt) {
      setHandoffStatus('Enter prompt text before sharing.');
      return;
    }

    try {
      await Share.share(
        { message: currentEditedPrompt },
        { dialogTitle: 'Share generated prompt' },
      );
      setHandoffStatus('Share sheet opened for the edited prompt.');
    } catch {
      setHandoffStatus('Could not open the share sheet.');
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <StatusBar barStyle="dark-content" />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.eyebrow}>Android MVP debug shell</Text>
        <Text style={styles.title}>Prompt Actions</Text>
        <Text style={styles.subtitle}>
          Android selected-text handoff is wired for the native spike. Use an Android selected-text menu to send text into this local debug display.
        </Text>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Selected text preview</Text>
          {hasHandoffText ? (
            <>
              <ScrollView style={styles.previewBox} nestedScrollEnabled>
                <Text style={styles.previewText}>{handoff.selectedText}</Text>
              </ScrollView>
              <View style={styles.metadataGrid}>
                <View style={styles.metadataItem}>
                  <Text style={styles.metadataLabel}>Source</Text>
                  <Text style={styles.metadataValue}>{handoff.source}</Text>
                </View>
                <View style={styles.metadataItem}>
                  <Text style={styles.metadataLabel}>Read-only</Text>
                  <Text style={styles.metadataValue}>{handoff.isReadOnly ? 'Yes' : 'No'}</Text>
                </View>
                <View style={styles.metadataItem}>
                  <Text style={styles.metadataLabel}>Received</Text>
                  <Text style={styles.metadataValue}>{handoff.receivedAt}</Text>
                </View>
              </View>
            </>
          ) : (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyTitle}>No selected text received yet</Text>
              <Text style={styles.emptyText}>
                Open this app from an Android selected-text action to populate this local in-memory display.
              </Text>
            </View>
          )}
        </View>

        <View style={styles.card}>
          <TemplatePicker canGeneratePrompt={hasHandoffText} onSelectTemplate={handleSelectTemplate} />
        </View>

        {visibleGeneratedPrompt ? (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Prompt preview</Text>
            <Text style={styles.generatedMeta}>Template: {visibleGeneratedPrompt.templateTitle}</Text>
            {visibleGeneratedPrompt.result.status === 'empty-selection' ? (
              <View style={styles.emptyBox}>
                <Text style={styles.emptyTitle}>Selected text is required</Text>
                <Text style={styles.emptyText}>{visibleGeneratedPrompt.result.message}</Text>
              </View>
            ) : null}
            <TextInput
              accessibilityLabel="Editable generated prompt"
              multiline
              onChangeText={(nextPrompt) => {
                setHandoffStatus(null);
                setGeneratedPrompt((currentPrompt) => {
                  if (!currentPrompt || currentPrompt.selectedText !== selectedText) {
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
                    event.nativeEvent.contentSize.height + PROMPT_INPUT_VERTICAL_PADDING,
                  ),
                );
              }}
              scrollEnabled={false}
              style={[styles.generatedPromptInput, { height: promptInputHeight }]}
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
                <Text style={canHandoffPrompt ? styles.handoffButtonText : styles.handoffButtonTextDisabled}>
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
                <Text style={canHandoffPrompt ? styles.handoffButtonText : styles.handoffButtonTextDisabled}>
                  Share prompt
                </Text>
              </Pressable>
            </View>
            {handoffStatus ? <Text style={styles.handoffStatus}>{handoffStatus}</Text> : null}
          </View>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  content: {
    flexGrow: 1,
    gap: 16,
    justifyContent: 'flex-start',
    padding: 24,
    paddingBottom: 48,
  },
  eyebrow: {
    marginBottom: 8,
    color: '#2563eb',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.4,
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  title: {
    marginBottom: 12,
    color: '#0f172a',
    fontSize: 32,
    fontWeight: '700',
    textAlign: 'center',
  },
  subtitle: {
    marginBottom: 24,
    color: '#475569',
    fontSize: 16,
    lineHeight: 23,
    textAlign: 'center',
  },
  card: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 20,
    padding: 18,
    backgroundColor: '#ffffff',
  },
  sectionTitle: {
    marginBottom: 12,
    color: '#0f172a',
    fontSize: 18,
    fontWeight: '700',
  },
  previewBox: {
    maxHeight: 280,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 14,
    padding: 14,
    backgroundColor: '#f8fafc',
  },
  previewText: {
    color: '#0f172a',
    fontSize: 15,
    lineHeight: 22,
  },
  generatedMeta: {
    marginBottom: 12,
    color: '#475569',
    fontSize: 14,
  },
  generatedPromptInput: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 14,
    padding: 14,
    color: '#0f172a',
    backgroundColor: '#f8fafc',
    fontSize: 15,
    lineHeight: 22,
  },
  handoffActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 14,
  },
  handoffButton: {
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: '#2563eb',
  },
  handoffButtonDisabled: {
    backgroundColor: '#cbd5e1',
  },
  handoffButtonPressed: {
    opacity: 0.8,
  },
  handoffButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
  },
  handoffButtonTextDisabled: {
    color: '#64748b',
    fontSize: 14,
    fontWeight: '700',
  },
  handoffStatus: {
    marginTop: 10,
    color: '#475569',
    fontSize: 14,
    lineHeight: 20,
  },
  metadataGrid: {
    gap: 10,
    marginTop: 14,
  },
  metadataItem: {
    gap: 4,
  },
  metadataLabel: {
    color: '#64748b',
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  metadataValue: {
    color: '#334155',
    fontSize: 14,
  },
  emptyBox: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 14,
    padding: 18,
    backgroundColor: '#f8fafc',
  },
  emptyTitle: {
    marginBottom: 8,
    color: '#0f172a',
    fontSize: 16,
    fontWeight: '700',
  },
  emptyText: {
    color: '#475569',
    fontSize: 15,
    lineHeight: 22,
  },
});
