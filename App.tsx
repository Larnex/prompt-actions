import { ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';

import { hasSelectedText } from './src/features/processText/processTextHandoff';
import { useProcessTextHandoff } from './src/features/processText/useProcessTextHandoff';

export default function App() {
  const handoff = useProcessTextHandoff();
  const hasHandoffText = hasSelectedText(handoff);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <ScrollView contentContainerStyle={styles.content}>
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
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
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
