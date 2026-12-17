/**
 * TutorialModal.tsx — Interactive 4-Step Visual Tutorial for Pasa 3D.
 */
import React, { useState } from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useGameStore } from '../store/useGameStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { THEME } from '../constants/gameConfig';

interface TutorialStep {
  badge: string;
  title: string;
  body: string;
  tip: string;
}

const STEPS: TutorialStep[] = [
  {
    badge: '👆  FLING UP',
    title: '1. Fling the 7 Cowries',
    body: 'Swipe upward anywhere on the board to toss all 7 cowrie shells onto the wooden floor. Faster flings throw harder!',
    tip: '1–6 Mouth-Up = 1–6 Steps  •  0 Up (Pau) = 25 + Bonus  •  7 Up (Chhakka) = 7 + Bonus',
  },
  {
    badge: '✨  TOUCH TOKEN',
    title: '2. Touch Your Token to Move',
    body: 'After your toss, legal tokens glow with a golden ring. Touch the token you want to move (or tap its glowing landing tile) to hop along the track.',
    tip: 'Tokens enter at your arm’s right tip and race counter-clockwise around all 4 arms.',
  },
  {
    badge: '⚔️  GHAR & CAPTURES',
    title: '3. Safe Zones & Captures',
    body: 'Elevated Golden X tiles (Ghar) are Safe Zones where tokens can share space safely. Landing on an enemy on a normal tile captures them!',
    tip: 'Crimson target rings show capture opportunities — every capture awards a Bonus Throw!',
  },
  {
    badge: '♛  CHARKONI HUB',
    title: '4. Reach Charkoni to Win',
    body: 'After circling the perimeter, turn up your colored middle home column and land in the center Charkoni lotus hub with an exact roll.',
    tip: 'First player to bring all tokens into Charkoni wins! Try Quick (2 Gotis) for fast matches.',
  },
];

export const TutorialModal: React.FC = () => {
  const showTutorial = useGameStore((s) => s.showTutorial);
  const setShowTutorial = useGameStore((s) => s.setShowTutorial);
  const markTutorialSeen = useSettingsStore((s) => s.markTutorialSeen);
  const [stepIndex, setStepIndex] = useState(0);

  const step = STEPS[stepIndex];
  const isLast = stepIndex === STEPS.length - 1;

  const closeTutorial = () => {
    markTutorialSeen();
    setShowTutorial(false);
    setStepIndex(0);
  };

  return (
    <Modal
      visible={showTutorial}
      transparent
      animationType="fade"
      onRequestClose={closeTutorial}
    >
      <View style={styles.backdrop}>
        <View style={styles.card}>
          {/* Header with Skip */}
          <View style={styles.headerRow}>
            <Text style={styles.kicker}>HOW TO PLAY PASA</Text>
            <TouchableOpacity onPress={closeTutorial}>
              <Text style={styles.skipText}>Skip</Text>
            </TouchableOpacity>
          </View>

          {/* Visual Badge */}
          <View style={styles.badgeBox}>
            <Text style={styles.badgeText}>{step.badge}</Text>
          </View>

          <Text style={styles.title}>{step.title}</Text>
          <Text style={styles.body}>{step.body}</Text>

          <View style={styles.tipBox}>
            <Text style={styles.tipText}>{step.tip}</Text>
          </View>

          {/* Progress Dots */}
          <View style={styles.dotsRow}>
            {STEPS.map((_, i) => (
              <View
                key={i}
                style={[styles.dot, i === stepIndex && styles.dotActive]}
              />
            ))}
          </View>

          {/* Nav Buttons */}
          <View style={styles.navRow}>
            {stepIndex > 0 ? (
              <TouchableOpacity
                style={styles.backBtn}
                onPress={() => setStepIndex((i) => Math.max(0, i - 1))}
              >
                <Text style={styles.backBtnText}>BACK</Text>
              </TouchableOpacity>
            ) : (
              <View style={{ flex: 1 }} />
            )}

            <TouchableOpacity
              activeOpacity={0.85}
              style={styles.nextBtn}
              onPress={() => {
                if (isLast) {
                  closeTutorial();
                } else {
                  setStepIndex((i) => i + 1);
                }
              }}
            >
              <Text style={styles.nextBtnText}>
                {isLast ? 'START PLAYING' : 'NEXT ›'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.82)',
    justifyContent: 'center',
    padding: 22,
  },
  card: {
    backgroundColor: THEME.bgSurface,
    borderRadius: 22,
    padding: 20,
    borderWidth: 1.5,
    borderColor: THEME.goldBright,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  kicker: {
    color: THEME.gold,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 2,
  },
  skipText: {
    color: THEME.ivoryMuted,
    fontSize: 13,
    fontWeight: '700',
  },
  badgeBox: {
    backgroundColor: 'rgba(230, 184, 76, 0.14)',
    borderWidth: 1,
    borderColor: THEME.borderGold,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 14,
  },
  badgeText: {
    color: THEME.goldBright,
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  title: {
    color: THEME.ivory,
    fontSize: 20,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 8,
  },
  body: {
    color: THEME.ivoryMuted,
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
    marginBottom: 14,
  },
  tipBox: {
    backgroundColor: 'rgba(0,0,0,0.32)',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: THEME.borderSubtle,
    marginBottom: 16,
  },
  tipText: {
    color: THEME.goldBright,
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 18,
    textAlign: 'center',
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 16,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  dotActive: {
    width: 22,
    backgroundColor: THEME.goldBright,
  },
  navRow: {
    flexDirection: 'row',
    gap: 10,
  },
  backBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: THEME.borderGold,
    alignItems: 'center',
  },
  backBtnText: {
    color: THEME.gold,
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  nextBtn: {
    flex: 1.4,
    backgroundColor: THEME.gold,
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
  },
  nextBtnText: {
    color: '#1E1108',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
});
