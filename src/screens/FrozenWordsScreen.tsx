import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ImageBackground,
  Image,
  Share,
  useWindowDimensions,
  Platform,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { addFish } from '../data/progress';

type Props = NativeStackScreenProps<RootStackParamList, 'FrozenWords'>;

const BG_HOME = require('../assets/background.png');
const BG_PLAY = require('../assets/background2.png');
const BTN_BLUE = require('../assets/btn_blue.png');
const CIRCLE_FRAME = require('../assets/circle_frame.png');

type Phase = 'home' | 'play' | 'done';

type Level = {
  id: number;
  title: string;
  word: string;
  hints: [string, string, string];
};

function clamp(n: number, a: number, b: number) {
  return Math.max(a, Math.min(b, n));
}

const STORAGE_KEY = 'frozen_words_state_v2';

type PersistedState = {
  phase: Phase;
  currentLevelId: number;
  unlockedMax: number;
  answer: string;
  passedThisLevel: boolean;
};

export default function FrozenWordsScreen({ navigation }: Props) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const levels: Level[] = useMemo(
    () => [
      { id: 1, title: 'Level 1', word: 'FROZEN', hints: ['Water becomes this in winter', 'Ice fishing needs it', 'Cold and solid'] },
      { id: 2, title: 'Level 2', word: 'WINTER', hints: ['Coldest season of the year', 'Snow, ice, silence', 'Ice fishing happens now'] },
      { id: 3, title: 'Level 3', word: 'SILENT', hints: ['No sound around', 'Quiet mood on a lake', 'Ice world feels this way'] },
      { id: 4, title: 'Level 4', word: 'ICEHOL', hints: ['You drill it in the ice', 'Fishing starts here', 'Dark water below'] },
      { id: 5, title: 'Level 5', word: 'COLDER', hints: ['More cold than before', 'Wind makes it feel this way', 'Winter nights are this'] },
      { id: 6, title: 'Level 6', word: 'ICELAK', hints: ['A lake covered with ice', 'Quiet and wide', 'Place for winter fishing'] },
      { id: 7, title: 'Level 7', word: 'FISHER', hints: ['A person who catches fish', 'Sits above the ice hole', 'Uses a rod and patience'] },
      { id: 8, title: 'Level 8', word: 'AUGERS', hints: ['Tool to drill the ice', 'Makes a clean hole', 'Used before fishing starts'] },
      { id: 9, title: 'Level 9', word: 'ICECAP', hints: ['A cover of ice', 'White top of cold places', 'Seen on a frozen world'] },
      { id: 10, title: 'Level 10', word: 'GLASSY', hints: ['Ice surface looks like this', 'Smooth and shiny', 'Easy to slip on it'] },
      { id: 11, title: 'Level 11', word: 'FROSTY', hints: ['Covered with frost', 'Cold and crisp', 'Like a winter morning'] },
      { id: 12, title: 'Level 12', word: 'CHILLY', hints: ['A bit cold', 'You want a jacket', 'Not warm at all'] },
      { id: 13, title: 'Level 13', word: 'THAWED', hints: ['Ice becomes this', 'Melting started', 'Not frozen anymore'] },
      { id: 14, title: 'Level 14', word: 'TUNDRA', hints: ['Cold northern land', 'Few trees grow here', 'Often near the Arctic'] },
      { id: 15, title: 'Level 15', word: 'ARCTIC', hints: ['Far north region', 'Very cold ocean area', 'Polar world'] },
      { id: 16, title: 'Level 16', word: 'AURORA', hints: ['Northern lights', 'Green sky waves at night', 'Seen in cold regions'] },
      { id: 17, title: 'Level 17', word: 'IGLOOS', hints: ['Snow houses', 'Built from ice blocks', 'Traditional winter shelter'] },
      { id: 18, title: 'Level 18', word: 'SLEIGH', hints: ['Rides on snow', 'Pulled by animals', 'Classic winter transport'] },
      { id: 19, title: 'Level 19', word: 'SKATES', hints: ['You wear them on ice', 'Glide on a frozen lake', 'Used for ice sport'] },
      { id: 20, title: 'Level 20', word: 'SHIVER', hints: ['Body does this when cold', 'A cold shake', 'You feel it in winter'] },
      { id: 21, title: 'Level 21', word: 'FLAKES', hints: ['Snow comes in these', 'Small white pieces', 'Fall from the sky'] },
      { id: 22, title: 'Level 22', word: 'CRUNCH', hints: ['Sound of snow under boots', 'Hard bite sound', 'Ice makes this noise'] },
      { id: 23, title: 'Level 23', word: 'HOOKED', hints: ['Caught on a hook', 'Fish can be this', 'Attached and caught'] },
      { id: 24, title: 'Level 24', word: 'BAITED', hints: ['Hook has food on it', 'Prepared for fishing', 'Ready to attract fish'] },
      { id: 25, title: 'Level 25', word: 'SALMON', hints: ['Famous cold-water fish', 'Swims upstream', 'Often pink/orange meat'] },
      { id: 26, title: 'Level 26', word: 'TROUTS', hints: ['River fish plural', 'Lives in cold streams', 'Often spotted'] },
      { id: 27, title: 'Level 27', word: 'FISHES', hints: ['Many fish', 'Plural of fish', 'Aquarium has these'] },
      { id: 28, title: 'Level 28', word: 'WARMER', hints: ['Less cold than before', 'Opposite direction of colder', 'Feels nicer in winter'] },
      { id: 29, title: 'Level 29', word: 'CAMPER', hints: ['Person who stays outdoors', 'Uses a tent', 'Loves nature trips'] },
      { id: 30, title: 'Level 30', word: 'ICICLE', hints: ['Hanging ice spike', 'Forms under roofs', 'Drips and freezes'] },
    ],
    []
  );

  const WORD_LEN = 6;

  const [phase, setPhase] = useState<Phase>('home');
  const [currentLevelId, setCurrentLevelId] = useState(1);
  const [unlockedMax, setUnlockedMax] = useState(1);
  const [answer, setAnswer] = useState('');
  const [passedThisLevel, setPassedThisLevel] = useState(false);

  const selectedLevel = useMemo(
    () => levels.find((l) => l.id === currentLevelId) ?? levels[0],
    [levels, currentLevelId]
  );

  const isSmallH = height <= 700;
  const isTinyH = height <= 640;

  const topPad = insets.top + (isTinyH ? 6 : 10);
  const bottomPad = insets.bottom + (isTinyH ? 8 : 14);

  const titleFont = clamp(Math.round(height * 0.028), 18, 24);
  const circleSize = clamp(Math.round(width * 0.7), 230, 320);
  const circleTitle = clamp(Math.round(circleSize * 0.16), 20, 30);
  const circleSub = clamp(Math.round(circleSize * 0.075), 12, 16);
  const letterBox = clamp(Math.round(width * 0.105), isTinyH ? 34 : 38, 46);
  const letterFont = clamp(Math.round(letterBox * 0.48), 16, 22);

  const hintsTop = isTinyH ? 20 : isSmallH ? 28 : 38;
  const hintPadV = isTinyH ? 9 : 12;
  const hintFont = isTinyH ? 12 : 13;

  const sidePad = 18;
  const availW = Math.round(width - sidePad * 2);

  const keyGap = isTinyH ? 4 : 5;
  const keyH = isTinyH ? 30 : isSmallH ? 32 : 34;
  const keyFont = isTinyH ? 11 : 12;

  const row1Count = 10;
  const keyW1 = clamp(Math.floor((availW - keyGap * (row1Count - 1)) / row1Count), 24, 38);

  const row2Count = 9;
  const row2Inset = isTinyH ? 10 : 14;
  const row2Avail = Math.max(200, availW - row2Inset * 2);
  const keyW2 = clamp(Math.floor((row2Avail - keyGap * (row2Count - 1)) / row2Count), 24, 40);

  const row3Letters = 7;
  const wideW = clamp(Math.round(keyW1 * 1.55), 44, 62);
  const row3TotalGaps = keyGap * (row3Letters + 2 - 1);
  const row3Fixed = wideW * 2 + row3TotalGaps;
  const keyW3 = clamp(Math.floor((availW - row3Fixed) / row3Letters), 22, 36);

  const KEY_ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];

  const hydratedRef = useRef(false);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const loadState = async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (!raw) return;

      const parsed: PersistedState = JSON.parse(raw);

      const safeLevel = clamp(parsed.currentLevelId ?? 1, 1, levels.length);
      const safeUnlocked = clamp(parsed.unlockedMax ?? 1, 1, levels.length);
      const safePhase: Phase =
        parsed.phase === 'play' || parsed.phase === 'done' || parsed.phase === 'home' ? parsed.phase : 'home';

      setCurrentLevelId(safeLevel);
      setUnlockedMax(Math.max(safeUnlocked, 1));
      setAnswer(typeof parsed.answer === 'string' ? parsed.answer.slice(0, WORD_LEN) : '');
      setPassedThisLevel(!!parsed.passedThisLevel);
      setPhase(safePhase);
    } catch {}
  };

  const scheduleSave = () => {
    if (!hydratedRef.current) return;

    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(async () => {
      const payload: PersistedState = {
        phase,
        currentLevelId,
        unlockedMax,
        answer,
        passedThisLevel,
      };
      try {
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      } catch {}
    }, 120);
  };

  useEffect(() => {
    (async () => {
      await loadState();
      hydratedRef.current = true;
      scheduleSave();
    })();

    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, []);

  useEffect(() => {
    scheduleSave();
  }, [phase, currentLevelId, unlockedMax, answer, passedThisLevel]);

  const startPlay = () => {
    const startLevel = clamp(currentLevelId, 1, Math.max(1, unlockedMax));
    setCurrentLevelId(startLevel);
    setAnswer('');
    setPassedThisLevel(false);
    setPhase('play');
  };

  const onPressLetter = async (ch: string) => {
    if (phase !== 'play') return;
    if (answer.length >= WORD_LEN) return;

    const next = (answer + ch).toUpperCase();
    setAnswer(next);

    const target = selectedLevel.word.toUpperCase();
    if (next.length === WORD_LEN && next === target) {
      if (!passedThisLevel) {
        setPassedThisLevel(true);
        try {
          await addFish(1);
        } catch {}
      }
      setPhase('done');
    }
  };

  const onBackspace = () => {
    if (!answer.length) return;
    setAnswer((s) => s.slice(0, -1));
  };

  const onClear = () => setAnswer('');

  const onContinue = () => {
    const nextLevel = Math.min(currentLevelId + 1, levels.length);
    const nextUnlocked = Math.max(unlockedMax, nextLevel);

    setUnlockedMax(nextUnlocked);
    setCurrentLevelId(nextLevel);
    setAnswer('');
    setPassedThisLevel(false);

    if (currentLevelId >= levels.length) {
      setPhase('home');
      return;
    }
    setPhase('play');
  };

  const onShare = async () => {
    try {
      await Share.share({ message: `I found the word: ${selectedLevel.word} (${selectedLevel.title})` });
    } catch {}
  };

  const goToAquarium = () => navigation.navigate('IceAquarium');

  const ExitButton = ({ onPress }: { onPress: () => void }) => (
    <Pressable onPress={onPress} hitSlop={10} style={styles.exitWrap}>
      <Image source={BTN_BLUE} resizeMode="contain" style={styles.exitImg} />
      <Text style={styles.exitText}>Exit</Text>
    </Pressable>
  );

  const LevelIndicator = () => (
    <View style={styles.levelIndicatorWrap}>
      <Text style={styles.levelIndicatorText}>
        Level {currentLevelId}/{levels.length}
      </Text>

      <View style={styles.dotsRow}>
        {levels.map((l) => {
          const isActive = l.id === currentLevelId;
          const isDone = l.id < currentLevelId;
          const isLocked = l.id > unlockedMax;

          return (
            <View
              key={l.id}
              style={[
                styles.dot,
                isLocked && styles.dotLocked,
                isDone && styles.dotDone,
                isActive && styles.dotActive,
              ]}
            />
          );
        })}
      </View>
    </View>
  );

  const renderHome = () => (
    <ImageBackground source={BG_HOME} style={styles.bg} resizeMode="cover">
      <SafeAreaView style={styles.safe}>
        <View style={[styles.topBar, { paddingTop: topPad }]}>
          <ExitButton onPress={() => navigation.goBack()} />


         
        </View>

        <View style={styles.centerArea}>
          <View style={{ alignItems: 'center', justifyContent: 'center' }}>
            <View style={{ width: circleSize, height: circleSize }}>
              <Image source={CIRCLE_FRAME} style={{ width: '100%', height: '100%' }} resizeMode="contain" />
              <View style={styles.circleTextOverlay}>
                <Text style={[styles.circleTitle, { fontSize: circleTitle }]}>Frozen Words</Text>
                <Text style={[styles.circleSub, { fontSize: circleSub }]}>Find hidden words in the ice</Text>
              </View>
            </View>
          </View>

          <Text style={styles.resumeHint}>
            {unlockedMax > 1 ? `Progress saved • Next: Level ${Math.min(currentLevelId, unlockedMax)}` : ' '}
          </Text>
        </View>

        <View style={[styles.bottomArea, { paddingBottom: bottomPad }]}>
          <Pressable onPress={startPlay} style={styles.startBtn}>
            <Text style={styles.startBtnText}>Start</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </ImageBackground>
  );

  const renderPlay = () => {
    const filled = answer.padEnd(WORD_LEN, '?');

    return (
      <ImageBackground source={BG_PLAY} style={styles.bg} resizeMode="cover">
        <SafeAreaView style={styles.safe}>
          <View style={[styles.topBar, { paddingTop: topPad }]}>
            <ExitButton onPress={() => setPhase('home')} />

            <Text style={[styles.topTitle, { fontSize: titleFont }]} numberOfLines={1}>
              Frozen Words
            </Text>

            <View style={{ width: 56 }} />
          </View>

          <LevelIndicator />

          <View style={[styles.wordRow, { marginTop: isTinyH ? 14 : 18 }]}>
            {filled.split('').map((ch, i) => (
              <View
                key={i}
                style={[
                  styles.letterBox,
                  {
                    width: letterBox,
                    height: letterBox,
                    borderRadius: clamp(Math.round(letterBox * 0.18), 7, 10),
                  },
                ]}
              >
                <Text style={[styles.letterText, { fontSize: letterFont }]}>{ch === '?' ? '' : ch}</Text>
              </View>
            ))}
          </View>

          <View style={[styles.hints, { marginTop: hintsTop }]}>
            {selectedLevel.hints.map((h, idx) => (
              <View key={idx} style={[styles.hintBtn, { paddingVertical: hintPadV }]}>
                <Text style={[styles.hintText, { fontSize: hintFont }]}>{`${idx + 1}. ${h}`}</Text>
              </View>
            ))}
          </View>

          <View style={[styles.keyboardWrap, { paddingBottom: bottomPad }]}>
            <View style={[styles.keyRow, { gap: keyGap }]}>
              {KEY_ROWS[0].split('').map((k) => (
                <Pressable
                  key={k}
                  onPress={() => onPressLetter(k)}
                  style={[styles.key, { width: keyW1, height: keyH, borderRadius: isTinyH ? 7 : 8 }]}
                  hitSlop={6}
                >
                  <Text style={[styles.keyText, { fontSize: keyFont }]}>{k}</Text>
                </Pressable>
              ))}
            </View>

            <View style={[styles.keyRow, { gap: keyGap, marginTop: 6, paddingHorizontal: row2Inset }]}>
              {KEY_ROWS[1].split('').map((k) => (
                <Pressable
                  key={k}
                  onPress={() => onPressLetter(k)}
                  style={[styles.key, { width: keyW2, height: keyH, borderRadius: isTinyH ? 7 : 8 }]}
                  hitSlop={6}
                >
                  <Text style={[styles.keyText, { fontSize: keyFont }]}>{k}</Text>
                </Pressable>
              ))}
            </View>

            <View style={[styles.keyRow, { gap: keyGap, marginTop: 6 }]}>
              <Pressable
                onPress={onBackspace}
                style={[styles.keyWide, { width: wideW, height: keyH, borderRadius: isTinyH ? 7 : 8 }]}
                hitSlop={6}
              >
                <Text style={[styles.keyText, { fontSize: keyFont }]}>⌫</Text>
              </Pressable>

              {KEY_ROWS[2].split('').map((k) => (
                <Pressable
                  key={k}
                  onPress={() => onPressLetter(k)}
                  style={[styles.key, { width: keyW3, height: keyH, borderRadius: isTinyH ? 7 : 8 }]}
                  hitSlop={6}
                >
                  <Text style={[styles.keyText, { fontSize: keyFont }]}>{k}</Text>
                </Pressable>
              ))}

              <Pressable
                onPress={onClear}
                style={[styles.keyWide, { width: wideW, height: keyH, borderRadius: isTinyH ? 7 : 8 }]}
                hitSlop={6}
              >
                <Text style={[styles.keyText, { fontSize: keyFont }]}>CLR</Text>
              </Pressable>
            </View>
          </View>
        </SafeAreaView>
      </ImageBackground>
    );
  };

  const renderDone = () => (
    <ImageBackground source={BG_PLAY} style={styles.bg} resizeMode="cover">
      <SafeAreaView style={styles.safe}>
        <View style={[styles.topBar, { paddingTop: topPad }]}>
          <ExitButton onPress={() => setPhase('home')} />
          <Text style={[styles.topTitle, { fontSize: titleFont }]} numberOfLines={1}>
            {selectedLevel.title}
          </Text>
          <View style={{ width: 56 }} />
        </View>

        <LevelIndicator />

        <View style={[styles.doneCenter, { paddingBottom: bottomPad }]}>
          <Text style={[styles.doneTitle, { fontSize: isTinyH ? 17 : 18 }]}>The word is found</Text>
          <Text style={[styles.doneWord, { fontSize: isTinyH ? 22 : 24 }]}>{selectedLevel.word}</Text>

          <Text style={styles.fishLine}>+1 Fish added to Ice Aquarium</Text>

          <Pressable style={styles.doneBtn} onPress={onContinue}>
            <Text style={styles.doneBtnText}>Continue</Text>
          </Pressable>

          <Pressable style={styles.doneBtn} onPress={onShare}>
            <Text style={styles.doneBtnText}>Share</Text>
          </Pressable>

          <Pressable style={styles.doneBtn} onPress={goToAquarium}>
            <Text style={styles.doneBtnText}>Go to Aquarium</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </ImageBackground>
  );

  if (phase === 'home') return renderHome();
  if (phase === 'play') return renderPlay();
  return renderDone();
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

  topTitle: { color: '#fff', fontWeight: '900', letterSpacing: 0.2, textAlign: 'center' },

  coinStub: {
    minWidth: 44,
    paddingHorizontal: 10,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  coinText: { color: '#fff', fontWeight: '900', fontSize: 12 },

  centerArea: { flex: 1, justifyContent: 'center', paddingHorizontal: 18 },

  circleTextOverlay: {
    position: 'absolute',
    left: 18,
    right: 18,
    top: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  circleTitle: {
    color: '#fff',
    fontWeight: '900',
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.28)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 10,
  },
  circleSub: {
    marginTop: 8,
    color: 'rgba(255,255,255,0.92)',
    fontWeight: '800',
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.18)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 8,
  },

  resumeHint: {
    marginTop: 14,
    textAlign: 'center',
    color: 'rgba(255,255,255,0.85)',
    fontWeight: '800',
    fontSize: 12,
    textShadowColor: 'rgba(0,0,0,0.18)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 6,
  },

  bottomArea: { paddingHorizontal: 18, paddingTop: 10 },
  startBtn: {
    alignSelf: 'center',
    width: 240,
    height: 44,
    borderRadius: 10,
    backgroundColor: 'rgba(0,160,255,0.28)',
    borderWidth: 1,
    borderColor: 'rgba(0,180,255,0.85)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  startBtnText: { color: '#062033', fontWeight: '900', fontSize: 13 },

  levelIndicatorWrap: {
    alignSelf: 'center',
    marginTop: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: 'rgba(0,0,0,0.22)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
  },
  levelIndicatorText: { color: '#fff', fontWeight: '900', fontSize: 12, marginBottom: 6 },
  dotsRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.35)' },
  dotLocked: { backgroundColor: 'rgba(255,255,255,0.18)' },
  dotDone: { backgroundColor: 'rgba(120,255,120,0.70)' },
  dotActive: { width: 9, height: 9, borderRadius: 5, backgroundColor: 'rgba(0,180,255,0.95)' },

  wordRow: { alignSelf: 'center', flexDirection: 'row', gap: 6 },
  letterBox: {
    backgroundColor: 'rgba(0,170,255,0.30)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  letterText: { color: '#062033', fontWeight: '900', letterSpacing: Platform.OS === 'ios' ? 1 : 0.8 },

  hints: { paddingHorizontal: 18, gap: 10 },
  hintBtn: {
    borderRadius: 10,
    paddingHorizontal: 12,
    backgroundColor: 'rgba(0,160,255,0.30)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  hintText: { color: '#062033', fontWeight: '900' },

  keyboardWrap: { marginTop: 'auto', paddingHorizontal: 18, paddingTop: 12 },
  keyRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  key: { backgroundColor: 'rgba(255,255,255,0.85)', alignItems: 'center', justifyContent: 'center' },
  keyWide: { backgroundColor: 'rgba(255,255,255,0.85)', alignItems: 'center', justifyContent: 'center' },
  keyText: { color: '#111', fontWeight: '900' },

  doneCenter: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18, gap: 10 },
  doneTitle: { color: '#fff', fontWeight: '900' },
  doneWord: { color: '#fff', fontWeight: '900', letterSpacing: 2 },
  fishLine: { marginTop: 2, marginBottom: 8, color: 'rgba(255,255,255,0.85)', fontWeight: '800', fontSize: 12 },
  doneBtn: {
    width: 220,
    height: 42,
    borderRadius: 12,
    backgroundColor: 'rgba(0,160,255,0.28)',
    borderWidth: 1,
    borderColor: 'rgba(0,180,255,0.85)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneBtnText: { color: '#fff', fontWeight: '900', fontSize: 13 },
});
