import React, { useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  Image,
  Pressable,
  ScrollView,
  useWindowDimensions,
  Platform,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Onboard'>;

const BG1 = require('../assets/onboard_1.png');
const BG2 = require('../assets/onboard_2.png');
const BG3 = require('../assets/onboard_3.png');
const BG4 = require('../assets/onboard_4.png');

const BTN = require('../assets/btn_blue.png');
const GUY = require('../assets/guy.png');

type Page = {
  key: string;
  bg: any;
  showGuy?: boolean;
};

export default function OnboardScreen({ navigation }: Props) {
  const { width, height } = useWindowDimensions();
  const scrollRef = useRef<ScrollView>(null);
  const [index, setIndex] = useState(0);

  const pages: Page[] = useMemo(
    () => [
      { key: 'p1', bg: BG1 },
      { key: 'p2', bg: BG2 },
      { key: 'p3', bg: BG3, showGuy: true },
      { key: 'p4', bg: BG4 },
    ],
    []
  );

  const isSmallH = height <= 700;
  const isTinyH = height <= 640;

  const safeBottom = Platform.OS === 'ios' ? 26 : 18;
  const bottomOffset = safeBottom + (isTinyH ? 14 : 22);

  const btnW = Math.min(260, Math.max(200, Math.round(width * 0.62)));
  const btnH = isTinyH ? 46 : isSmallH ? 50 : 52;

  const btnTextSize = isTinyH ? 15 : 16;
  const skipTextSize = isTinyH ? 12 : 14;
  const guyHeight = Math.min(Math.round(height * 0.48), isTinyH ? 300 : isSmallH ? 360 : 420);
  const guyWidth = Math.round(guyHeight * 0.62);

  const goNext = () => {
    if (index < pages.length - 1) {
      const next = index + 1;
      scrollRef.current?.scrollTo({ x: next * width, animated: true });
      setIndex(next);
    } else {
      navigation.replace('Home');
    }
  };

  const skip = () => navigation.replace('Home');

  const buttonText = index === pages.length - 1 ? 'Start' : 'Continue';

  return (
    <View style={styles.root}>
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        scrollEnabled={false} 
        showsHorizontalScrollIndicator={false}
      >
        {pages.map((p) => (
          <View key={p.key} style={{ width, height }}>
            <ImageBackground source={p.bg} style={styles.bg} resizeMode="cover">
              {p.showGuy ? (
                <Image
                  source={GUY}
                  resizeMode="contain"
                  style={[
                    styles.guy,
                    {
                      width: guyWidth,
                      height: guyHeight,
                      right: isTinyH ? 4 : 10,
                      bottom: bottomOffset - 8,
                      zIndex: 2,
                    },
                  ]}
                />
              ) : null}

              <View
                style={[
                  styles.bottomArea,
                  {
                    bottom: bottomOffset,
                    zIndex: 10,
                    elevation: 10, 
                  },
                ]}
              >
                <Pressable
                  onPress={goNext}
                  style={[styles.btnPress, { width: btnW, height: btnH }]}
                  hitSlop={10}
                >
                  <Image source={BTN} style={[styles.btnImg, { width: btnW, height: btnH }]} resizeMode="contain" />
                  <Text style={[styles.btnText, { fontSize: btnTextSize }]}>{buttonText}</Text>
                </Pressable>

                <Pressable onPress={skip} hitSlop={10} style={styles.skipPress}>
                  <Text style={[styles.skipText, { fontSize: skipTextSize }]}>Skip</Text>
                </Pressable>
              </View>
            </ImageBackground>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000' },
  bg: { flex: 1 },

  bottomArea: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
  },

  btnPress: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  btnImg: {
    position: 'absolute',
  },

  btnText: {
    color: '#fff',
    fontWeight: '800',
    letterSpacing: 0.2,
    textShadowColor: 'rgba(0,0,0,0.35)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },

  skipPress: { marginTop: 10 },
  skipText: {
    color: 'rgba(255,255,255,0.55)',
    fontWeight: '600',
  },

  guy: {
    position: 'absolute',
  },
});
