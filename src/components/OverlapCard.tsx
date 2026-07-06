import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { friendlyDate } from '../lib/dates';
import { colors, radius, spacing, type } from '../lib/theme';
import { Dream, Overlap } from '../types';

// The hero component and the visual signature of the product: two accent
// colors meeting and blending, under the amber glow that appears nowhere
// else in the app. A self-overlap is one color folding back on itself.

function overlapLine(o: Overlap, partnerName: string | null): string {
  if (!o.isPairOverlap) {
    return `You keep dreaming about ${o.label}.`;
  }
  if (o.kind === 'timing') {
    return `The same night, you both dreamed about ${o.label}.`;
  }
  return `You and ${partnerName ?? 'your partner'} both dreamed about ${o.label}.`;
}

export function OverlapCard({
  overlap,
  dreams,
  colorA,
  colorB,
  partnerName,
}: {
  overlap: Overlap;
  dreams: Dream[];
  colorA: string;
  colorB: string | null; // null → self-overlap: colorA folds back on itself
  partnerName: string | null;
}) {
  const right = overlap.isPairOverlap && colorB ? colorB : colorA;
  const connected = dreams.filter((d) => overlap.dreamIds.includes(d.id));

  return (
    <View style={styles.glowWrap}>
      <View style={styles.frame}>
        <LinearGradient
          colors={[`${colorA}30`, `${colorA}0A`, colors.card, `${right}0A`, `${right}30`]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={styles.gradient}
        >
          <Text style={styles.label}>{overlapLine(overlap, partnerName)}</Text>
          <View style={styles.seamRow}>
            <View style={[styles.seamDot, { backgroundColor: colorA }]} />
            <View style={styles.seamLine} />
            <Text style={styles.seamWord}>{overlap.label}</Text>
            <View style={styles.seamLine} />
            <View style={[styles.seamDot, { backgroundColor: right }]} />
          </View>
          {connected.map((d) => (
            <Text key={d.id} style={styles.fragment} numberOfLines={2}>
              {friendlyDate(d.dreamDate)} — {d.text}
            </Text>
          ))}
        </LinearGradient>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // the amber glow, reserved for this moment only
  glowWrap: {
    borderRadius: radius.lg + 2,
    marginBottom: spacing.md,
    shadowColor: colors.amber,
    shadowOpacity: 0.45,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 0 },
    elevation: 6,
  },
  frame: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.amberDeep,
    overflow: 'hidden',
  },
  gradient: { padding: spacing.md, backgroundColor: colors.card },
  label: { ...type.dream, color: colors.text, marginBottom: spacing.md },
  seamRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  seamDot: { width: 10, height: 10, borderRadius: 5 },
  seamLine: { flex: 1, height: 1, backgroundColor: colors.amberDeep, opacity: 0.6 },
  seamWord: {
    ...type.caption,
    color: colors.amber,
    fontVariant: ['small-caps'],
    letterSpacing: 1.5,
  },
  fragment: { ...type.caption, color: colors.soft, marginBottom: spacing.xs },
});
