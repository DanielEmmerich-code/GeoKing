import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View, useWindowDimensions, type ViewInstance } from 'react-native';
import { FeedbackButton, Reveal } from './Feedback';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { AccountScreen } from './AccountScreen';
import { CoinFlight } from './CoinFlight';
import { canClaimDailyBonus } from './daily';
import { DailyMissions } from './DailyMissions';
import { DuelScreen } from './DuelScreen';
import { Icon } from './Icon';
import type { StatusKind } from './PlayerStatus';
import type { PathId } from './flags';
import { JourneyIcon } from './journey/artwork';
import { ContinentPicker } from './journey/ContinentPicker';
import { JourneyHeader } from './journey/JourneyHeader';
import { JourneyPath } from './journey/JourneyPath';
import { fonts, journeyFonts, pathTheme } from './journey/theme';
import { initialSession, type Session } from './quiz';
import { ShopScreen } from './shop/ShopScreen';
import type { ShopAction } from './shop/catalog';
import type { Billing } from './shop/useBilling';

const tabs = [
  { id: 'home', title: 'Start' },
  { id: 'tasks', title: 'Tagesmissionen' },
  { id: 'duel', title: 'Duell' },
  { id: 'shop', title: 'Shop' },
  { id: 'user', title: 'Konto' },
] as const;

type HomeProps = {
  billing: Billing;
  onShopAction: (action: ShopAction) => void;
  session: Session;
  onStatus: (kind: StatusKind) => void;
  onClaimBonus: () => void;
  storageError: boolean;
  pathTitle: string;
  onChangePath: () => void;
  continent: PathId;
  onChangeContinent: (id: PathId) => void;
  onStart?: (index: number, pathId?: PathId) => void;
};

