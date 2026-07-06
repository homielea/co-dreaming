import { router } from 'expo-router';
import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { OverlapCard } from '../../src/components/OverlapCard';
import { Body, Button, Caption, Card, Screen } from '../../src/components/ui';
import { pairOverlaps, selfOverlaps } from '../../src/lib/overlaps';
import { promptFor } from '../../src/lib/prompts';
import { colors, serifItalic, spacing, type } from '../../src/lib/theme';
import { useSpaceStore } from '../../src/state/spaceStore';

// Where dreams meet. Rare beats loud: below threshold this screen says
// nothing, warmly — it never manufactures a coincidence.

export default function Overlaps() {
  const currentUser = useSpaceStore((s) => s.currentUser);
  const partner = useSpaceStore((s) => s.partner);
  const space = useSpaceStore((s) => s.space);
  const dreams = useSpaceStore((s) => s.dreams);

  const { self, pair } = useMemo(() => {
    if (!space || !currentUser) return { self: [], pair: [] };
    const mine = dreams.filter((d) => d.authorId === currentUser.id);
    const theirs = partner
      ? dreams.filter((d) => d.authorId === partner.id && d.sharedWithPartner)
      : [];
    return {
      self: selfOverlaps(space.id, mine),
      pair: partner ? pairOverlaps(space.id, mine, theirs) : [],
    };
  }, [space, currentUser, partner, dreams]);

  if (!currentUser || !space) return null;
  const all = [...pair, ...self];

  return (
    <Screen>
      {all.length === 0 ? (
        <>
          <Text style={[type.display, styles.title]}>Nothing has crossed yet.</Text>
          <Body soft style={styles.empty}>
            Overlaps are rare on purpose — when one appears, it will have earned the
            glow. Keep catching your mornings; the crossings come on their own time.
          </Body>
        </>
      ) : (
        <>
          <Text style={[type.display, styles.title]}>
            {pair.length > 0 ? 'The two of you crossed.' : 'Your dreams are rhyming.'}
          </Text>
          {all.map((o) => {
            const prompt = promptFor(o);
            return (
              <View key={o.id}>
                <OverlapCard
                  overlap={o}
                  dreams={dreams}
                  colorA={currentUser.avatarColor}
                  colorB={o.isPairOverlap ? partner?.avatarColor ?? null : null}
                  partnerName={partner?.displayName ?? null}
                />
                <Card style={styles.promptCard}>
                  <Caption style={styles.promptLabel}>something to sit with</Caption>
                  <Text style={styles.promptText}>{prompt.text}</Text>
                </Card>
              </View>
            );
          })}
          {!partner && (
            <View style={styles.inviteBlock}>
              <Body soft style={styles.inviteLead}>
                Imagine this glow when it's two of you.
              </Body>
              <Button
                kind="quiet"
                label="Invite the person you dream about"
                onPress={() => router.push('/(space)/invite')}
              />
            </View>
          )}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { color: colors.text, marginBottom: spacing.md },
  empty: { fontFamily: serifItalic, fontSize: 16, lineHeight: 25 },
  promptCard: { marginTop: -spacing.xs },
  promptLabel: { letterSpacing: 2, textTransform: 'uppercase', marginBottom: spacing.xs },
  promptText: { ...type.dream, color: colors.text },
  inviteBlock: { marginTop: spacing.lg },
  inviteLead: { textAlign: 'center', marginBottom: spacing.sm },
});
