import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, ImageBackground, Image, Platform } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';
import { WebView } from 'react-native-webview';

type Props = NativeStackScreenProps<RootStackParamList, 'Loader'>;

const BG = require('../assets/background.png');
const LOGO = require('../assets/logo.png');

type Phase = 'web' | 'logo';

export default function LoaderScreen({ navigation }: Props) {
  const [phase, setPhase] = useState<Phase>('web');
  const html = useMemo(() => {
    return `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <style>
    html, body {
      width: 100%;
      height: 100%;
      margin: 0;
      padding: 0;
      background: transparent;
      overflow: hidden;
    }
    .container {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      background: transparent;
    }

    .loader {
      position: relative;
      width: 200px;
      height: 200px;
      perspective: 800px;
    }

    .crystal {
      position: absolute;
      top: 50%;
      left: 50%;
      width: 60px;
      height: 60px;
      opacity: 0;
      transform-origin: bottom center;
      transform: translate(-50%, -50%) rotateX(45deg) rotateZ(0deg);
      animation: spin 4s linear infinite, emerge 2s ease-in-out infinite alternate,
        fadeIn 0.3s ease-out forwards;
      border-radius: 10px;
      visibility: hidden;
    }

    @keyframes spin {
      from { transform: translate(-50%, -50%) rotateX(45deg) rotateZ(0deg); }
      to   { transform: translate(-50%, -50%) rotateX(45deg) rotateZ(360deg); }
    }

    @keyframes emerge {
      0%, 100% {
        transform: translate(-50%, -50%) scale(0.5);
        opacity: 0;
      }
      50% {
        transform: translate(-50%, -50%) scale(1);
        opacity: 1;
      }
    }

    @keyframes fadeIn {
      to {
        visibility: visible;
        opacity: 0.8;
      }
    }

    .crystal:nth-child(1) { background: linear-gradient(45deg, #003366, #336699); animation-delay: 0s; }
    .crystal:nth-child(2) { background: linear-gradient(45deg, #003399, #3366cc); animation-delay: 0.3s; }
    .crystal:nth-child(3) { background: linear-gradient(45deg, #0066cc, #3399ff); animation-delay: 0.6s; }
    .crystal:nth-child(4) { background: linear-gradient(45deg, #0099ff, #66ccff); animation-delay: 0.9s; }
    .crystal:nth-child(5) { background: linear-gradient(45deg, #33ccff, #99ccff); animation-delay: 1.2s; }
    .crystal:nth-child(6) { background: linear-gradient(45deg, #66ffff, #ccffff); animation-delay: 1.5s; }
  </style>
</head>
<body>
  <div class="container">
    <div class="loader">
      <div class="crystal"></div>
      <div class="crystal"></div>
      <div class="crystal"></div>
      <div class="crystal"></div>
      <div class="crystal"></div>
      <div class="crystal"></div>
    </div>
  </div>
</body>
</html>`;
  }, []);

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('logo'), 3000);
    const t2 = setTimeout(() => navigation.replace('Onboard'), 6000);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [navigation]);

  return (
    <ImageBackground source={BG} style={styles.bg} resizeMode="cover">
      <View style={styles.center}>
        {phase === 'web' ? (
          <>
            <View style={styles.webWrap}>
              <WebView
                originWhitelist={['*']}
                source={{ html }}
                style={styles.web}
                containerStyle={styles.webContainer}
                javaScriptEnabled
                domStorageEnabled
                scrollEnabled={false}
                showsVerticalScrollIndicator={false}
                showsHorizontalScrollIndicator={false}
                automaticallyAdjustContentInsets={false}
                setBuiltInZoomControls={false}
                injectedJavaScript={`
                  document.body.style.background='transparent';
                  true;
                `}
              />
            </View>

            <Text style={styles.title}>Loading…</Text>
            <Text style={styles.sub}>Preparing your experience</Text>
          </>
        ) : (
          <>
            <Image source={LOGO} style={styles.logo} resizeMode="contain" />
          </>
        )}
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },

  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  webWrap: {
    width: 220,
    height: 220,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  webContainer: {
    backgroundColor: 'transparent',
  },

  web: {
    width: 220,
    height: 220,
    backgroundColor: 'transparent',
    opacity: 0.98,
  },

  title: {
    marginTop: 18,
    color: '#fff',
    fontSize: 26,
    fontWeight: '900',
    letterSpacing: 0.3,
  },

  sub: {
    color: 'rgba(255,255,255,0.75)',
    marginTop: 8,
    fontSize: 14,
  },

  logo: {
    width: 220,
    height: 220,
    ...(Platform.OS === 'ios'
      ? { shadowColor: '#000', shadowOpacity: 0.35, shadowRadius: 14, shadowOffset: { width: 0, height: 8 } }
      : { elevation: 6 }),
  },
});
