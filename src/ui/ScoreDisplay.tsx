/**
 * ScoreDisplay.tsx — Visual 7-Cowrie Result Tray & Event Toast Banner.
 */
import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useGameStore } from '../store/useGameStore';
import { THEME } from '../constants/gameConfig';

export const ScoreDisplay: React.FC = () => {
  const insets = useSafeAreaInsets();
  const lastRoll = useGameStore((s) => s.lastRoll);
  const lastEvent = useGameStore((s) => s.lastEvent);
  const bonusThrow = useGameStore((s) => s.bonusThrow);

  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (lastRoll) {
      scaleAnim.setValue(0.75);
      opacityAnim.setValue(0);
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 6,
          tension: 110,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 220,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [lastRoll, scaleAnim, opacityAnim]);

  const topOffset = Math.max(insets.top + 104, 114);

  return (
    <View
      style={[styles.wrapper, { top: topOffset }]}
      pointerEvents="none"
    >
      {/* ── Roll Result Banner ── */}
      {lastRoll && (
        <Animated.View
          style={[
            styles.rollCard,
            lastRoll.special !== null && styles.specialCard,
            { opacity: opacityAnim, transform: [{ scale: scaleAnim }] },
          ]}
        >
          {/* 7 Visual Cowrie Outcome Pills */}
          <View style={styles.cowrieRow}>
            {lastRoll.shellOutcomes.map((isUp, i) => (
              <View
                key={i}
                style={[
                  styles.cowrieIcon,
                  isUp ? styles.cowrieUp : styles.cowrieDown,
                ]}
              >
                {isUp && <View style={styles.cowrieSlit} />}
              </View>
            ))}
          </View>

          <View style={styles.scoreTextRow}>
            <Text
              style={[
                styles.scoreTitle,
                lastRoll.special !== null && styles.specialTitle,
              ]}
            >
              {lastRoll.special === 'PAU'
                ? 'पाउ! PAU — 25'
                : lastRoll.special === 'CHHAKKA'
                  ? 'छक्का! CHHAKKA — 7'
                  : `${lastRoll.steps} ${lastRoll.steps === 1 ? 'Step' : 'Steps'}`}
            </Text>

            {(lastRoll.grantsBonus || bonusThrow) && (
              <View style={styles.bonusPill}>
                <Text style={styles.bonusPillText}>+ BONUS</Text>
              </View>
            )}
          </View>
        </Animated.View>
      )}

      {/* ── Event Toast (Capture / Home / No Moves) ── */}
      {lastEvent && (
        <View
          style={[
            styles.eventPill,
            lastEvent.type === 'CAPTURE' && styles.eventCapture,
          ]}
        >
          <Text style={styles.eventText}>{lastEvent.message}</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 16,
    right: 16,
    alignItems: 'center',
    gap: 6,
  },
  rollCard: {
    backgroundColor: THEME.bgCard,
    borderRadius: 16,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderWidth: 1.5,
    borderColor: THEME.borderGold,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.45,
    shadowRadius: 8,
    elevation: 6,
  },
  specialCard: {
    backgroundColor: 'rgba(66, 36, 12, 0.96)',
    borderColor: THEME.goldBright,
    borderWidth: 2,
  },
  cowrieRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 6,
  },
  cowrieIcon: {
    width: 15,
    height: 21,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  cowrieUp: {
    backgroundColor: '#FAF0D7',
    borderColor: THEME.goldBright,
  },
  cowrieDown: {
    backgroundColor: '#5C4433',
    borderColor: '#7D6048',
    opacity: 0.65,
  },
  cowrieSlit: {
    width: 3,
    height: 12,
    borderRadius: 2,
    backgroundColor: '#2D160B',
  },
  scoreTextRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  scoreTitle: {
    color: THEME.ivory,
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  specialTitle: {
    color: THEME.goldBright,
    fontSize: 19,
  },
  bonusPill: {
    backgroundColor: THEME.crimson,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: THEME.gold,
  },
  bonusPillText: {
    color: THEME.ivory,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  eventPill: {
    backgroundColor: 'rgba(30, 18, 12, 0.92)',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: THEME.borderGold,
  },
  eventCapture: {
    backgroundColor: 'rgba(130, 24, 24, 0.92)',
    borderColor: THEME.goldBright,
  },
  eventText: {
    color: THEME.ivory,
    fontSize: 12,
    fontWeight: '700',
  },
});
