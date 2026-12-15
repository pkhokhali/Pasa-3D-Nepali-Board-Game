/**
 * MainMenu.tsx — Royal Nepali Heritage title & match setup screen.
 */
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useGameStore, DEFAULT_GAME_CONFIG } from '../store/useGameStore';
import { useThrowStore } from '../components/ShellController';
import {
  THEME,
  PLAYER_COLORS,
  PLAYER_NAMES,
} from '../constants/gameConfig';
import { PlayerSeatConfig } from '../types/game';
import { RulesModal } from './RulesModal';

export const MainMenu: React.FC = () => {
  const startNewGame = useGameStore((s) => s.startNewGame);
  const setShowRules = useGameStore((s) => s.setShowRules);
  const resetThrowStore = useThrowStore((s) => s.resetThrowStore);

  const [playerCount, setPlayerCount] = useState<2 | 3 | 4>(4);
  const [seats, setSeats] = useState<PlayerSeatConfig[]>(
    DEFAULT_GAME_CONFIG.seats.map((s) => ({ ...s })),
  );

  const applyPlayerCount = (count: 2 | 3 | 4) => {
    setPlayerCount(count);
    setSeats((prev) =>
      prev.map((seat, idx) => {
        // For 2P, put players across from each other (Arm 0 & Arm 2) for symmetry!
        const active =
          count === 2 ? idx === 0 || idx === 2 : idx < count;
        return { ...seat, active };
      }),
    );
  };

  const toggleAI = (seatId: number) => {
    setSeats((prev) =>
      prev.map((seat) =>
        seat.id === seatId
          ? {
              ...seat,
              isAI: !seat.isAI,
              name:
                seat.id === 0
                  ? !seat.isAI
                    ? 'Bot 1'
                    : 'You'
                  : PLAYER_NAMES[seat.id],
            }
          : seat,
      ),
    );
  };

  const handleStart = () => {
    resetThrowStore();
    startNewGame({ seats });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Royal Crest Header ── */}
        <View style={styles.crestContainer}>
          <View style={styles.ornamentLine}>
            <View style={styles.lineBar} />
            <Text style={styles.diamondGlyph}>❖</Text>
            <View style={styles.lineBar} />
          </View>
          <Text style={styles.nepaliTitle}>पासा</Text>
          <Text style={styles.englishTitle}>PASA</Text>
          <Text style={styles.tagline}>
            TRADITIONAL NEPALI 3D COWRIE BOARD GAME
          </Text>
          <View style={styles.ornamentLine}>
            <View style={styles.lineBar} />
            <Text style={styles.diamondGlyph}>❖</Text>
            <View style={styles.lineBar} />
          </View>
        </View>

        {/* ── Match Setup Card ── */}
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>PLAYERS</Text>
          <View style={styles.countRow}>
            {([2, 3, 4] as const).map((cnt) => {
              const selected = playerCount === cnt;
              return (
                <TouchableOpacity
                  key={cnt}
                  activeOpacity={0.8}
                  style={[
                    styles.countButton,
                    selected && styles.countButtonSelected,
                  ]}
                  onPress={() => applyPlayerCount(cnt)}
                >
                  <Text
                    style={[
                      styles.countButtonText,
                      selected && styles.countButtonTextSelected,
                    ]}
                  >
                    {cnt} Players
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={[styles.sectionLabel, { marginTop: 18 }]}>
            SEATS & OPPONENTS
          </Text>
          <View style={styles.seatList}>
            {seats
              .filter((s) => s.active)
              .map((seat) => (
                <View key={seat.id} style={styles.seatRow}>
                  <View style={styles.seatLeft}>
                    <View
                      style={[
                        styles.seatDot,
                        { backgroundColor: PLAYER_COLORS[seat.id] },
                      ]}
                    />
                    <Text style={styles.seatName}>{seat.name}</Text>
                  </View>

                  <TouchableOpacity
                    activeOpacity={0.8}
                    style={[
                      styles.rolePill,
                      seat.isAI ? styles.rolePillAI : styles.rolePillHuman,
                    ]}
                    onPress={() => toggleAI(seat.id)}
                  >
                    <Text
                      style={[
                        styles.rolePillText,
                        seat.isAI
                          ? styles.rolePillTextAI
                          : styles.rolePillTextHuman,
                      ]}
                    >
                      {seat.isAI ? 'AI Bot' : 'Human'}
                    </Text>
                  </TouchableOpacity>
                </View>
              ))}
          </View>
        </View>

        {/* ── Primary Actions ── */}
        <TouchableOpacity
          activeOpacity={0.85}
          style={styles.playButton}
          onPress={handleStart}
        >
          <Text style={styles.playButtonText}>PLAY MATCH</Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.75}
          style={styles.rulesButton}
          onPress={() => setShowRules(true)}
        >
          <Text style={styles.rulesButtonText}>HOW TO PLAY PASA</Text>
        </TouchableOpacity>
      </ScrollView>

      <RulesModal />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: THEME.bgDeep,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 28,
  },
  crestContainer: {
    alignItems: 'center',
    marginBottom: 28,
  },
  ornamentLine: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '68%',
    marginVertical: 6,
  },
  lineBar: {
    flex: 1,
    height: 1,
    backgroundColor: THEME.goldDim,
  },
  diamondGlyph: {
    color: THEME.gold,
    fontSize: 14,
    marginHorizontal: 10,
  },
  nepaliTitle: {
    color: THEME.goldBright,
    fontSize: 54,
    fontWeight: '800',
    letterSpacing: 4,
    marginTop: 4,
  },
  englishTitle: {
    color: THEME.ivory,
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: 10,
    marginTop: -4,
  },
  tagline: {
    color: THEME.ivoryMuted,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 2,
    marginTop: 8,
    textAlign: 'center',
  },
  card: {
    backgroundColor: THEME.bgSurface,
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: THEME.borderGold,
    marginBottom: 22,
  },
  sectionLabel: {
    color: THEME.gold,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2,
    marginBottom: 10,
  },
  countRow: {
    flexDirection: 'row',
    gap: 8,
  },
  countButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: THEME.borderSubtle,
    alignItems: 'center',
  },
  countButtonSelected: {
    backgroundColor: 'rgba(230, 184, 76, 0.18)',
    borderColor: THEME.gold,
  },
  countButtonText: {
    color: THEME.ivoryMuted,
    fontSize: 13,
    fontWeight: '600',
  },
  countButtonTextSelected: {
    color: THEME.goldBright,
    fontWeight: '700',
  },
  seatList: {
    gap: 10,
  },
  seatRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(0,0,0,0.22)',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: THEME.borderSubtle,
  },
  seatLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  seatDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 1.5,
    borderColor: THEME.goldBright,
  },
  seatName: {
    color: THEME.ivory,
    fontSize: 15,
    fontWeight: '600',
  },
  rolePill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
  },
  rolePillHuman: {
    backgroundColor: 'rgba(230, 184, 76, 0.2)',
    borderColor: THEME.gold,
  },
  rolePillAI: {
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderColor: THEME.borderSubtle,
  },
  rolePillText: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  rolePillTextHuman: {
    color: THEME.goldBright,
  },
  rolePillTextAI: {
    color: THEME.ivoryMuted,
  },
  playButton: {
    backgroundColor: THEME.gold,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: THEME.goldBright,
    shadowColor: THEME.gold,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 6,
  },
  playButtonText: {
    color: '#1E1108',
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: 2.5,
  },
  rulesButton: {
    marginTop: 12,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: THEME.borderGold,
    backgroundColor: 'rgba(230, 184, 76, 0.06)',
  },
  rulesButtonText: {
    color: THEME.gold,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
});
