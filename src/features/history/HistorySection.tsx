import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import type { PromptHistoryItem } from '../storage';
import {
  formatHistoryCreatedAt,
  getHistoryPromptPreview,
  getHistorySummary,
} from './historyDisplay';

type HistorySectionProps = {
  clearConfirmationPending: boolean;
  historyStatus: string | null;
  isBusy?: boolean;
  items: PromptHistoryItem[];
  loadError?: string | null;
  onCancelClearHistory: () => void;
  onClearHistory: () => void;
  onCopyHistoryItem: (item: PromptHistoryItem) => void;
  onDeleteHistoryItem: (item: PromptHistoryItem) => void;
  onRefreshHistory: () => void;
  onRequestClearHistory: () => void;
};

export function HistorySection({
  clearConfirmationPending,
  historyStatus,
  isBusy = false,
  items,
  loadError = null,
  onCancelClearHistory,
  onClearHistory,
  onCopyHistoryItem,
  onDeleteHistoryItem,
  onRefreshHistory,
  onRequestClearHistory,
}: HistorySectionProps) {
  const hasHistory = items.length > 0;

  return (
    <View style={styles.container} testID="history-section-root">
      <View style={styles.header}>
        <View style={styles.titleColumn}>
          <Text style={styles.heading}>History</Text>
          <Text style={styles.helperText}>
            Saved prompts stay local on this device. Use Save in the native selected-text popup to add an entry.
          </Text>
          <Text style={styles.summaryText}>{getHistorySummary(items)}</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          disabled={isBusy}
          onPress={onRefreshHistory}
          testID="history-refresh-button"
          style={({ pressed }) => [
            styles.secondaryButton,
            isBusy ? styles.buttonDisabled : null,
            pressed ? styles.buttonPressed : null,
          ]}
        >
          <Text style={styles.secondaryButtonText}>Refresh</Text>
        </Pressable>
      </View>

      {loadError ? (
        <View style={styles.errorBox}>
          <Text style={styles.emptyTitle}>History is unavailable</Text>
          <Text style={styles.emptyText}>Local saved prompts could not be opened. Use Refresh to try again. {loadError}</Text>
        </View>
      ) : null}

      {!loadError && !hasHistory ? (
        <View style={styles.emptyBox} testID="history-empty-state">
          <Text style={styles.emptyTitle}>No saved prompts yet</Text>
          <Text style={styles.emptyText}>
            Select text in another app, choose Prompt Actions, generate a prompt, then tap Save in the native popup. Nothing is saved automatically.
          </Text>
        </View>
      ) : null}

      {hasHistory ? (
        <View style={styles.actionsRow}>
          {clearConfirmationPending ? (
            <>
              <Pressable
                accessibilityRole="button"
                disabled={isBusy}
                onPress={onCancelClearHistory}
                testID="history-cancel-clear-button"
                style={({ pressed }) => [
                  styles.secondaryButton,
                  isBusy ? styles.buttonDisabled : null,
                  pressed ? styles.buttonPressed : null,
                ]}
              >
                <Text style={styles.secondaryButtonText}>Cancel clear</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                disabled={isBusy}
                onPress={onClearHistory}
                testID="history-confirm-clear-button"
                style={({ pressed }) => [
                  styles.dangerButton,
                  isBusy ? styles.buttonDisabled : null,
                  pressed ? styles.buttonPressed : null,
                ]}
              >
                <Text style={styles.dangerButtonText}>Confirm clear all</Text>
              </Pressable>
            </>
          ) : (
            <Pressable
              accessibilityRole="button"
              disabled={isBusy}
              onPress={onRequestClearHistory}
              testID="history-request-clear-button"
              style={({ pressed }) => [
                styles.dangerButton,
                isBusy ? styles.buttonDisabled : null,
                pressed ? styles.buttonPressed : null,
              ]}
            >
              <Text style={styles.dangerButtonText}>Clear all history</Text>
            </Pressable>
          )}
        </View>
      ) : null}

      {historyStatus ? <Text style={styles.statusText}>{historyStatus}</Text> : null}

      {hasHistory ? (
        <View style={styles.list}>
          {items.map((item) => (
            <View key={item.id} style={styles.historyCard} testID="history-entry-card">
              <View style={styles.entryHeader}>
                <View style={styles.titleColumn}>
                  <Text style={styles.entryTitle}>{item.templateTitle}</Text>
                  <Text style={styles.entryMeta}>{formatHistoryCreatedAt(item.createdAt)}</Text>
                </View>
              </View>
              <ScrollView style={styles.promptPreviewBox} nestedScrollEnabled>
                <Text style={styles.promptPreviewText}>{getHistoryPromptPreview(item.generatedPrompt)}</Text>
              </ScrollView>
              <View style={styles.actionsRow}>
                <Pressable
                  accessibilityLabel={`Copy history prompt from ${item.templateTitle}`}
                  accessibilityRole="button"
                  disabled={isBusy}
                  onPress={() => {
                    onCopyHistoryItem(item);
                  }}
                  testID="history-copy-button"
                  style={({ pressed }) => [
                    styles.primaryButton,
                    isBusy ? styles.buttonDisabled : null,
                    pressed ? styles.buttonPressed : null,
                  ]}
                >
                  <Text style={styles.primaryButtonText}>Copy prompt</Text>
                </Pressable>
                <Pressable
                  accessibilityLabel={`Delete history prompt from ${item.templateTitle}`}
                  accessibilityRole="button"
                  disabled={isBusy}
                  onPress={() => {
                    onDeleteHistoryItem(item);
                  }}
                  testID="history-delete-button"
                  style={({ pressed }) => [
                    styles.dangerButton,
                    isBusy ? styles.buttonDisabled : null,
                    pressed ? styles.buttonPressed : null,
                  ]}
                >
                  <Text style={styles.dangerButtonText}>Delete</Text>
                </Pressable>
              </View>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 14,
  },
  header: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  titleColumn: {
    flex: 1,
    gap: 4,
    minWidth: 220,
  },
  heading: {
    color: '#0f172a',
    fontSize: 18,
    fontWeight: '700',
  },
  helperText: {
    color: '#475569',
    fontSize: 14,
    lineHeight: 20,
  },
  summaryText: {
    color: '#334155',
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 18,
  },
  emptyBox: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 12,
    padding: 12,
    backgroundColor: '#f8fafc',
  },
  errorBox: {
    borderWidth: 1,
    borderColor: '#fecaca',
    borderRadius: 12,
    padding: 12,
    backgroundColor: '#fef2f2',
  },
  emptyTitle: {
    marginBottom: 4,
    color: '#0f172a',
    fontSize: 15,
    fontWeight: '700',
  },
  emptyText: {
    color: '#475569',
    fontSize: 14,
    lineHeight: 20,
  },
  statusText: {
    color: '#475569',
    fontSize: 14,
    lineHeight: 20,
  },
  list: {
    gap: 10,
  },
  historyCard: {
    gap: 10,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 14,
    padding: 12,
    backgroundColor: '#f8fafc',
  },
  entryHeader: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  entryTitle: {
    color: '#0f172a',
    fontSize: 15,
    fontWeight: '700',
  },
  entryMeta: {
    color: '#64748b',
    fontSize: 12,
  },
  promptPreviewBox: {
    maxHeight: 160,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    padding: 10,
    backgroundColor: '#ffffff',
  },
  promptPreviewText: {
    color: '#334155',
    fontSize: 14,
    lineHeight: 20,
  },
  actionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  primaryButton: {
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    backgroundColor: '#2563eb',
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
  secondaryButton: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    backgroundColor: '#ffffff',
  },
  secondaryButtonText: {
    color: '#334155',
    fontSize: 13,
    fontWeight: '700',
  },
  dangerButton: {
    borderWidth: 1,
    borderColor: '#fecaca',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    backgroundColor: '#fef2f2',
  },
  dangerButtonText: {
    color: '#b91c1c',
    fontSize: 13,
    fontWeight: '700',
  },
  buttonDisabled: {
    opacity: 0.55,
  },
  buttonPressed: {
    opacity: 0.8,
  },
});
