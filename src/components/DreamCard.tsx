import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { friendlyDate } from '../lib/dates';
import { colors, radius, spacing, type } from '../lib/theme';
import { Dream } from '../types';

// A single dream, tinted with its author's accent along the spine. Derived
// tags appear subtly — never as scores, never as machinery.

export function DreamCard({
  dream,
  accent,
  authorName,
}: {
  dream: Dream;
  accent: string;
  authorName?: string; // shown for partner dreams
}) {
  return (
    <View style={[styles.card, { borderLeftColor: accent }]}>
      <View style={styles.metaRow}>
        <Text style={styles.meta}>
          {friendlyDate(dream.dreamDate)}
          {authorName ? ` · ${authorName}` : ''}
          {dream.mode === 'voice' ? ' · spoken' : ''}
        </Text>
        {!dream.sharedWithPartner && <Text style={styles.private}>just yours</Text>}
      </View>
      <Text style={styles.text}>{dream.text}</Text>
      {dream.tags.length > 0 && (
        <Text style={styles.tags}>
          {dream.tags.slice(0, 4).map((t) => t.label).join(' · ')}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    borderLeftWidth: 3,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  meta: { ...type.caption, color: colors.soft },
  private: { ...type.caption, color: colors.soft, fontStyle: 'italic' },
  text: { ...type.dream, color: colors.text },
  tags: { ...type.caption, color: colors.soft, marginTop: spacing.sm },
});
