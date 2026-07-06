import React, { useMemo } from 'react';
import { StyleSheet, Text } from 'react-native';
import { OverlapCard } from '../../src/components/OverlapCard';
import { Body, Caption, Screen } from '../../src/components/ui';
import { buildDigest } from '../../src/lib/digest';
import { pairOverlaps, selfOverlaps } from '../../src/lib/overlaps';
import { colors, serifItalic, spacing, type } from '../../src/lib/theme';
import { useSpaceStore } from '../../src/state/spaceStore';

// The weekly recap — works one-sided from the first week, becomes shared
// when the pair is active.

export default function DigestScreen() {
  const currentUser = useSpaceStore((s) => s.currentUser);
  const partner = useSpaceStore((s) => s.partner);
  const space = useSpaceStore((s) => s.space);
  const dreams = useSpaceStore((s) => s.dreams);

  const { digest, overlaps } = useMemo(() => {
    if (!space || !currentUser) return { digest: null, overlaps: [] };
    const mine = dreams.filter((d) => d.authorId === currentUser.id);
    const theirs = partner
      ? dreams.filter((d) => d.authorId === partner.id && d.sharedWithPartner)
      : [];
    const all = [...selfOverlaps(space.id, mine), ...(partner ? pairOverlaps(space.id, mine, theirs) : [])];
    const visible = partner ? [...mine, ...theirs] : mine;
    // Recap the week of the most recent dream, so a Monday-morning capture of
    // Sunday night's dream doesn't read as an empty week.
    const latest = [...visible].sort((a, b) => b.dreamDate.localeCompare(a.dreamDate))[0];
    const anchor = latest ? new Date(`${latest.dreamDate}T12:00:00`) : new Date();
    return { digest: buildDigest(space.id, visible, all, anchor), overlaps: all };
  }, [space, currentUser, partner, dreams]);

  if (!currentUser || !space) return null;

  if (!digest) {
    return (
      <Screen>
        <Text style={[type.display, styles.title]}>A quiet week, so far.</Text>
        <Body soft style={styles.empty}>
          No dreams caught since Monday. The recap writes itself from whatever you
          gather — even one morning is enough to start.
        </Body>
      </Screen>
    );
  }

  const featured = overlaps.filter((o) => digest.overlaps.includes(o.id));

  return (
    <Screen>
      <Caption style={styles.range}>
        {digest.weekStart} — {digest.weekEnd}
        {partner ? ` · you & ${partner.displayName}` : ''}
      </Caption>
      <Text style={[type.display, styles.headline]}>{digest.headline}</Text>
      {featured.map((o) => (
        <OverlapCard
          key={o.id}
          overlap={o}
          dreams={dreams}
          colorA={currentUser.avatarColor}
          colorB={o.isPairOverlap ? partner?.avatarColor ?? null : null}
          partnerName={partner?.displayName ?? null}
        />
      ))}
      {featured.length === 0 && (
        <Body soft style={styles.empty}>
          No crossings this week — every dream kept to its own country. That's a fine
          kind of week too.
        </Body>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  range: { letterSpacing: 1, marginBottom: spacing.sm },
  title: { color: colors.text, marginBottom: spacing.md },
  headline: { color: colors.text, marginBottom: spacing.lg },
  empty: { fontFamily: serifItalic, fontSize: 16, lineHeight: 25 },
});
