import { router } from 'expo-router';
import React, { useState } from 'react';
import { Share, StyleSheet, Text, TextInput, View } from 'react-native';
import { Body, Button, Caption, Card, Screen } from '../../src/components/ui';
import { ACCENTS, colors, radius, serifItalic, spacing, type } from '../../src/lib/theme';
import { useSpaceStore } from '../../src/state/spaceStore';
import { Pressable } from 'react-native';

// The invite: warm, one clear action, never a nag. Exactly two seats, ever.
// Joining from another device arrives with the backend adapter; the token
// model (single-use, expiring, revocable) is fully real already.

export default function Invite() {
  const currentUser = useSpaceStore((s) => s.currentUser);
  const partner = useSpaceStore((s) => s.partner);
  const invites = useSpaceStore((s) => s.invites);
  const createInvite = useSpaceStore((s) => s.createInvite);
  const revokeInvite = useSpaceStore((s) => s.revokeInvite);
  const acceptInvite = useSpaceStore((s) => s.acceptInvite);

  const pending = invites.find((i) => i.status === 'pending') ?? null;

  // join-side state (same-device demo of the join flow until the backend lands)
  const [joinToken, setJoinToken] = useState('');
  const [joinName, setJoinName] = useState('');
  const [joinAccent, setJoinAccent] = useState<string>(ACCENTS[1].value);
  const [joinError, setJoinError] = useState(false);

  if (partner) {
    return (
      <Screen>
        <Text style={[type.display, styles.title]}>The two of you.</Text>
        <Body soft style={styles.lead}>
          {partner.displayName} keeps their pages beside yours now. What each of you
          marks as shared, the other can read — nothing else crosses over.
        </Body>
        <Button kind="quiet" label="Back to the journal" onPress={() => router.back()} />
      </Screen>
    );
  }

  return (
    <Screen>
      <Text style={[type.display, styles.title]}>
        Invite the person you dream about.
      </Text>
      <Body soft style={styles.lead}>
        One person, one invitation. They get their own journal beside yours; you both
        choose, dream by dream, what the other can read. When your nights start to
        rhyme, you'll both know.
      </Body>

      {!pending ? (
        <Button
          label="Make an invitation"
          accent={currentUser?.avatarColor}
          onPress={() => createInvite()}
        />
      ) : (
        <Card>
          <Caption style={styles.tokenLabel}>their key, for seven days</Caption>
          <Text style={styles.token}>{pending.token}</Text>
          <Button
            label="Send it to them"
            accent={currentUser?.avatarColor}
            onPress={() => {
              void Share.share({
                message: `Come dream next to me. My invitation key: ${pending.token}`,
              }).catch(() => undefined);
            }}
          />
          <Button kind="quiet" label="Take it back" onPress={() => revokeInvite(pending.id)} />
        </Card>
      )}

      <View style={styles.joinBlock}>
        <Caption style={styles.joinLabel}>holding someone's key?</Caption>
        <TextInput
          style={styles.input}
          placeholder="Paste the invitation key"
          placeholderTextColor={colors.soft}
          value={joinToken}
          onChangeText={(t) => {
            setJoinToken(t);
            setJoinError(false);
          }}
        />
        <TextInput
          style={styles.input}
          placeholder="Your name"
          placeholderTextColor={colors.soft}
          value={joinName}
          onChangeText={setJoinName}
        />
        <View style={styles.swatchRow}>
          {ACCENTS.map((a) => (
            <Pressable
              key={a.value}
              onPress={() => setJoinAccent(a.value)}
              style={[
                styles.swatch,
                { backgroundColor: a.value },
                joinAccent === a.value && styles.swatchActive,
              ]}
            />
          ))}
        </View>
        {joinError && (
          <Caption style={styles.error}>
            That key doesn't open anything — it may have expired or been taken back.
            Ask for a fresh one.
          </Caption>
        )}
        <Button
          kind="quiet"
          label="Join their nights"
          disabled={joinToken.trim().length === 0 || joinName.trim().length === 0}
          onPress={() => {
            const ok = acceptInvite(joinToken.trim(), joinName, joinAccent);
            if (ok) router.replace('/(space)/journal');
            else setJoinError(true);
          }}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { color: colors.text, marginBottom: spacing.md },
  lead: { fontFamily: serifItalic, fontSize: 16, lineHeight: 25, marginBottom: spacing.lg },
  tokenLabel: { letterSpacing: 2, textTransform: 'uppercase', marginBottom: spacing.xs },
  token: { ...type.dream, color: colors.amber, marginBottom: spacing.md },
  joinBlock: { marginTop: spacing.xl },
  joinLabel: { letterSpacing: 2, textTransform: 'uppercase', marginBottom: spacing.sm },
  input: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    color: colors.text,
    padding: spacing.md,
    fontSize: 15,
    marginBottom: spacing.sm,
  },
  swatchRow: { flexDirection: 'row', gap: spacing.md, marginVertical: spacing.sm },
  swatch: { width: 32, height: 32, borderRadius: 16 },
  swatchActive: { borderWidth: 3, borderColor: colors.text },
  error: { color: '#D99A8B', marginBottom: spacing.sm },
});
