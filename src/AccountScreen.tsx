import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { ProfileAvatar } from './avatar/ProfileAvatar';
import { nextGoals, profileBadges, type Badge, type BadgeId } from './badges';
import { FeedbackButton } from './Feedback';
import { Icon } from './Icon';
import { fonts, palettes, type JourneyTheme } from './journey/theme';
import { DetailPopup } from './PlayerStatus';
import { BadgeIcon, CardGradient, Medal, medals, metals } from './ProfileArtwork';
import { localDay, streak, type Progress } from './progress';

function Goal({ theme, badge, onPress }: { theme: JourneyTheme; badge: Badge; onPress: () => void }) {
  const { id, current, next } = badge;
  if (!next) return null;
  const { title, unit, color } = medals[id];
  const detail = `${metals[next.tier].label} · ${unit}`;
  return (
    <FeedbackButton accessibilityRole="button" onPress={onPress}
      accessibilityLabel={`${title}, ${detail}, ${current} von ${next.target}`}
      style={[styles.goal, { backgroundColor: theme.surface }]}>
      <View style={[styles.circle, { backgroundColor: color + '1A', borderColor: color + '45' }]}>
        <BadgeIcon kind={id} size={24} color={color} />
      </View>
      <View style={styles.details}>
        <View style={styles.row}>
          <Text style={[styles.name, { color: theme.text }]}>{title}</Text>
          <Text style={[styles.count, { color }]}>{current} / {next.target}</Text>
        </View>
        <Text style={[styles.detail, { color: theme.muted }]}>{detail}</Text>
        <View style={styles.track}>
          <View style={[styles.fill, { backgroundColor: color, width: `${100 * current / next.target}%` }]} />
        </View>
      </View>
    </FeedbackButton>
  );
}

function BadgeOverview({ badges, onSelect }: { badges: Badge[]; onSelect: (id: BadgeId) => void }) {
  const { width } = useWindowDimensions();
  return (
    <>
      <Text accessibilityRole="header" style={styles.popupTitle}>Alle Abzeichen</Text>
      <View style={styles.overview}>
        {badges.map(({ id, tier }) => (
          <FeedbackButton key={id} accessibilityRole="button" onPress={() => onSelect(id)}
            accessibilityLabel={`${medals[id].title}, ${metals[tier ?? 'locked'].label}, Details ansehen`}
            style={styles.overviewMedal}>
            <Medal kind={id} tier={tier} size={width < 360 ? 64 : 76} />
          </FeedbackButton>
        ))}
      </View>
    </>
  );
}

function BadgeDetails({ badge, onOverview }: { badge: Badge; onOverview: () => void }) {
  const { id, current, record, tier, steps } = badge;
  const { title, unit, color, hint } = medals[id];
  return (
    <>
      <FeedbackButton accessibilityRole="button" onPress={onOverview} style={styles.back}>
        <View style={styles.reverse}><Icon name="arrow" size={16} color={color} /></View>
        <Text style={[styles.summary, { color }]}>Alle Abzeichen</Text>
      </FeedbackButton>
      <Medal kind={id} tier={tier} size={82} />
      <Text accessibilityRole="header" style={styles.popupTitle}>{title}</Text>
      <Text style={styles.hint}>{hint}</Text>
      <Text style={[styles.stat, { color }]}>
        {id === 'streak' ? `Aktuell ${current} · Rekord ${record}` : `${unit} · ${current}`}
      </Text>
      <View style={styles.steps}>
        {steps.map(step => {
          const metal = metals[step.tier];
          const target = `${step.target} ${step.target === 1 ? 'Runde' : unit}`;
          return (
            <View key={step.tier} accessible
              accessibilityLabel={`${metal.label}, ${target}, ${step.earned ? 'erhalten' : 'gesperrt'}`}
              style={[styles.step, step.tier === badge.next?.tier && { borderColor: color + '80' }]}>
              <Medal kind={id} tier={step.tier} size={38} />
              <View style={styles.details}>
                <Text style={[styles.name, { color: metal.mid }]}>{metal.label}</Text>
                <Text style={[styles.detail, { color: palettes.dark.muted }]}>{target}</Text>
              </View>
              <Icon name={step.earned ? 'check' : 'lock'} size={19}
                color={step.earned ? '#76DFBE' : palettes.dark.muted} />
            </View>
          );
        })}
      </View>
    </>
  );
}

