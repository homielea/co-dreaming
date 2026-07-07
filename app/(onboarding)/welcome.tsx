import { router } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { Body, Button, Caption, Screen } from '../../src/components/ui';
import { ACCENTS, colors, radius, serifItalic, spacing, type } from '../../src/lib/theme';
import { useSpaceStore } from '../../src/state/spaceStore';
import { Pressable } from 'react-native';

// Solo-first setup. The partner is an invitation for later, never a
// requirement — this screen doesn't even mention joining.

export default function Welcome() {
  const createAccount = useSpaceStore((s) => s.createAccount);
  const [name, setName] = useState('');
  const [accent, setAccent] = useState<string>(ACCENTS[0].value);

  return (
    <Screen>
      <Text style={styles.eyebrow}>co-dreaming</Text>
      <Text style={[type.display, styles.title]}>
        Every night you go somewhere.{'\n'}Start keeping the postcards.
      </Text>
      <Body soft style={styles.lead}>
        A quiet journal for what you dream — quick to catch in the morning, lovely to
        wander back through. Later, if you want, one person you trust can keep theirs
        beside yours.
      </Body>

      <Caption style={styles.label}>What should your dreams call you?</Caption>
      <TextInput
        style={styles.input}
        placeholder="Your first name is plenty"
        placeholderTextColor={colors.soft}
        value={name}
        onChangeText={setName}
      />

      <Caption style={styles.label}>Pick your color</Caption>
      <View style={styles.swatchRow}>
        {ACCENTS.map((a) => (
          <Pressable
            key={a.value}
            onPress={() => setAccent(a.value)}
            style={[
              styles.swatch,
              { backgroundColor: a.value },
              accent === a.value && styles.swatchActive,
            ]}
            accessibilityRole="button"
            accessibilityLabel={`accent ${a.name}`}
            accessibilityState={{ selected: accent === a.value }}
          />
        ))}
      </View>

      <Button
        label="Begin"
        accent={accent}
        disabled={name.trim().length === 0}
        onPress={() => {
          createAccount(name, accent);
          router.replace('/(space)/journal');
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  eyebrow: {
    ...type.caption,
    color: colors.amber,
    letterSpacing: 3,
    textTransform: 'uppercase',
    marginBottom: spacing.md,
    marginTop: spacing.xl,
  },
  title: { color: colors.text, marginBottom: spacing.md },
  lead: { fontFamily: serifItalic, fontSize: 16, lineHeight: 25, marginBottom: spacing.xl },
  label: { marginBottom: spacing.xs },
  input: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    color: colors.text,
    padding: spacing.md,
    fontSize: 16,
    marginBottom: spacing.lg,
  },
  swatchRow: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.xl },
  swatch: { width: 40, height: 40, borderRadius: 20 },
  swatchActive: { borderWidth: 3, borderColor: colors.text },
});
