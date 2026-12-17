/**
 * MainMenu.tsx — Zero-scroll, user-friendly Royal Nepali Home Screen.
 *
 * Everything fits cleanly on one screen with zero scrolling:
 *   - Top utility bar with Tutorial (?) & Settings (⚙)
 *   - Mode selector (Solo vs AI / Pass & Play) + Match length (Classic 4 / Quick 2)
 *   - Player count (2P / 3P / 4P) + compact 2x2 interactive seat chips
 *   - Always-visible pinned PLAY NOW button at the bottom
 */
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useGameStore, DEFAULT_GAME_CONFIG } from '../store/useGameStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { useThrowStore } from '../components/ShellController';
import { THEME, PLAYER_COLORS, PLAYER_NAMES } from '../constants/gameConfig';
import { PlayerSeatConfig } from '../types/game';
import { SettingsModal } from './SettingsModal';
import { TutorialModal } from './TutorialModal';
import { RulesModal } from './RulesModal';

export const MainMenu: React.FC = () => {
  const startNewGame = useGameStore((s) => s.startNewGame);
  const setShowSettings = useGameStore((s) => s.setShowSettings);
  const setShowTutorial = useGameStore((s) => s.setShowTutorial);
  const resetThrowStore = useThrowStore((s) => s.resetThrowStore);

  const loaded = useSettingsStore((s) => s.loaded);
  const hasSeenTutorial = useSettingsStore((s) => s.hasSeenTutorial);

  const [playMode, setPlayMode] = useState<'SOLO' | 'PASS'>('SOLO');
  const [playerCount, setPlayerCount] = useState<2 | 3 | 4>(4);
  const [pawnsPerPlayer, setPawnsPerPlayer] = useState<2 | 4>(4);
  const [seats, setSeats] = useState<PlayerSeatConfig[]>(
    DEFAULT_GAME_CONFIG.seats.map((s) => ({ ...s })),
  );

  // Auto-show the interactive tutorial on a brand-new player's first visit
  useEffect(() => {
    if (loaded && !hasSeenTutorial) {
      setShowTutorial(true);
    }
  }, [loaded, hasSeenTutorial, setShowTutorial]);

  const applyPreset = (mode: 'SOLO' | 'PASS', count: 2 | 3 | 4) => {
    setPlayMode(mode);
    setPlayerCount(count);
    setSeats((prev) =>
      prev.map((seat, idx) => {
        const active = count === 2 ? idx === 0 || idx === 2 : idx < count;
        const isAI = mode === 'SOLO' ? idx !== 0 : false;
        const name =
          mode === 'PASS'
            ? `Player ${idx + 1}`
            : idx === 0
              ? 'You'
              : PLAYER_NAMES[idx];
        return { ...seat, active, isAI, name };
      }),
    );
  };

  const toggleSeatRole = (seatId: number) => {
    setSeats((prev) =>
      prev.map((seat) => {
        if (seat.id !== seatId) return seat;
        const nextAI = !seat.isAI;
        return {
          ...seat,
          isAI: nextAI,
          name:
            seat.id === 0
              ? nextAI
                ? 'Bot 1'
                : 'You'
              : nextAI
                ? PLAYER_NAMES[seat.id]
                : `Player ${seat.id + 1}`,
        };
      }),
    );
  };

  const handlePlay = () => {
    resetThrowStore();
    startNewGame({ seats, pawnsPerPlayer });
  };

  const activeSeats = seats.filter((s) => s.active);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.container}>
        {/* ── Top Bar: Tutorial & Settings ── */}
        <View style={styles.topBar}>
          <TouchableOpacity
            activeOpacity={0.75}
            style={styles.topBtn}
            onPress={() => setShowTutorial(true)}
          >
            <Text style={styles.topBtnText}>? Tutorial</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.75}
            style={styles.topBtn}
            onPress={() => setShowSettings(true)}
          >
            <Text style={styles.topBtnText}>⚙ Settings</Text>
          </TouchableOpacity>
        </View>

        {/* ── Compact Royal Crest ── */}
        <View style={styles.header}>
          <Text style={styles.nepaliTitle}>पासा</Text>
          <Text style={styles.englishTitle}>PASA 3D</Text>
          <Text style={styles.subtitle}>TRADITIONAL NEPALI COWRIE BOARD GAME</Text>
        </View>

        {/* ── Compact Setup Card (Fits 100% Without Scrolling) ── */}
        <View style={styles.card}>
          {/* Mode Toggle: Solo vs AI | Pass & Play */}
          <View style={styles.segmentRow}>
            <TouchableOpacity
              activeOpacity={0.8}
              style={[
                styles.segmentBtn,
                playMode === 'SOLO' && styles.segmentBtnActive,
              ]}
              onPress={() => applyPreset('SOLO', playerCount)}
            >
              <Text
                style={[
                  styles.segmentText,
                  playMode === 'SOLO' && styles.segmentTextActive,
                ]}
              >
                Solo vs AI
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              activeOpacity={0.8}
              style={[
                styles.segmentBtn,
                playMode === 'PASS' && styles.segmentBtnActive,
              ]}
              onPress={() => applyPreset('PASS', playerCount)}
            >
              <Text
                style={[
                  styles.segmentText,
                  playMode === 'PASS' && styles.segmentTextActive,
                ]}
              >
                Pass & Play
              </Text>
            </TouchableOpacity>
          </View>

          {/* Players (2P/3P/4P) + Match Speed (Classic 4 / Quick 2) */}
          <View style={styles.rowHeader}>
            <Text style={styles.label}>PLAYERS</Text>
            <View style={styles.matchTypePills}>
              <TouchableOpacity
                activeOpacity={0.8}
                style={[
                  styles.miniPill,
                  pawnsPerPlayer === 4 && styles.miniPillActive,
                ]}
                onPress={() => setPawnsPerPlayer(4)}
              >
                <Text
                  style={[
                    styles.miniPillText,
                    pawnsPerPlayer === 4 && styles.miniPillTextActive,
                  ]}
                >
                  Classic (4)
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                activeOpacity={0.8}
                style={[
                  styles.miniPill,
                  pawnsPerPlayer === 2 && styles.miniPillActive,
                ]}
                onPress={() => setPawnsPerPlayer(2)}
              >
                <Text
                  style={[
                    styles.miniPillText,
                    pawnsPerPlayer === 2 && styles.miniPillTextActive,
                  ]}
                >
                  Quick (2)
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.countRow}>
            {([2, 3, 4] as const).map((cnt) => {
              const selected = playerCount === cnt;
              return (
                <TouchableOpacity
                  key={cnt}
                  activeOpacity={0.8}
                  style={[
                    styles.countBtn,
                    selected && styles.countBtnSelected,
                  ]}
                  onPress={() => applyPreset(playMode, cnt)}
                >
                  <Text
                    style={[
                      styles.countBtnText,
                      selected && styles.countBtnTextSelected,
                    ]}
                  >
                    {cnt}P
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Compact 2×2 Interactive Seat Chips (tap any chip to toggle Human/AI) */}
          <Text style={[styles.label, { marginTop: 12, marginBottom: 6 }]}>
            TAP SEAT TO TOGGLE HUMAN / AI
          </Text>
          <View style={styles.seatGrid}>
            {activeSeats.map((seat) => (
              <TouchableOpacity
                key={seat.id}
                activeOpacity={0.8}
                style={styles.seatChip}
                onPress={() => toggleSeatRole(seat.id)}
              >
                <View
                  style={[
                    styles.seatDot,
                    { backgroundColor: PLAYER_COLORS[seat.id] },
                  ]}
                />
                <Text style={styles.seatName} numberOfLines={1}>
                  {seat.name}
                </Text>
                <Text
                  style={[
                    styles.seatTag,
                    seat.isAI ? styles.seatTagAI : styles.seatTagHuman,
                  ]}
                >
                  {seat.isAI ? 'AI' : 'YOU'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* ── Always-Visible Primary CTA (Zero Scrolling!) ── */}
        <TouchableOpacity
          activeOpacity={0.85}
          style={styles.playButton}
          onPress={handlePlay}
        >
          <Text style={styles.playButtonText}>PLAY NOW</Text>
        </TouchableOpacity>
      </View>

      <SettingsModal />
      <TutorialModal />
      <RulesModal />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: THEME.bgDeep,
  },
  container: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  topBtn: {
    backgroundColor: THEME.bgSurface,
    borderWidth: 1,
    borderColor: THEME.borderGold,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
  },
  topBtnText: {
    color: THEME.goldBright,
    fontSize: 13,
    fontWeight: '700',
  },
  header: {
    alignItems: 'center',
    marginVertical: 4,
  },
  nepaliTitle: {
    color: THEME.goldBright,
    fontSize: 46,
    fontWeight: '800',
    letterSpacing: 3,
  },
  englishTitle: {
    color: THEME.ivory,
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 8,
    marginTop: -4,
  },
  subtitle: {
    color: THEME.ivoryMuted,
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 1.8,
    marginTop: 4,
  },
  card: {
    backgroundColor: THEME.bgSurface,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: THEME.borderGold,
  },
  segmentRow: {
    flexDirection: 'row',
    backgroundColor: 'rgba(0,0,0,0.32)',
    borderRadius: 12,
    padding: 4,
    marginBottom: 12,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 9,
    alignItems: 'center',
  },
  segmentBtnActive: {
    backgroundColor: 'rgba(230, 184, 76, 0.24)',
    borderWidth: 1,
    borderColor: THEME.gold,
  },
  segmentText: {
    color: THEME.ivoryMuted,
    fontSize: 13,
    fontWeight: '700',
  },
  segmentTextActive: {
    color: THEME.goldBright,
  },
  rowHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  label: {
    color: THEME.gold,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.6,
  },
  matchTypePills: {
    flexDirection: 'row',
    gap: 6,
  },
  miniPill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: THEME.borderSubtle,
  },
  miniPillActive: {
    backgroundColor: 'rgba(230, 184, 76, 0.2)',
    borderColor: THEME.gold,
  },
  miniPillText: {
    color: THEME.ivoryMuted,
    fontSize: 11,
    fontWeight: '600',
  },
  miniPillTextActive: {
    color: THEME.goldBright,
    fontWeight: '700',
  },
  countRow: {
    flexDirection: 'row',
    gap: 8,
  },
  countBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: THEME.borderSubtle,
    alignItems: 'center',
  },
  countBtnSelected: {
    backgroundColor: 'rgba(230, 184, 76, 0.2)',
    borderColor: THEME.gold,
  },
  countBtnText: {
    color: THEME.ivoryMuted,
    fontSize: 14,
    fontWeight: '700',
  },
  countBtnTextSelected: {
    color: THEME.goldBright,
  },
  seatGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  seatChip: {
    width: '48.5%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.26)',
    borderRadius: 10,
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: THEME.borderSubtle,
    gap: 7,
  },
  seatDot: {
    width: 11,
    height: 11,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: THEME.goldBright,
  },
  seatName: {
    flex: 1,
    color: THEME.ivory,
    fontSize: 13,
    fontWeight: '600',
  },
  seatTag: {
    fontSize: 10,
    fontWeight: '800',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    overflow: 'hidden',
  },
  seatTagHuman: {
    color: '#1E1108',
    backgroundColor: THEME.gold,
  },
  seatTagAI: {
    color: THEME.ivoryMuted,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  playButton: {
    backgroundColor: THEME.gold,
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: THEME.goldBright,
    shadowColor: THEME.gold,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  playButtonText: {
    color: '#1E1108',
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 3,
  },
});
