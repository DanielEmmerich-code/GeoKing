import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator, BackHandler, Keyboard, Platform, ScrollView, type ScrollViewInstance,
  StyleSheet, Text, TextInput, type TextInputInstance, View,
} from 'react-native';
import { FeedbackButton, FeedbackProvider, Reveal } from './src/Feedback';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { AuthField } from './src/AuthField';
import { Brand } from './src/Brand';
import { fonts, pathTheme } from './src/journey/theme';
import { HomeScreen } from './src/HomeScreen';
import { QuizScreen } from './src/QuizScreen';
import { TopicScreen, topics, type TopicId } from './src/TopicScreen';
import { WelcomeScreen } from './src/WelcomeScreen';
import { startMission, type PathId } from './src/flags';
import { useSession } from './src/useSession';
import { useBilling } from './src/shop/useBilling';
import { localDay } from './src/progress';
import { StatusPopup, type StatusKind } from './src/PlayerStatus';
import { entryColors as colors } from './src/theme';

type Screen = 'welcome' | 'login' | 'register' | 'start' | 'journey';

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <FeedbackProvider>
        <EntryScreen />
      </FeedbackProvider>
    </SafeAreaProvider>
  );
}

function EntryScreen() {
  const [screen, setScreen] = useState<Screen>('welcome');
  const authForm = screen === 'login' || screen === 'register';
  const [popup, setPopup] = useState<StatusKind | null>(null);
  const signedIn = screen !== 'welcome' && !authForm;
  const { session, dispatch, ready, storageError, grantPurchase } = useSession(signedIn, popup !== null);
  const billing = useBilling(signedIn && ready && !storageError, grantPurchase);
  const [continent, setContinent] = useState<PathId>('europe');
  const insets = useSafeAreaInsets();
  const register = screen === 'register';
  const [topic, setTopic] = useState<TopicId>('flags');
  const scroll = useRef<ScrollViewInstance>(null);
  const email = useRef<TextInputInstance>(null);
  const password = useRef<TextInputInstance>(null);
  const confirmation = useRef<TextInputInstance>(null);
  function enter() {
    const date = new Date();
    dispatch({ type: 'visit', now: date.getTime(), day: localDay(date) });
    setScreen('start');
  }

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

  useEffect(() => {
    if (Platform.OS !== 'android' || (!authForm && screen !== 'start')) return;
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      setScreen('welcome');
      return true;
    });
    return () => back.remove();
  }, [authForm, screen]);

  if (screen === 'welcome') {
    return <WelcomeScreen ready={ready} onLogin={() => setScreen('login')}
      onRegister={() => setScreen('register')} onGuest={enter} />;
  }
  if (!ready) return <ActivityIndicator style={styles.page} color={colors.primary} />;
  if (screen === 'start') {
    return (
      <TopicScreen initialTopic={topic} storageError={storageError} onBack={() => setScreen('welcome')}
        onSelect={id => {
          if (id !== topic) setContinent('europe');
          setTopic(id);
          setScreen('journey');
        }} />
    );
  }
  if (session.round || screen === 'journey') {
    const showHearts = () => setPopup('hearts');
    const start = (index: number, pathId = continent) => {
      if (!session.hearts) return showHearts();
      setContinent(pathId);
      dispatch(startMission(pathId, index));
    };
    return (
      <>
        {session.round ? (
          <QuizScreen round={session.round} dispatch={dispatch} hearts={session.hearts}
            onHearts={showHearts} onStart={start} />
        ) : (
          <HomeScreen
            billing={billing}
            onShopAction={dispatch}
            onClaimBonus={() => dispatch({ type: 'claimDailyBonus', day: localDay(new Date()) })}
            pathTitle={topics[topic].title}
            onChangePath={() => setScreen('start')}
            continent={continent}
            onChangeContinent={setContinent}
            onStart={topic === 'flags' ? start : undefined}
            session={session}
            onStatus={setPopup}
            storageError={storageError}
          />
        )}
        {popup && <StatusPopup kind={popup} session={session} theme={pathTheme(continent, 'dark')}
          onUseHeart={storageError ? undefined : () => dispatch({ type: 'useHeart', now: Date.now() })}
          onClose={() => setPopup(null)} />}
      </>
    );
  }

  return (
    <View style={styles.page}>
      <StatusBar style="light" />
      <ScrollView
        ref={scroll}
        key={screen}
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.content, {
          paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24,
          paddingLeft: insets.left + 24, paddingRight: insets.right + 24,
        }]}
      >
        <Reveal style={styles.card}>
          <Brand />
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
            <FeedbackButton
              accessibilityRole="button"
              onPress={enter}
              style={({ pressed }) => [styles.button, styles.primary, pressed && styles.pressed]}
            >
              <Text style={[styles.buttonText, styles.primaryText]}>
                {register ? 'Registrieren' : 'Anmelden'}
              </Text>
            </FeedbackButton>
            {!register && (
              <FeedbackButton
                accessibilityRole="button"
                onPress={enter}
                style={({ pressed }) => [styles.button, styles.secondary, pressed && styles.pressed]}
              >
                <Text style={styles.buttonText}>Als Gast fortfahren</Text>
              </FeedbackButton>
            )}
          </View>
          <View style={styles.footer}>
            <Text style={styles.note}>{register ? 'Schon ein Konto?' : 'Noch kein Konto?'}</Text>
            <FeedbackButton
              accessibilityRole="button"
              onPress={() => setScreen(register ? 'login' : 'register')}
              style={styles.link}
            >
              <Text style={styles.linkText}>{register ? 'Anmelden' : 'Registrieren'}</Text>
            </FeedbackButton>
          </View>
          <FeedbackButton accessibilityRole="button" onPress={() => setScreen('welcome')} style={styles.link}>
            <Text style={styles.linkText}>Zurück zum Startbildschirm</Text>
          </FeedbackButton>
        </Reveal>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  content: { flexGrow: 1, alignItems: 'center', justifyContent: 'center' },
  card: { width: '100%', maxWidth: 432, gap: 16 },
  title: { fontSize: 28, fontFamily: fonts.display, textAlign: 'center', color: colors.text },
  fields: { gap: 16 },
  actions: { gap: 12, marginTop: 4 },
  button: { minHeight: 56, borderRadius: 18, alignItems: 'center', justifyContent: 'center', padding: 12 },
  primary: { backgroundColor: colors.primary },
  secondary: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.outline },
  pressed: { opacity: 0.8 },
  buttonText: { fontFamily: fonts.display, color: colors.text, fontSize: 17, textAlign: 'center' },
  primaryText: { color: colors.onPrimary },
  footer: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', columnGap: 4 },
  note: { color: colors.muted, fontSize: 15, textAlign: 'center' },
  link: { minHeight: 48, justifyContent: 'center', alignItems: 'center' },
  linkText: { color: colors.primary, fontFamily: fonts.status, fontSize: 15, textAlign: 'center' },
});
