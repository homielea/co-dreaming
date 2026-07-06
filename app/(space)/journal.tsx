import { router } from 'expo-router';
import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScrollView } from 'react-native';
import { DreamCard } from '../../src/components/DreamCard';
import { Body, Button, Caption } from '../../src/components/ui';
import { selfOverlaps, pairOverlaps } from '../../src/lib/overlaps';
import { colors, serifItalic, spacing, type } from '../../src/lib/theme';
import { useSpaceStore } from '../../src/state/spaceStore';

// The journal — home. Solo screens read as finished and lovely; the partner
// is an invitation, never an error state.

export default function Journal() {
  const currentUser = useSpaceStore((s) => s.currentUser);
  const partner = useSpaceStore((s) => s.partner);
  const space = useSpaceStore((s) => s.space);
  const dreams = useSpaceStore((s) => s.dreams);

  const mine = useMemo(
    () =>
      dreams
        .filter((d) => d.authorId === currentUser?.id)
        .sort((a, b) => b.capturedAt.localeCompare(a.capturedAt)),
    [dreams, currentUser?.id]
  );
  const theirs = useMemo(
    () =>
      dreams
        .filter((d) => d.authorId === partner?.id && d.sharedWithPartner)
        .sort((a, b) => b.capturedAt.localeCompare(a.capturedAt)),
    [dreams, partner?.id]
  );

  const overlapCount = useMemo(() => {
    if (!space || !currentUser) return 0;
    const self = selfOverlaps(space.id, mine);
    const pair = partner ? pairOverlaps(space.id, mine, theirs) : [];
    return self.length + pair.length;
  }, [space, currentUser, partner, mine, theirs]);

  if (!currentUser || !space) return null;

  const merged = [...mine, ...theirs].sort((a, b) =>
    b.capturedAt.localeCompare(a.capturedAt)
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.eyebrow}>
          {partner ? `you & ${partner.displayName}` : currentUser.displayName}
        </Text>
        <Text style={[type.display, styles.title]}>
          {merged.length === 0 ? 'The book is open.' : 'Night pages'}
        </Text>

        <Button
          label="Catch this morning's dream"
          accent={currentUser.avatarColor}
          onPress={() => router.push('/(space)/capture')}
        />
        <View style={styles.quietRow}>
          <View style={styles.quietCol}>
            <Button
              kind="quiet"
              label={overlapCount > 0 ? `Where dreams meet (${overlapCount})` : 'Where dreams meet'}
              onPress={() => router.push('/(space)/overlaps')}
            />
          </View>
          <View style={styles.quietCol}>
            <Button kind="quiet" label="Your week" onPress={() => router.push('/(space)/digest')} />
          </View>
        </View>

        {merged.length === 0 && (
          <Body soft style={styles.empty}>
            Nothing here yet — which is how every good journal starts. Tomorrow
            morning, before the day gets loud, catch whatever's still floating.
          </Body>
        )}

        {merged.map((d) => (
          <DreamCard
            key={d.id}
            dream={d}
            accent={d.authorId === currentUser.id ? currentUser.avatarColor : partner?.avatarColor ?? colors.soft}
            authorName={d.authorId === currentUser.id ? undefined : partner?.displayName}
          />
        ))}

        {!partner && merged.length > 0 && (
          <View style={styles.inviteWhisper}>
            <Caption style={styles.inviteText}>
              There's a second pillow in this app, whenever you want it.
            </Caption>
            <Button kind="quiet" label="Invite the person you dream about" onPress={() => router.push('/(space)/invite')} />
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xl * 2,
    maxWidth: 560,
    width: '100%',
    alignSelf: 'center',
  },
  eyebrow: {
    ...type.caption,
    color: colors.amber,
    letterSpacing: 3,
    textTransform: 'uppercase',
    marginBottom: spacing.sm,
  },
  title: { color: colors.text, marginBottom: spacing.lg },
  quietRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.lg },
  quietCol: { flex: 1 },
  empty: { fontFamily: serifItalic, fontSize: 16, lineHeight: 25 },
  inviteWhisper: { marginTop: spacing.lg },
  inviteText: { textAlign: 'center', marginBottom: spacing.sm },
});
