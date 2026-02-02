import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ImageBackground,
  Image,
  Modal,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';
import { getProgress, unlockDecoration, type DecorationId } from '../data/progress';

type Props = NativeStackScreenProps<RootStackParamList, 'IceAquarium'>;

const BG = require('../assets/background.png');
const AQUARIUM = require('../assets/aquarium.png');
const BTN_BLUE = require('../assets/btn_blue.png');

const PLUS = require('../assets/plus.png');
const PENGUIN = require('../assets/penguin.png');
const SNOWMAN = require('../assets/snowman.png');
const ROD = require('../assets/rod.png');

const FISH = [
  require('../assets/fish_1.png'),
  require('../assets/fish_2.png'),
  require('../assets/fish_3.png'),
  require('../assets/fish_4.png'),
  require('../assets/fish_5.png'),
  require('../assets/fish_6.png'),
];

function clamp(n: number, a: number, b: number) {
  return Math.max(a, Math.min(b, n));
}

export default function IceAquariumScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();

  const [fishCount, setFishCount] = useState(0);
  const [coins, setCoins] = useState(50);
  const [decor, setDecor] = useState<Record<DecorationId, boolean>>({
    penguin: false,
    snowman: false,
    rod: false,
  });

  const [buyOpen, setBuyOpen] = useState(false);
  const [buyId, setBuyId] = useState<DecorationId>('penguin');
  const [buyErr, setBuyErr] = useState<string>('');

  const load = useCallback(async () => {
    const p = await getProgress();
    setFishCount(p.fishCount);
    setCoins(p.coins);
    setDecor(p.decorations);
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const isSmallH = height <= 700;
  const isTinyH = height <= 640;

  const topPad = insets.top + (isTinyH ? 6 : 10);
  const bottomPad = insets.bottom + (isTinyH ? 10 : 16);

  const baseTankW = Math.min(430, Math.round(width * 0.94));
  const baseTankH = Math.round(baseTankW * 0.74);

  const tankW = clamp(baseTankW + 30, 260, Math.round(width * 0.98));
  const tankH = clamp(baseTankH + 30, 220, Math.round(height * (isTinyH ? 0.46 : 0.52)));

  const innerPad = Math.round(tankW * 0.075);
  const innerW = tankW - innerPad * 2;
  const innerH = tankH - innerPad * 2;

  const glassInset = clamp(Math.round(tankW * 0.03), 10, 16);
  const safeW = Math.max(10, innerW - glassInset * 2);
  const safeH = Math.max(10, innerH - glassInset * 2);

  const plusSize = clamp(Math.round(tankW * 0.07), isTinyH ? 22 : 24, 34);
  const decorSize = clamp(Math.round(tankW * 0.11), isTinyH ? 34 : 40, 60);

  const fishPositions = useMemo(() => {
    return [
      { x: 0.12, y: 0.22, s: 0.16 },
      { x: 0.30, y: 0.38, s: 0.14 },
      { x: 0.54, y: 0.26, s: 0.15 },
      { x: 0.78, y: 0.40, s: 0.14 },

      { x: 0.18, y: 0.56, s: 0.15 },
      { x: 0.40, y: 0.60, s: 0.13 },
      { x: 0.62, y: 0.54, s: 0.15 },
      { x: 0.82, y: 0.66, s: 0.12 },

      { x: 0.10, y: 0.72, s: 0.12 },
      { x: 0.32, y: 0.76, s: 0.12 },
      { x: 0.55, y: 0.74, s: 0.12 },
      { x: 0.76, y: 0.78, s: 0.12 },
    ];
  }, []);

  const fishToRender = useMemo(() => {
    return Array.from({ length: fishCount }).map((_, i) => {
      const img = FISH[i % FISH.length];
      const pos = fishPositions[i % fishPositions.length];
      return { key: `fish_${i}`, img, pos, flip: i % 2 === 1 };
    });
  }, [fishCount, fishPositions]);

  const plusLiftPx = 30;

  const plusSlots = useMemo(() => {
    const y = 0.92;
    return [
      { id: 'penguin' as const, x: 0.12, y },
      { id: 'snowman' as const, x: 0.50, y },
      { id: 'rod' as const, x: 0.88, y },
    ];
  }, []);

  const decorImage = (id: DecorationId) => {
    if (id === 'penguin') return PENGUIN;
    if (id === 'snowman') return SNOWMAN;
    return ROD;
  };

  const openBuy = (id: DecorationId) => {
    setBuyErr('');
    setBuyId(id);
    setBuyOpen(true);
  };

  const confirmBuy = async () => {
    setBuyErr('');
    const res = await unlockDecoration(buyId, 50);
    if (!res.ok) {
      setBuyErr('Not enough coins');
      return;
    }
    setCoins(res.progress.coins);
    setDecor(res.progress.decorations);
    setBuyOpen(false);
  };

  const modalW = clamp(Math.round(width * 0.72), 240, 300);
  const titleFont = isTinyH ? 18 : isSmallH ? 20 : 22;

  const ExitButton = ({ onPress }: { onPress: () => void }) => (
    <Pressable onPress={onPress} hitSlop={10} style={styles.exitWrap}>
      <Image source={BTN_BLUE} resizeMode="contain" style={styles.exitImg} />
      <Text style={styles.exitText}>Exit</Text>
    </Pressable>
  );

  return (
    <ImageBackground source={BG} style={styles.bg} resizeMode="cover">
      <SafeAreaView style={styles.safe}>
        <View style={[styles.topBar, { paddingTop: topPad }]}>
          <ExitButton onPress={() => navigation.goBack()} />

          <Text style={[styles.topTitle, { fontSize: titleFont }]}>Ice Aquarium</Text>

          <View style={styles.coinStub}>
            <Text style={styles.coinText}>{coins}</Text>
          </View>
        </View>

        <View style={styles.center}>
          <View style={{ width: tankW, height: tankH }}>
            <Image source={AQUARIUM} style={{ width: tankW, height: tankH }} resizeMode="contain" />

            <View
              style={[
                styles.innerLayer,
                {
                  left: innerPad,
                  top: innerPad,
                  width: innerW,
                  height: innerH,
                },
              ]}
            >
              <View
                style={{
                  position: 'absolute',
                  left: glassInset,
                  top: glassInset,
                  width: safeW,
                  height: safeH,
                }}
              >
                {fishToRender.map((f) => {
                  const size = Math.round(safeW * f.pos.s);
                  const left = Math.round(safeW * f.pos.x) - size / 2;
                  const top = Math.round(safeH * f.pos.y) - size / 2;

                  return (
                    <Image
                      key={f.key}
                      source={f.img}
                      resizeMode="contain"
                      style={{
                        position: 'absolute',
                        width: size,
                        height: size,
                        left,
                        top,
                        opacity: 0.98,
                        transform: [{ scaleX: f.flip ? -1 : 1 }],
                      }}
                    />
                  );
                })}

                {plusSlots.map((s) => {
                  const cx = Math.round(safeW * s.x);
                  const cyBase = Math.round(safeH * s.y);
                  const cy = cyBase - plusLiftPx;

                  if (decor[s.id]) {
                    return (
                      <Image
                        key={s.id}
                        source={decorImage(s.id)}
                        resizeMode="contain"
                        style={{
                          position: 'absolute',
                          width: decorSize,
                          height: decorSize,
                          left: cx - decorSize / 2,
                          top: cy - decorSize / 2,
                        }}
                      />
                    );
                  }

                  return (
                    <Pressable
                      key={s.id}
                      onPress={() => openBuy(s.id)}
                      style={{
                        position: 'absolute',
                        width: plusSize,
                        height: plusSize,
                        left: cx - plusSize / 2,
                        top: cy - plusSize / 2,
                      }}
                      hitSlop={10}
                    >
                      <Image source={PLUS} resizeMode="contain" style={{ width: plusSize, height: plusSize }} />
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </View>

          <Text style={[styles.sub, { marginTop: isTinyH ? 8 : 10 }]}>
            {fishCount === 0 ? 'The aquarium is empty.' : `Fish collected: ${fishCount}`}
          </Text>
        </View>

        <Modal visible={buyOpen} transparent animationType="fade" onRequestClose={() => setBuyOpen(false)}>
          <View style={styles.modalOverlay}>
            <View style={[styles.modalCard, { width: modalW }]}>
              <Text style={styles.modalTitle}>Add decoration?</Text>

              <View style={styles.modalRow}>
                <Text style={styles.modalCoins}>50</Text>
                <Text style={styles.modalCoinIcon}>🪙</Text>
              </View>

              {buyErr ? <Text style={styles.modalErr}>{buyErr}</Text> : null}

              <View style={styles.modalBtns}>
                <Pressable style={[styles.modalBtn, styles.modalBtnNo]} onPress={() => setBuyOpen(false)}>
                  <Text style={styles.modalBtnText}>No</Text>
                </Pressable>

                <Pressable style={[styles.modalBtn, styles.modalBtnYes]} onPress={confirmBuy}>
                  <Text style={[styles.modalBtnText, { color: '#062033' }]}>Yes</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>

        <View style={{ paddingBottom: bottomPad }} />
      </SafeAreaView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },
  safe: { flex: 1 },

  topBar: {
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  exitWrap: { width: 58, height: 28, alignItems: 'center', justifyContent: 'center' },
  exitImg: { position: 'absolute', width: 58, height: 28 },
  exitText: {
    color: '#fff',
    fontWeight: '900',
    fontSize: 12,
    textShadowColor: 'rgba(0,0,0,0.35)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },

  topTitle: { color: '#fff', fontWeight: '900', letterSpacing: 0.2 },

  coinStub: {
    minWidth: 44,
    paddingHorizontal: 10,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  coinText: { color: '#f3efefff', fontWeight: '900', fontSize: 12 },

  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18 },
  innerLayer: { position: 'absolute' },

  sub: { color: 'rgba(255,255,255,0.80)', fontWeight: '800', fontSize: 12 },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  modalCard: {
    borderRadius: 10,
    backgroundColor: 'rgba(180,220,255,0.92)',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.18)',
    padding: 14,
  },
  modalTitle: { textAlign: 'center', fontWeight: '900', color: '#0b1b2a', fontSize: 13 },
  modalRow: { marginTop: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  modalCoins: { fontWeight: '900', color: '#0b1b2a' },
  modalCoinIcon: { fontSize: 13 },
  modalErr: { marginTop: 8, textAlign: 'center', color: '#7a1b1b', fontWeight: '900', fontSize: 12 },

  modalBtns: { marginTop: 12, flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  modalBtn: { flex: 1, height: 28, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  modalBtnNo: { backgroundColor: 'rgba(255,255,255,0.60)', borderWidth: 1, borderColor: 'rgba(0,0,0,0.12)' },
  modalBtnYes: { backgroundColor: 'rgba(120,255,120,0.85)', borderWidth: 1, borderColor: 'rgba(0,0,0,0.12)' },
  modalBtnText: { fontWeight: '900', color: '#0b1b2a', fontSize: 12 },
});
