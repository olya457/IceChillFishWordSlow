import React, { useCallback, useMemo, useRef, useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ImageBackground,
  Image,
  Share,
  useWindowDimensions,
  Animated,
  Easing,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';
import { getProgress } from '../data/progress';

type Props = NativeStackScreenProps<RootStackParamList, 'FisherStories'>;
const BG = require('../assets/background.png');
const BTN_BLUE = require('../assets/btn_blue.png');
const CIRCLE = require('../assets/circle_frame.png');
const GUY = require('../assets/guy.png');
const CHEST = require('../assets/chest.png');

function clamp(n: number, a: number, b: number) {
  return Math.max(a, Math.min(b, n));
}

type Story = { title: string; body: string };

type FlakeCfg = { x: number; size: number; opacity: number; duration: number; delay: number; drift: number };

function SnowOverlay({ enabled }: { enabled: boolean }) {
  const { width, height } = useWindowDimensions();

  const cfgs = useMemo<FlakeCfg[]>(() => {
    const count = 68; 
    const arr: FlakeCfg[] = [];
    for (let i = 0; i < count; i++) {
      arr.push({
        x: Math.random() * width,
        size: 2.2 + Math.random() * 4.2,
        opacity: 0.25 + Math.random() * 0.65,
        duration: 4200 + Math.floor(Math.random() * 3600),
        delay: Math.floor(Math.random() * 900),
        drift: (Math.random() - 0.5) * 90,
      });
    }
    return arr;
  }, [width]);

  const ys = useRef<Animated.Value[]>([]);
  const xs = useRef<Animated.Value[]>([]);

  if (ys.current.length !== cfgs.length) {
    ys.current = cfgs.map(() => new Animated.Value(-40));
    xs.current = cfgs.map((c) => new Animated.Value(c.x));
  }

  useEffect(() => {
    if (!enabled) return;

    const anims: Animated.CompositeAnimation[] = [];

    cfgs.forEach((c, i) => {
      ys.current[i].setValue(-40);

      const fall = Animated.loop(
        Animated.sequence([
          Animated.delay(c.delay),
          Animated.timing(ys.current[i], {
            toValue: height + 80,
            duration: c.duration,
            easing: Easing.linear,
            useNativeDriver: true,
          }),
          Animated.timing(ys.current[i], {
            toValue: -40,
            duration: 0,
            easing: Easing.linear,
            useNativeDriver: true,
          }),
        ])
      );

      const drift = Animated.loop(
        Animated.sequence([
          Animated.timing(xs.current[i], {
            toValue: c.x + c.drift,
            duration: 2200 + i * 25,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(xs.current[i], {
            toValue: c.x - c.drift,
            duration: 2200 + i * 25,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ])
      );

      anims.push(fall, drift);
      fall.start();
      drift.start();
    });

    return () => anims.forEach((a) => a.stop());
  }, [enabled, cfgs, height]);

  if (!enabled) return null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {cfgs.map((c, i) => (
        <Animated.View
          key={i}
          style={{
            position: 'absolute',
            width: c.size,
            height: c.size,
            borderRadius: c.size / 2,
            backgroundColor: `rgba(255,255,255,${c.opacity})`,
            transform: [{ translateX: xs.current[i] }, { translateY: ys.current[i] }],
          }}
        />
      ))}
    </View>
  );
}

export default function FisherStoriesScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const isTinyH = height <= 640; 
  const isSmallH = height <= 700;

  const topPad = insets.top + (isTinyH ? 4 : 10);
  const bottomPad = insets.bottom + (isTinyH ? 8 : 14);
  const [coins, setCoins] = useState<number>(0);

  const reloadCoins = useCallback(async () => {
    try {
      const p = await getProgress();
      setCoins(p.coins ?? 0);
    } catch {}
  }, []);

  useFocusEffect(
    useCallback(() => {
      reloadCoins();
    }, [reloadCoins])
  );

  const stories: Story[] = useMemo(
    () => [
      {
        title: 'The First Hole',
        body:
          "I always drill the\nfirst hole in silence.\nNot because it’s required.\nSimply because ice listens better\nwhen you don’t speak to it.",
      },
      {
        title: 'About Silence',
        body:
          'Silence on the lake is not empty.\nIt is full of small sounds you can hear\nonly when you are not in a hurry.',
      },
      {
        title: 'Light',
        body:
          'Once, I stayed on the ice longer than I planned.\nNot because of the fish.\nBecause of the light that was slowly changing,\nas if it didn’t want to leave.',
      },
      {
        title: 'Waiting',
        body:
          'The hardest part of ice fishing is not the cold.\nIt’s waiting,\nand not deciding for the ice when something should happen.',
      },
      {
        title: 'Tracks',
        body:
          'On the snow, you can always see who was here before you.\nUnder the ice — never.\nMaybe that’s why you want to come back.',
      },
      {
        title: 'No Catch',
        body:
          'There are days without a catch.\nI don’t count them.\nThey exist to remind you:\nyou are not here for the result.',
      },
      {
        title: 'Returning',
        body:
          'I always leave the lake slowly.\nAs if I’m leaving something important behind.\nOr finding it.',
      },
    ],
    []
  );

  const [index, setIndex] = useState(0);
  const story = stories[index];

  const goPrev = () => setIndex((i) => (i - 1 + stories.length) % stories.length);
  const goNext = () => setIndex((i) => (i + 1) % stories.length);

  const onShare = async () => {
    try {
      const msg = `Fisher Stories — ${story.title}\n\n${story.body.replace(/\n/g, ' ')}`;
      await Share.share({ message: msg });
    } catch {}
  };
  const titleFont = isTinyH ? 18 : isSmallH ? 20 : 22;

  const circleSize = clamp(Math.round(width * (isTinyH ? 0.84 : 0.88)), isTinyH ? 285 : 310, 390);
  const circleTopShift = isTinyH ? 2 : 6;

  const innerW = Math.round(circleSize * 0.82);

  const textTitleSize = isTinyH ? 13 : 14;
  const textBodySize = isTinyH ? 11 : 12;
  const lineH = isTinyH ? 16 : 18;

  const btnSmallW = clamp(Math.round(circleSize * 0.28), 92, 118);
  const btnSmallH = isTinyH ? 30 : 32;

  const guyW = clamp(Math.round(width * (isTinyH ? 0.28 : 0.30)), 105, 160);
  const guyH = Math.round(guyW * 2.05);
  const guyBottom = isTinyH ? 6 : 10;

  const innerTop = isTinyH ? '33%' : '34%';
  const innerTranslateY = isTinyH ? -18 : -22;

  const ExitButton = ({ onPress }: { onPress: () => void }) => (
    <Pressable onPress={onPress} hitSlop={10} style={styles.exitWrap}>
      <Image source={BTN_BLUE} resizeMode="contain" style={styles.exitImg} />
      <Text style={styles.exitText}>Exit</Text>
    </Pressable>
  );

  return (
    <ImageBackground source={BG} style={styles.bg} resizeMode="cover">
      <SnowOverlay enabled />

      <SafeAreaView style={styles.safe}>
        <View style={[styles.topBar, { paddingTop: topPad }]}>
          <ExitButton onPress={() => navigation.goBack()} />

          <Text style={[styles.topTitle, { fontSize: titleFont }]} numberOfLines={1}>
            Fisher Stories
          </Text>

      
        </View>

        <View style={[styles.center, { paddingBottom: bottomPad }]}>

          <View style={{ width: circleSize, height: circleSize, marginTop: circleTopShift }}>
            <Image source={CIRCLE} resizeMode="contain" style={{ width: circleSize, height: circleSize }} />
            <Pressable
              onLongPress={onShare}
              delayLongPress={180}
              style={[
                styles.circleInner,
                {
                  width: innerW,
                  top: innerTop,
                  transform: [{ translateY: innerTranslateY }],
                },
              ]}
            >
              <Text style={[styles.storyTitle, { fontSize: textTitleSize }]}>{story.title}</Text>

              <Text style={[styles.storyBody, { fontSize: textBodySize, lineHeight: lineH }]}>{story.body}</Text>

              <View style={[styles.circleBtns, { marginTop: isTinyH ? 10 : 12 }]}>
                <Pressable
                  onPress={goPrev}
                  style={[styles.smallBtn, { width: btnSmallW, height: btnSmallH }]}
                  hitSlop={8}
                >
                  <Text style={styles.smallBtnText}>←</Text>
                </Pressable>

                <Pressable
                  onPress={goNext}
                  style={[styles.smallBtn, { width: btnSmallW, height: btnSmallH }]}
                  hitSlop={8}
                >
                  <Text style={styles.smallBtnText}>Next</Text>
                </Pressable>
              </View>
              <Pressable onPress={onShare} hitSlop={10} style={styles.shareMini}>
                <Text style={styles.shareMiniText}>Share</Text>
              </Pressable>
            </Pressable>
          </View>
          <Image
            source={GUY}
            resizeMode="contain"
            style={[
              styles.guy,
              {
                width: guyW,
                height: guyH,
                bottom: guyBottom,
                right: isTinyH ? 12 : 18,
              },
            ]}
          />

          <Text style={[styles.pageHint, { bottom: (isTinyH ? 4 : 6) + bottomPad }]}>
            {index + 1} / {stories.length}
          </Text>
        </View>
      </SafeAreaView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },
  safe: { flex: 1 },

  topBar: {
    paddingHorizontal: 14,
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

  topTitle: {
    color: '#fff',
    fontWeight: '900',
    letterSpacing: 0.2,
    textShadowColor: 'rgba(0,0,0,0.28)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
    maxWidth: 240,
  },

  coinPill: {
    minWidth: 58,
    height: 26,
    borderRadius: 7,
    paddingHorizontal: 8,
    backgroundColor: 'rgba(230,245,255,0.75)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.55)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  coinText: { color: '#062033', fontWeight: '900', fontSize: 13 },
  coinIcon: { width: 18, height: 18 },

  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },

  circleInner: {
    position: 'absolute',
    alignSelf: 'center',
    alignItems: 'center',
  },

  storyTitle: {
    color: 'rgba(255,255,255,0.92)',
    fontWeight: '900',
    textAlign: 'center',
    marginBottom: 8,
    textShadowColor: 'rgba(0,0,0,0.28)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
  },

  storyBody: {
    color: 'rgba(255,255,255,0.88)',
    fontWeight: '700',
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.22)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 7,
  },

  circleBtns: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 14,
  },

  smallBtn: {
    borderRadius: 6,
    backgroundColor: 'rgba(210,235,255,0.78)',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.10)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  smallBtnText: { color: '#0b1b2a', fontWeight: '900', fontSize: 12 },

  shareMini: {
    marginTop: 10,
    paddingHorizontal: 10,
    height: 24,
    borderRadius: 999,
    backgroundColor: 'rgba(0,0,0,0.18)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shareMiniText: { color: 'rgba(255,255,255,0.92)', fontWeight: '900', fontSize: 11 },

  guy: { position: 'absolute' },

  pageHint: {
    position: 'absolute',
    color: 'rgba(255,255,255,0.65)',
    fontWeight: '900',
    fontSize: 11,
  },
});
