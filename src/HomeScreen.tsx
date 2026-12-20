import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Brand } from './Brand';
import { Icon } from './Icon';
import { MissionPath } from './MissionPath';
import { PlayerStatus, type StatusKind } from './PlayerStatus';
import { pathIds, paths, type PathId } from './flags';
import { JourneyIcon } from './journey/artwork';
import { ContinentPicker } from './journey/ContinentPicker';
import { JourneyHeader } from './journey/JourneyHeader';
import { JourneyPath } from './journey/JourneyPath';
import { fonts, journeyFonts, pathTheme } from './journey/theme';
import type { Session } from './quiz';
import { colors, pathColors } from './theme';

const tabs = [
  { id: 'home', title: 'Start' },
  { id: 'tasks', title: 'Tagesmissionen' },
  { id: 'user', title: 'Konto' },
  { id: 'trophy', title: 'Rangliste' },
] as const;
type Tab = typeof tabs[number]['id'];

const ranking = [
  { name: 'Mila', points: 150 },
  { name: 'Noah', points: 120 },
  { name: 'Lina', points: 95 },
  { name: 'Du', points: 80 },
  { name: 'Alex', points: 60 },
];

type Progress = Pick<Session, 'completed' | 'xp'>;

function Preview({ tab, pathTitle, completed, xp }: Progress & { tab: Exclude<Tab, 'home'>; pathTitle: string }) {
  if (tab === 'user') {
    return (
      <View style={styles.card}>
        <Icon name="user" size={36} color={colors.primary} />
        <Text style={styles.heading}>Dein Lernprofil</Text>
        <Text style={styles.label}>{pathTitle} · {xp} XP</Text>
        {pathIds.map(id => (
          <Text key={id} style={styles.note}>
            {paths[id].title} · {completed[id]} von {paths[id].missions.length} Missionen
          </Text>
        ))}
      </View>
    );
  }
  if (tab === 'tasks') {
    const total = pathIds.reduce((sum, id) => sum + completed[id], 0);
    const tasks = [
      { title: 'Schließe 3 Missionen ab', value: Math.min(total, 3), target: 3 },
      { title: 'Sammle 100 XP', value: Math.min(xp, 100), target: 100 },
      { title: 'Lerne 10 Minuten', value: 4, target: 10 },
    ];
    return tasks.map(({ title, value, target }) => (
      <View key={title} style={styles.card}>
        <Text style={styles.label}>{title}</Text>
        <View style={styles.row}>
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${100 * value / target}%` }]} />
          </View>
          <Text style={styles.note}>{value} / {target}</Text>
        </View>
      </View>
    ));
  }
  return (
    <View style={styles.card}>
      <Text style={styles.heading}>Diese Woche</Text>
      {ranking.map(({ name, points }, index) => (
        <View key={name} style={[styles.row, styles.rank, name === 'Du' && styles.highlight]}>
          <Text style={styles.note}>{index + 1}.</Text>
          <Text style={[styles.label, styles.grow]}>{name}</Text>
          <Text style={styles.note}>{points} Punkte</Text>
        </View>
      ))}
    </View>
  );
}

type HomeProps = {
  session: Session;
  onStatus: (kind: StatusKind) => void;
  storageError: boolean;
  pathTitle: string;
  onChangePath: () => void;
  continent: PathId;
  onChangeContinent: (id: PathId) => void;
  onStart: (index: number) => void;
};

export function HomeScreen({
  pathTitle, onChangePath, continent, onChangeContinent, onStart, session, onStatus, storageError,
}: HomeProps) {
  const { completed, xp } = session;
  const [active, setActive] = useState<typeof tabs[number]>(tabs[0]);
  const [choosingContinent, setChoosingContinent] = useState(false);
  const closePicker = () => setChoosingContinent(false);
  const { width, fontScale } = useWindowDimensions();
  const showLabels = width / fontScale >= 320;
  const { bottom } = useSafeAreaInsets();
  const [loaded, fontError] = useFonts(journeyFonts);
  const design = pathTheme(continent, 'dark');
  const theme = active.id === 'home' && design.layout === 'journey' && !fontError ? design : null;
  const pathProps = {
    continent, completed: completed[continent], xp, onStart, onChooseContinent: () => setChoosingContinent(true),
  };
  if (theme && !loaded) {
    return <ActivityIndicator style={[styles.page, { backgroundColor: theme.background }]} color={theme.accent} />;
  }
  return (
    <SafeAreaView edges={theme ? ['left', 'top', 'right'] : undefined}
      style={[styles.page, theme && { backgroundColor: theme.background }]}>
      {theme ? (
        <View style={styles.journey}>
          <StatusBar style="light" />
          <JourneyHeader theme={theme} session={session} pathTitle={pathTitle}
            onChangePath={onChangePath} onStatus={onStatus} />
          {storageError && <Text style={[styles.caption, { color: theme.text }]}>Fortschritt nur in dieser Sitzung verfügbar.</Text>}
          <JourneyPath key={continent} theme={theme} {...pathProps} />
        </View>
      ) : (
        <>
          <PlayerStatus session={session} onOpen={onStatus} />
          <ScrollView key={active.id} contentContainerStyle={styles.content}>
            {storageError && <Text style={styles.note}>Fortschritt nur in dieser Sitzung verfügbar.</Text>}
            <View style={styles.header}>
              <Brand compact />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Lernpfad wechseln, aktuell ${pathTitle}`}
                onPress={onChangePath}
                style={({ pressed }) => [styles.switcher, pressed && styles.highlight]}
              >
                <Icon name="flag" color={colors.primary} />
                <Text style={styles.label}>{pathTitle}</Text>
                <Icon name="down" size={16} />
              </Pressable>
            </View>
            {active.id === 'home' ? (
              <MissionPath {...pathProps} />
            ) : (
              <>
                <Text accessibilityRole="header" style={styles.title}>{active.title}</Text>
                <Preview tab={active.id} pathTitle={pathTitle} completed={completed} xp={xp} />
              </>
            )}
            {(active.id === 'tasks' || active.id === 'trophy') && (
              <Text style={[styles.note, styles.caption]}>Vorschau mit Beispieldaten</Text>
            )}
          </ScrollView>
        </>
      )}
      {theme ? (
        <ContinentPicker
          visible={choosingContinent}
          theme={theme}
          continent={continent}
          completed={completed}
          onSelect={onChangeContinent}
          onClose={closePicker}
        />
      ) : (
        <Modal visible={choosingContinent} transparent animationType="fade" onRequestClose={closePicker}>
          <SafeAreaView style={styles.overlay}>
            <Pressable accessible={false} style={StyleSheet.absoluteFill} onPress={closePicker} />
            <View style={styles.picker} accessibilityViewIsModal>
              <ScrollView contentContainerStyle={styles.pickerContent}>
                <Text accessibilityRole="header" style={styles.heading}>Kontinent auswählen</Text>
                {pathIds.map(id => {
                  const selected = id === continent;
                  const { accent } = pathColors[id];
                  return (
                    <Pressable
                      key={id}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      onPress={() => {
                        onChangeContinent(id);
                        closePicker();
                      }}
                      style={({ pressed }) => [
                        styles.option, selected && { borderColor: accent }, pressed && styles.highlight,
                      ]}
                    >
                      <View style={styles.optionText}>
                        <Text style={[styles.label, { color: accent }]}>{paths[id].title}</Text>
                        <Text style={styles.note}>{completed[id]} von {paths[id].missions.length} Missionen</Text>
                      </View>
                      <View style={[styles.radio, selected && { borderColor: accent }]}>
                        {selected && <View style={[styles.dot, { backgroundColor: accent }]} />}
                      </View>
                    </Pressable>
                  );
                })}
                <Pressable
                  accessibilityRole="button" onPress={closePicker}
                  style={({ pressed }) => [styles.cancel, pressed && styles.highlight]}
                >
                  <Text style={styles.label}>Abbrechen</Text>
                </Pressable>
              </ScrollView>
            </View>
          </SafeAreaView>
        </Modal>
      )}
      <View style={[styles.footer, theme && {
        backgroundColor: theme.surface, borderColor: theme.divider, paddingBottom: bottom,
      }]}>
        <View style={[styles.tabs, theme && styles.journeyTabs]} accessibilityRole="tablist">
          {tabs.map(tab => {
            const selected = tab.id === active.id;
            return (
              <Pressable
                key={tab.id}
                accessibilityRole="tab"
                accessibilityLabel={tab.title}
                accessibilityState={{ selected }}
                onPress={() => setActive(tab)}
                style={({ pressed }) => [
                  styles.tab, theme && styles.journeyTab, pressed && (theme ? styles.pressed : styles.highlight),
                ]}
              >
                {theme ? (
                  <>
                    {selected && <View style={[styles.indicator, { backgroundColor: theme.accent }]} />}
                    <JourneyIcon art={theme.art} name={tab.id} />
                  </>
                ) : (
                  <View style={[styles.icon, selected && styles.highlight]}>
                    <Icon name={tab.id} size={24} color={selected ? colors.primary : colors.muted} />
                  </View>
                )}
                {showLabels && (
                  <Text style={theme
                    ? [styles.journeyLabel, { color: selected ? theme.accent : theme.muted }]
                    : [styles.tabLabel, selected && styles.selected]}>
                    {tab.id === 'tasks' ? 'Missionen' : tab.title}
                  </Text>
                )}
              </Pressable>
            );
          })}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  journey: { width: '100%', maxWidth: 480, alignSelf: 'center', flex: 1 },
  journeyTabs: { maxWidth: 480, minHeight: 73, paddingVertical: 0 },
  journeyTab: { justifyContent: 'flex-start', paddingTop: 14, gap: 7.5, paddingBottom: 13 },
  journeyLabel: { fontFamily: fonts.display, fontSize: 12, lineHeight: 15 },
  indicator: { position: 'absolute', top: -1, width: 50, height: 3, borderRadius: 1 },
  pressed: { opacity: 0.7 },
  page: { flex: 1, backgroundColor: colors.background },
  content: {
    width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: 20,
    paddingTop: 12, paddingBottom: 24, gap: 16,
  },
  header: {
    flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between',
    alignItems: 'center', gap: 8,
  },
  switcher: {
    flexDirection: 'row', alignItems: 'center', minHeight: 48, paddingHorizontal: 8,
    borderRadius: 16, gap: 4, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.divider,
  },
  overlay: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#15213B80', padding: 20 },
  picker: { width: '100%', maxWidth: 400, maxHeight: '100%', borderRadius: 16, backgroundColor: colors.surface },
  pickerContent: { padding: 20, paddingBottom: 8, gap: 12 },
  option: {
    flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12,
    borderRadius: 12, borderWidth: 2, borderColor: colors.divider,
  },
  optionText: { flex: 1, gap: 4 },
  radio: {
    width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: colors.outline,
    justifyContent: 'center', alignItems: 'center',
  },
  dot: { width: 12, height: 12, borderRadius: 6 },
  cancel: { minHeight: 48, justifyContent: 'center', alignItems: 'center', borderRadius: 12 },
  title: { color: colors.text, fontSize: 28, fontWeight: '700' },
  heading: { color: colors.text, fontSize: 22, fontWeight: '600' },
  label: { color: colors.text, fontSize: 17, fontWeight: '600', flexShrink: 1 },
  note: { color: colors.muted, fontSize: 15 },
  caption: { textAlign: 'center' },
  card: {
    borderRadius: 16, backgroundColor: colors.surface, borderWidth: 1,
    borderColor: colors.divider, padding: 16, gap: 12,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, flexWrap: 'wrap' },
  track: { flex: 1, height: 8, borderRadius: 4, backgroundColor: colors.primarySoft },
  fill: { height: 8, borderRadius: 4, backgroundColor: colors.primary },
  rank: { minHeight: 48, paddingHorizontal: 12, borderRadius: 12 },
  highlight: { backgroundColor: colors.primarySoft },
  grow: { flexGrow: 1 },
  footer: { backgroundColor: colors.surface, borderTopWidth: 1, borderColor: colors.divider },
  tabs: { flexDirection: 'row', width: '100%', maxWidth: 560, alignSelf: 'center', paddingVertical: 8 },
  tab: { flex: 1, minHeight: 48, justifyContent: 'center', alignItems: 'center', gap: 4, borderRadius: 12 },
  icon: { paddingVertical: 4, paddingHorizontal: 16, borderRadius: 16 },
  tabLabel: { color: colors.muted, fontSize: 13, fontWeight: '600' },
  selected: { color: colors.primary, fontWeight: '700' },
});
