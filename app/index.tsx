import { Redirect } from 'expo-router';
import React from 'react';
import { useSpaceStore } from '../src/state/spaceStore';

export default function Index() {
  const currentUser = useSpaceStore((s) => s.currentUser);
  return currentUser ? (
    <Redirect href="/(space)/journal" />
  ) : (
    <Redirect href="/(onboarding)/welcome" />
  );
}