export function AccountScreen({ theme, session }: { theme: JourneyTheme; session: Progress }) {
  const [selected, setSelected] = useState<BadgeId | 'all' | null>(null);
  const badges = profileBadges(session, streak(session.days, localDay(new Date())));
  const active = badges.find(badge => badge.id === selected);
  const goals = nextGoals(badges);
  const recent = session.recentBadges.flatMap(id => badges.filter(badge => badge.id === id && badge.tier));
  const accent = active ? medals[active.id].color : theme.accent;
  const { width, fontScale } = useWindowDimensions();
  const compact = width / fontScale < 360;
  const heading = [styles.heading, { color: theme.text }];
  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
      <Text accessibilityRole="header" style={[styles.title, { color: theme.text }]}>Mein Profil</Text>
      <ProfileAvatar theme={theme} xp={session.xp} companion={session.inventory.equipped} />
      <View style={[styles.row, styles.section]}>
        <Text accessibilityRole="header" style={heading}>Meine Abzeichen</Text>
        <FeedbackButton accessibilityRole="button" accessibilityLabel="Alle Abzeichen anzeigen"
          onPress={() => setSelected('all')} style={styles.link} hitSlop={6}>
          <Text style={[styles.summary, { color: theme.accent }]}>Alle ansehen</Text>
          <Icon name="arrow" size={16} color={theme.accent} />
        </FeedbackButton>
      </View>
      <View style={[styles.badges, compact && styles.compact]}>
        {!recent.length && (
          <FeedbackButton accessibilityRole="button" onPress={() => setSelected('all')}
            style={[styles.step, styles.empty, { backgroundColor: theme.surface }]}>
            <Medal kind="quiz" tier={null} size={52} />
            <Text style={[styles.details, styles.detail, { color: theme.muted }]}>
              Schließe eine Quizrunde ab und verdiene dein erstes Abzeichen.
            </Text>
          </FeedbackButton>
        )}
        {recent.map(({ id, tier }) => {
          const { title, color } = medals[id];
          const metal = metals[tier ?? 'locked'];
          return (
            <FeedbackButton key={id} accessibilityRole="button" onPress={() => setSelected(id)}
              accessibilityLabel={`${title}, ${metal.label}, Stufen ansehen`}
              style={[styles.badge, { minWidth: Math.max(84, 84 * fontScale) }]}>
              <CardGradient from={color + '40'} to={theme.surface} radius={17} />
              <Medal kind={id} tier={tier} size={compact ? 54 : 62} />
              <Text style={[styles.label, compact && styles.small, { color: theme.text }]}>{title}</Text>
              <Text style={[styles.stage, { color: metal.mid }]}>{metal.label}</Text>
            </FeedbackButton>
          );
        })}
      </View>
      <Text accessibilityRole="header" style={[heading, styles.targets]}>Nächste Ziele</Text>
      <View style={styles.goals}>
        {goals.map(badge => (
          <Goal key={badge.id} theme={theme} badge={badge} onPress={() => setSelected(badge.id)} />
        ))}
        {!goals.length && <Text style={[styles.name, { color: metals.gold.mid }]}>Alle Abzeichen auf Gold!</Text>}
      </View>
      {selected && (
        <DetailPopup from={accent + '35'} accent={accent} onClose={() => setSelected(null)}>
          {active ? <BadgeDetails badge={active} onOverview={() => setSelected('all')} />
            : <BadgeOverview badges={badges} onSelect={setSelected} />}
        </DetailPopup>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 25 },
  title: { fontFamily: fonts.display, fontSize: 31, lineHeight: 40, letterSpacing: -0.5, marginBottom: 16 },
  section: { marginTop: 23, marginBottom: 16 },
  row: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 4 },
  heading: { fontFamily: fonts.display, fontSize: 22, lineHeight: 31, letterSpacing: -0.35 },
  summary: { fontFamily: fonts.semiBold, fontSize: 14, lineHeight: 25 },
  badges: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  compact: { gap: 6 },
  badge: {
    flexBasis: '30%', flexGrow: 1, paddingVertical: 12, alignItems: 'center',
    borderRadius: 17, borderWidth: 1, borderColor: '#FFFFFF17',
  },
  label: { fontFamily: fonts.display, fontSize: 15, lineHeight: 21, textAlign: 'center', letterSpacing: -0.24, marginTop: 7 },
  link: { flexDirection: 'row', alignItems: 'center', gap: 5, minHeight: 32 },
  back: { flexDirection: 'row', alignItems: 'center', gap: 5, minHeight: 40, alignSelf: 'flex-start' },
  reverse: { transform: [{ rotate: '180deg' }] },
  empty: { width: '100%' },
  overview: { width: '100%', flexDirection: 'row', flexWrap: 'wrap', rowGap: 20, marginTop: 24, marginBottom: 8 },
  overviewMedal: { width: '33.33%', alignItems: 'center' },
  stage: { marginTop: 2, fontFamily: fonts.semiBold, fontSize: 12, lineHeight: 17 },
  small: { fontSize: 13 },
  targets: { marginTop: 24, marginBottom: 13 },
  goals: { gap: 11 },
  goal: {
    flexDirection: 'row', alignItems: 'center', gap: 13, borderRadius: 18, borderWidth: 1,
    borderColor: '#FFFFFF17', paddingLeft: 13, paddingRight: 17, paddingTop: 8, paddingBottom: 14,
  },
  circle: {
    width: 46, height: 46, borderRadius: 23, borderWidth: 1, marginTop: 6,
    justifyContent: 'center', alignItems: 'center',
  },
  popupTitle: { fontFamily: fonts.display, fontSize: 27, color: palettes.dark.text, marginTop: 10 },
  hint: { fontFamily: fonts.medium, fontSize: 15, lineHeight: 22, textAlign: 'center', color: palettes.dark.muted, marginTop: 6 },
  stat: { fontFamily: fonts.semiBold, fontSize: 15, marginTop: 12, textAlign: 'center' },
  steps: { width: '100%', gap: 8, marginTop: 16 },
  step: {
    flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 16, borderWidth: 1,
    borderColor: palettes.dark.cardBorder, backgroundColor: '#101522A6', padding: 12,
  },
  details: { flex: 1 },
  name: { fontFamily: fonts.display, fontSize: 17, lineHeight: 22, letterSpacing: -0.27 },
  count: { fontFamily: fonts.mono, fontSize: 14, lineHeight: 22 },
  detail: { marginTop: 1, fontFamily: fonts.medium, fontSize: 13, lineHeight: 20 },
  track: { height: 5, marginTop: 10, borderRadius: 3, backgroundColor: '#37435B' },
  fill: { height: '100%', borderRadius: 3 },
});
