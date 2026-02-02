import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ImageBackground,
  Image,
  useWindowDimensions,
  Platform,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

const BG = require('../assets/background.png');
const LOGO = require('../assets/logo.png');
const BTN = require('../assets/btn_blue.png');

export default function HomeScreen({ navigation }: Props) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const buttons = useMemo(
    () => [
      { title: 'Frozen Words', route: 'FrozenWords' as const },
      { title: 'Ice Aquarium', route: 'IceAquarium' as const },
      { title: 'Fisher Quiz', route: 'FisherQuiz' as const },
      { title: 'Fisher Stories', route: 'FisherStories' as const },
    ],
    []
  );

  const isSmallH = height <= 700;
  const isTinyH = height <= 640;

  const topPad = insets.top + (isTinyH ? 8 : isSmallH ? 14 : 22);
  const bottomPad = insets.bottom + (isTinyH ? 10 : 18);

  const logoW = Math.min(320, Math.max(220, Math.round(width * (isTinyH ? 0.72 : 0.78))));
  const logoH = Math.round(logoW * 0.86);

  const btnW = Math.min(300, Math.max(220, Math.round(width * (isTinyH ? 0.76 : 0.8))));
  const btnH = isTinyH ? 48 : isSmallH ? 52 : 58;

  const gap = isTinyH ? 9 : isSmallH ? 10 : 12;
  const lift = isTinyH ? 12 : 40;

  return (
    <ImageBackground source={BG} style={styles.bg} resizeMode="cover">
      <SafeAreaView style={styles.safe}>
        <View style={[styles.content, { paddingTop: topPad, paddingBottom: bottomPad }]}>
          <View style={styles.top}>
            <Image source={LOGO} style={{ width: logoW, height: logoH }} resizeMode="contain" />
          </View>

          <View style={[styles.buttons, { gap, marginBottom: lift }]}>
            {buttons.map((b) => (
              <Pressable
                key={b.route}
                onPress={() => navigation.navigate(b.route)}
                style={{ width: btnW, height: btnH }}
                hitSlop={10}
              >
                <Image source={BTN} style={{ width: btnW, height: btnH }} resizeMode="stretch" />
                <View style={[StyleSheet.absoluteFillObject, styles.btnOverlay]}>
                  <Text style={[styles.btnText, { fontSize: isTinyH ? 15 : 16 }]}>{b.title}</Text>
                </View>
              </Pressable>
            ))}
          </View>
        </View>
      </SafeAreaView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },
  safe: { flex: 1 },

  content: {
    flex: 1,
    paddingHorizontal: 18,
    justifyContent: 'space-between',
  },

  top: {
    alignItems: 'center',
    justifyContent: 'flex-start',
  },

  buttons: {
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: Platform.OS === 'android' ? 2 : 0,
  },

  btnOverlay: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  btnText: {
    color: '#0b2b46',
    fontWeight: '900',
    letterSpacing: 0.2,
    textShadowColor: 'rgba(255,255,255,0.55)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 6,
  },
});