export function HomeScreen({
  billing, onShopAction,
  pathTitle, onChangePath, continent, onChangeContinent, onStart, session, onStatus, onClaimBonus, storageError,
}: HomeProps) {
  const bonusIcon = useRef<ViewInstance>(null);
  const balanceIcon = useRef<ViewInstance>(null);
  const bonusReady = canClaimDailyBonus(session);
  const completed = onStart ? session.completed : initialSession.completed;
  const [active, setActive] = useState<typeof tabs[number]>(tabs[0]);
  const [choosingContinent, setChoosingContinent] = useState(false);
  const closePicker = () => setChoosingContinent(false);
  const { width, fontScale } = useWindowDimensions();
  const showLabels = width / fontScale >= 320;
  const { bottom } = useSafeAreaInsets();
  const [loaded, fontError] = useFonts(journeyFonts);
  const theme = pathTheme(continent, 'dark');
  const pathProps = {
    continent, completed: completed[continent], onStart, onChooseContinent: () => setChoosingContinent(true),
  };
  if (!loaded && !fontError) {
    return <ActivityIndicator style={[styles.page, { backgroundColor: theme.background }]} color={theme.accent} />;
  }
  return (
    <SafeAreaView edges={!choosingContinent ? ['left', 'top', 'right'] : undefined}
      style={[styles.page, { backgroundColor: theme.background }]}>
      <View style={styles.journey}>
        <StatusBar style="light" />
        <JourneyHeader theme={theme} session={session} pathTitle={pathTitle} balanceIcon={balanceIcon}
          onChangePath={onChangePath} onStatus={onStatus} />
        {storageError && <Text style={[styles.caption, { color: theme.text }]}>Fortschritt nur in dieser Sitzung verfügbar.</Text>}
        {active.id === 'home' && !onStart && !choosingContinent && (
          <FeedbackButton accessibilityRole="button" onPress={onChangePath} style={styles.preview}>
            <Text style={{ color: theme.text, fontFamily: fonts.display }}>{pathTitle} · Vorschau</Text>
            <Text style={{ color: theme.accent, fontFamily: fonts.display }}>Thema wechseln</Text>
          </FeedbackButton>
        )}
        {active.id === 'tasks' ? (
          <Reveal key="tasks" style={styles.path}>
            <DailyMissions theme={theme} session={session} continent={continent}
              bonusIcon={bonusIcon} onClaimBonus={bonusReady ? onClaimBonus : undefined}
              onStart={onStart} onChangePath={onChangePath} />
          </Reveal>
        ) : active.id === 'user' ? (
          <Reveal key="user" style={styles.path}>
            <AccountScreen theme={theme} session={session} />
          </Reveal>
        ) : active.id === 'shop' ? (
          <Reveal key="shop" style={styles.path}>
            <ShopScreen theme={theme} session={session} billing={billing} onAction={onShopAction} storageError={storageError} />
          </Reveal>
        ) : active.id === 'duel' ? (
          <Reveal key="duel" style={choosingContinent ? styles.hidden : styles.path}>
            <DuelScreen theme={theme} continent={continent} companion={session.inventory.equipped} onChooseContinent={pathProps.onChooseContinent} />
          </Reveal>
        ) : (
          <Reveal key={continent} style={choosingContinent ? styles.hidden : styles.path}>
            <JourneyPath theme={theme} {...pathProps} />
          </Reveal>
        )}
        {active.id === 'tasks' && (
          <CoinFlight source={bonusIcon} target={balanceIcon} claimed={!!session.daily?.rewarded} art={theme.art} />
        )}
        {choosingContinent && (
          <Reveal style={styles.path}>
            <ContinentPicker theme={theme} continent={continent} completed={completed}
              onSelect={onChangeContinent} onClose={closePicker} />
          </Reveal>
        )}
      </View>
      <View style={[styles.footer, choosingContinent && styles.hidden, {
        backgroundColor: theme.surface, borderColor: theme.divider, paddingBottom: bottom,
      }]}>
        <View style={styles.tabs} accessibilityRole="tablist">
          {tabs.map(tab => {
            const selected = tab.id === active.id;
            return (
              <FeedbackButton
                key={tab.id}
                accessibilityRole="tab"
                accessibilityLabel={tab.title}
                accessibilityHint={tab.id === 'tasks' && bonusReady ? 'Tagesbonus abholbereit' : undefined}
                accessibilityState={{ selected }}
                onPress={() => setActive(tab)}
                style={({ pressed }) => [styles.tab, pressed && styles.pressed]}
              >
                {selected && <View style={[styles.indicator, { backgroundColor: theme.accent }]} />}
                {tab.id === 'tasks' && bonusReady && <View style={styles.bonusDot} />}
                {tab.id === 'duel' || tab.id === 'shop' ? (
                  <Icon name={tab.id} size={22} color={selected ? theme.accent : theme.muted} />
                ) : (
                  <JourneyIcon art={theme.art}
                    name={tab.id === 'home' && !selected ? 'homeIdle' : tab.id === 'user' && selected ? 'profile' : tab.id}
                    tintColor={selected && tab.id !== 'home' ? theme.accent : undefined} />
                )}
                {showLabels && (
                  <Text style={[styles.journeyLabel, { color: selected ? theme.accent : theme.muted }]}>
                    {tab.id === 'tasks' ? 'Missionen' : tab.title}
                  </Text>
                )}
              </FeedbackButton>
            );
          })}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  preview: {
    marginHorizontal: 17, minHeight: 48, flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', flexWrap: 'wrap', gap: 6,
  },
  hidden: { display: 'none' },
  path: { flex: 1 },
  journey: { width: '100%', maxWidth: 480, alignSelf: 'center', flex: 1 },
  tabs: { flexDirection: 'row', width: '100%', alignSelf: 'center', maxWidth: 480, minHeight: 73 },
  tab: { flex: 1, alignItems: 'center', paddingTop: 14, gap: 7.5, paddingBottom: 13 },
  journeyLabel: { fontFamily: fonts.display, fontSize: 12, lineHeight: 15 },
  indicator: { position: 'absolute', top: -1, width: 50, height: 3, borderRadius: 1 },
  bonusDot: { position: 'absolute', top: 11, left: '50%', marginLeft: 12, width: 8, height: 8, borderRadius: 4, backgroundColor: '#FFD275' },
  pressed: { opacity: 0.7 },
  page: { flex: 1 },
  caption: { textAlign: 'center', fontFamily: fonts.medium, fontSize: 14 },
  footer: { borderTopWidth: 1 },
});
