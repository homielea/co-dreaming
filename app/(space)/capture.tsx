import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
} from 'expo-audio';
import { router } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { Body, Button, Caption, Screen } from '../../src/components/ui';
import { transcribeVoice } from '../../src/ai';
import { colors, radius, serifItalic, spacing, type } from '../../src/lib/theme';
import { useSpaceStore } from '../../src/state/spaceStore';

// The CaptureSheet: morning-friendly, near-zero chrome, local-first. A dream
// renders the moment it's saved; nothing here waits on a network.

export default function Capture() {
  const currentUser = useSpaceStore((s) => s.currentUser);
  const partner = useSpaceStore((s) => s.partner);
  const captureDream = useSpaceStore((s) => s.captureDream);

  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const [text, setText] = useState('');
  const [shareIt, setShareIt] = useState(true);
  const [recording, setRecording] = useState(false);
  const [voiceReady, setVoiceReady] = useState(false);
  const startedAt = useRef(0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const perm = await requestRecordingPermissionsAsync();
        if (!perm.granted || cancelled) return;
        await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
        await recorder.prepareToRecordAsync();
        if (!cancelled) setVoiceReady(true);
      } catch {
        // typing still works — voice is a convenience, not a requirement
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleVoice = useCallback(async () => {
    if (!voiceReady) return;
    if (!recording) {
      recorder.record();
      startedAt.current = Date.now();
      setRecording(true);
      return;
    }
    await recorder.stop();
    setRecording(false);
    const uri = recorder.uri;
    if (!uri) return;
    const dream = captureDream({
      text: text.trim() || 'A spoken dream — words on the way.',
      mode: 'voice',
      audioUri: uri,
      sharedWithPartner: partner ? shareIt : shareIt, // stored either way; visible only if a partner ever joins
    });
    void transcribeVoice(uri).then((t) => {
      if (t) {
        useSpaceStore.setState((s) => ({
          dreams: s.dreams.map((d) => (d.id === dream.id ? { ...d, text: t } : d)),
        }));
      }
    });
    router.back();
  }, [voiceReady, recording, recorder, text, shareIt, partner, captureDream]);

  const saveText = () => {
    captureDream({ text, mode: 'text', sharedWithPartner: shareIt });
    router.back();
  };

  return (
    <Screen>
      <Text style={[type.display, styles.title]}>Still half in it?</Text>
      <Body soft style={styles.lead}>
        Fragments are fine. A color, a place, who was there — whatever's left.
      </Body>

      <TextInput
        style={styles.input}
        accessibilityLabel="Your dream, in whatever words are left"
        placeholder="We were in a house that was also a ship…"
        placeholderTextColor={colors.soft}
        value={text}
        onChangeText={setText}
        multiline
        autoFocus
      />

      <View style={styles.shareRow}>
        <View style={styles.shareText}>
          <Text style={[type.title, styles.shareTitle]}>
            {partner ? `${partner.displayName} can read this one` : 'Shared, if anyone ever joins'}
          </Text>
          <Caption>
            {shareIt
              ? partner
                ? 'They’ll see it in the shared pages.'
                : 'Until then, it’s only yours either way.'
              : 'Just yours. It stays out of the shared pages.'}
          </Caption>
        </View>
        <Switch
          accessibilityLabel="Share this dream in the shared pages"
          value={shareIt}
          onValueChange={setShareIt}
          trackColor={{ true: colors.amberDeep, false: colors.border }}
          thumbColor={shareIt ? colors.amber : colors.soft}
        />
      </View>

      <Button
        label="Keep it"
        accent={currentUser?.avatarColor}
        disabled={text.trim().length === 0}
        onPress={saveText}
      />
      {voiceReady && (
        <Pressable onPress={() => void toggleVoice()} style={({ pressed }) => [styles.voice, pressed && styles.pressed]}>
          <View style={[styles.voiceDot, recording && styles.voiceDotLive]} />
          <Text style={styles.voiceText}>
            {recording ? 'Listening… tap when you’re done' : 'Or just say it out loud'}
          </Text>
        </Pressable>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { color: colors.text, marginBottom: spacing.xs },
  lead: { fontFamily: serifItalic, fontSize: 15, marginBottom: spacing.lg },
  input: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    color: colors.text,
    padding: spacing.md,
    ...type.dream,
    minHeight: 140,
    textAlignVertical: 'top',
    marginBottom: spacing.lg,
  },
  shareRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  shareText: { flex: 1 },
  shareTitle: { color: colors.text, marginBottom: 2 },
  voice: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
  },
  voiceDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.soft },
  voiceDotLive: { backgroundColor: colors.amber },
  voiceText: { ...type.body, color: colors.soft },
  pressed: { opacity: 0.8 },
});
