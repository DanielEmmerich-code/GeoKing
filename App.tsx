import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import {
  Image, Keyboard, Platform, Pressable, ScrollView, type ScrollViewInstance,
  StyleSheet, Text, TextInput, type TextInputInstance, useWindowDimensions, View,
} from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { AuthField } from './src/AuthField';
import { Brand } from './src/Brand';
import { Icon } from './src/Icon';
import { colors } from './src/theme';

type Screen = 'login' | 'register' | 'start';

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <EntryScreen />
    </SafeAreaProvider>
  );
}

function EntryScreen() {
  const [screen, setScreen] = useState<Screen>('login');
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const compact = width < 720;
  const register = screen === 'register';
  const scroll = useRef<ScrollViewInstance>(null);
  const email = useRef<TextInputInstance>(null);
  const password = useRef<TextInputInstance>(null);
  const confirmation = useRef<TextInputInstance>(null);
  const enter = () => setScreen('start');

  function revealInput() {
    if (Platform.OS !== 'android' || !Keyboard.isVisible()) return;
    const input = TextInput.State.currentlyFocusedInput();
    if (input) scroll.current?.scrollResponderScrollNativeHandleToKeyboard(input, 88, true);
  }

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const listener = Keyboard.addListener('keyboardDidShow', revealInput);
    return () => listener.remove();
  }, []);

  return (
    <View style={styles.page}>
      {!compact && <Image source={require('./assets/alps.png')} style={styles.backdrop} />}
      <ScrollView
        ref={scroll}
        key={screen}
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.content,
          compact
            ? { paddingTop: Math.max(insets.top, width * (register ? 0.42 : 0.52)) }
            : {
                paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24,
                paddingLeft: insets.left + 20, paddingRight: insets.right + 20,
              },
        ]}
      >
        {compact && <Image source={require('./assets/alps.png')} style={[styles.hero, { height: width / 1.6 }]} />}
        <View style={[
          styles.card,
          compact && [styles.sheet, { paddingBottom: insets.bottom + 16 }],
        ]}>
          <Brand />
          {screen === 'start' ? (
            <>
              <Text accessibilityRole="header" style={styles.title}>Willkommen bei GeoKing!</Text>
              <Text style={styles.note}>In dieser Vorschau werden keine Konten angelegt oder Lernfortschritte gespeichert.</Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => setScreen('login')}
                style={styles.link}
              >
                <Text style={styles.linkText}>Zurück zur Anmeldung</Text>
              </Pressable>
            </>
          ) : (
            <>
              <Text accessibilityRole="header" style={styles.title}>
                {register ? 'Konto erstellen' : 'Willkommen zurück!'}
              </Text>
              <View style={styles.fields}>
                {register && (
                  <AuthField
                    kind="user" label="Benutzername" placeholder="Dein Benutzername"
                    onFocus={revealInput}
                    onSubmit={() => email.current?.focus()}
                  />
                )}
                <AuthField
                  ref={email} kind="mail" label="E-Mail-Adresse" placeholder="name@beispiel.de"
                  onFocus={revealInput}
                  onSubmit={() => password.current?.focus()}
                />
                <AuthField
                  ref={password} kind="lock" label="Passwort" placeholder="Dein Passwort"
                  onFocus={revealInput}
                  onSubmit={register ? () => confirmation.current?.focus() : enter}
                  last={!register}
                />
                {register && (
                  <AuthField
                    ref={confirmation} kind="lock" label="Passwort bestätigen"
                    onFocus={revealInput}
                    placeholder="Passwort wiederholen" onSubmit={enter} last
                  />
                )}
              </View>
              <View style={styles.actions}>
                <Pressable
                  accessibilityRole="button"
                  onPress={enter}
                  style={({ pressed }) => [styles.button, styles.primary, pressed && styles.pressed]}
                >
                  <Text style={[styles.buttonText, styles.primaryText]}>
                    {register ? 'Registrieren' : 'Anmelden'}
                  </Text>
                  <Icon name="arrow" color={colors.surface} />
                </Pressable>
                {!register && (
                  <Pressable
                    accessibilityRole="button"
                    onPress={enter}
                    style={({ pressed }) => [styles.button, styles.secondary, pressed && styles.pressed]}
                  >
                    <Icon name="compass" color={colors.text} />
                    <Text style={styles.buttonText}>Als Gast fortfahren</Text>
                  </Pressable>
                )}
              </View>
              <View style={styles.footer}>
                <Text style={styles.note}>{register ? 'Schon ein Konto?' : 'Noch kein Konto?'}</Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setScreen(register ? 'login' : 'register')}
                  style={styles.link}
                >
                  <Text style={styles.linkText}>{register ? 'Anmelden' : 'Registrieren'}</Text>
                </Pressable>
              </View>
            </>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  backdrop: { ...StyleSheet.absoluteFill, width: '100%', height: '100%' },
  hero: { position: 'absolute', top: 0, width: '100%' },
  content: { flexGrow: 1, alignItems: 'center', justifyContent: 'center' },
  card: {
    width: '100%',
    maxWidth: 448,
    borderRadius: 16,
    backgroundColor: colors.surface,
    boxShadow: '0 12px 40px #15213B26',
    paddingHorizontal: 32,
    paddingTop: 32,
    paddingBottom: 16,
    gap: 20,
  },
  sheet: {
    flexGrow: 1,
    maxWidth: '100%',
    borderRadius: 0,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 24,
    paddingHorizontal: 20,
    gap: 16,
  },
  title: { fontSize: 28, fontWeight: '700', textAlign: 'center', color: colors.text },
  fields: { gap: 16 },
  actions: { gap: 12, marginTop: 4 },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52,
    borderRadius: 12,
    padding: 12,
    gap: 8,
  },
  primary: { backgroundColor: colors.primary },
  secondary: { borderWidth: 1, borderColor: colors.outline },
  pressed: { opacity: 0.8 },
  buttonText: { flexShrink: 1, fontSize: 17, fontWeight: '600', color: colors.text, textAlign: 'center' },
  primaryText: { color: colors.surface },
  footer: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', columnGap: 4 },
  note: { color: colors.muted, fontSize: 15, textAlign: 'center' },
  link: { minHeight: 48, justifyContent: 'center', alignItems: 'center' },
  linkText: { color: colors.primary, fontWeight: '700', fontSize: 15, textAlign: 'center' },
});
