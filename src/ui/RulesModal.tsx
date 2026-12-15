/**
 * RulesModal.tsx — Quick visual guide to traditional Nepali Pasa rules.
 */
import React from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { useGameStore } from '../store/useGameStore';
import { THEME } from '../constants/gameConfig';

export const RulesModal: React.FC = () => {
  const showRules = useGameStore((s) => s.showRules);
  const setShowRules = useGameStore((s) => s.setShowRules);

  return (
    <Modal
      visible={showRules}
      transparent
      animationType="fade"
      onRequestClose={() => setShowRules(false)}
    >
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Text style={styles.title}>HOW TO PLAY PASA</Text>

          <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
            <Text style={styles.heading}>1. Cowrie Shell Scoring (7 Shells)</Text>
            <Text style={styles.body}>
              • <Text style={styles.bold}>1–6 Mouth-Up:</Text> Move 1 to 6 steps.{'\n'}
              • <Text style={styles.bold}>0 Mouth-Up (पाउ / Pau):</Text> Move{' '}
              <Text style={styles.gold}>25 steps + Bonus Throw!</Text>{'\n'}
              • <Text style={styles.bold}>7 Mouth-Up (छक्का / Chhakka):</Text> Move{' '}
              <Text style={styles.gold}>7 steps + Bonus Throw!</Text>
            </Text>

            <Text style={styles.heading}>2. Journey to Charkoni</Text>
            <Text style={styles.body}>
              Each player has 4 pawns (Gotis). Enter at your arm's outer right
              tip, travel counter-clockwise around the cross perimeter, turn up
              your colored middle home column, and enter the center{' '}
              <Text style={styles.gold}>Charkoni</Text> with an exact roll.
            </Text>

            <Text style={styles.heading}>3. Safe Zones (Ghar) & Captures</Text>
            <Text style={styles.body}>
              • <Text style={styles.bold}>Gold X Tiles (Ghar):</Text> Safe zones
              where pawns cannot be captured and can stack together.{'\n'}
              • <Text style={styles.bold}>Capturing:</Text> Landing on an
              opponent's pawn on an unsafe tile sends it back to their Home Yard
              and awards you a <Text style={styles.gold}>Bonus Throw!</Text>
            </Text>

            <Text style={styles.heading}>4. Winning</Text>
            <Text style={styles.body}>
              The first player to bring all 4 Gotis into the Charkoni center
              wins the match!
            </Text>
          </ScrollView>

          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.closeBtn}
            onPress={() => setShowRules(false)}
          >
            <Text style={styles.closeBtnText}>GOT IT</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    backgroundColor: THEME.bgSurface,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1.5,
    borderColor: THEME.gold,
    maxHeight: '80%',
  },
  title: {
    color: THEME.goldBright,
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 2,
    textAlign: 'center',
    marginBottom: 14,
  },
  scroll: {
    marginBottom: 16,
  },
  heading: {
    color: THEME.gold,
    fontSize: 14,
    fontWeight: '700',
    marginTop: 10,
    marginBottom: 4,
  },
  body: {
    color: THEME.ivory,
    fontSize: 13,
    lineHeight: 20,
  },
  bold: {
    fontWeight: '700',
    color: '#FFFFFF',
  },
  gold: {
    fontWeight: '700',
    color: THEME.goldBright,
  },
  closeBtn: {
    backgroundColor: THEME.gold,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  closeBtnText: {
    color: '#1E1108',
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
});
