import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { colors, pathColors } from './theme';
import { paths, type PathId } from './flags';
import { Icon } from './Icon';

const mapWidth = 340;
const spacing = 92;

function buildMap(first: number, count: number) {
  const mapHeight = 108 + (count - 1) * spacing;
  const stops = Array.from({ length: count }, (_, i) => ({
    index: first + i,
    x: 170 - 78 * Math.sin(i * Math.PI / 3),
    y: 52 + spacing * i,
  }));
  const trail = stops.map(({ x, y }, i) => {
    if (!i) return `M${x} ${y}`;
    const mid = y - spacing / 2;
    return `C${stops[i - 1].x} ${mid} ${x} ${mid} ${x} ${y}`;
  }).join(' ');
  return { mapHeight, stops, trail };
}

function buildPathMaps(continent: PathId) {
  let offset = 0;
  return paths[continent].sections.map((section, index) => {
    const first = offset;
    const count = section.missions.length;
    offset += count;
    const color = index === 1 ? colors.medium : colors.hard;
    return { section, first, count, color, map: buildMap(first, count) };
  });
}

const maps = {
  europe: buildPathMaps('europe'),
  asia: buildPathMaps('asia'),
  africa: buildPathMaps('africa'),
  northAmerica: buildPathMaps('northAmerica'),
  southAmerica: buildPathMaps('southAmerica'),
  oceania: buildPathMaps('oceania'),
};

function Pyramids() {
  return (
    <G transform="translate(210 76)">
      <Circle cx="85" cy="33" r="20" fill="#FFD47A" />
      <Ellipse cx="60" cy="106" rx="58" ry="10" fill="#F8E3C1" />
      <Path d="M47 98 82 48 116 98Z" fill="#F5BA68" />
      <Path d="M82 48 116 98H94Z" fill="#C77642" />
      <Path d="M4 104 49 30 95 104Z" fill="#FFD486" />
      <Path d="M49 30 95 104H62Z" fill="#DC8847" />
      <Path d="M27 86h12m4-18h7m-6 28h10" stroke="#ECAE57" strokeWidth="4" strokeLinecap="round" />
      <Path d="M99 109q-6-15 0-33" stroke="#935235" strokeWidth="5" strokeLinecap="round" fill="none" />
      <Path d="M99 77Q88 62 76 80q12-4 20 0-11 0-12 12 7-8 15-12 8 3 12 12 3-10-7-15 9-4 17 1-10-17-22-1Z" fill="#228570" />
    </G>
  );
}

function GoldenGate() {
  return (
    <G transform="translate(210 76)">
      <Circle cx="68" cy="33" r="20" fill="#FFD47A" />
      <Path d="M2 91V68Q18 49 43 78Q80 48 116 72V91Z" fill="#BCE4DA" />
      <Rect x="2" y="88" width="116" height="19" rx="9" fill="#90D1EA" />
      <Path d="M4 61Q16 53 29 20Q59 99 89 20Q101 51 115 61" stroke="#DC5439" strokeWidth="4" fill="none" />
      <Path d="M15 49V72M44 50V72M59 60V72M74 50V72M103 49V72" stroke="#DC5439" strokeWidth="2" />
      {[29, 89].map(x => (
        <G key={x} transform={`translate(${x} 0)`}>
          <Path d="M-5 94V17M5 94V17M-5 24H5M-5 40H5M-5 56H5" stroke="#C9432D" strokeWidth="5" strokeLinecap="round" />
          <Rect x="-10" y="89" width="20" height="6" rx="2" fill="#536B99" />
        </G>
      ))}
      <Path d="M3 73H115" stroke="#F16A48" strokeWidth="7" strokeLinecap="round" />
      <Path d="M10 100h21m18-5h12m8 6h27" stroke="white" strokeWidth="3" strokeLinecap="round" />
    </G>
  );
}

function Rio() {
  return (
    <G transform="translate(210 76)">
      <Circle cx="85" cy="33" r="20" fill="#FFD47A" />
      <Path d="M4 99Q20 40 56 84Q99 45 116 99Z" fill="#8FD5B5" />
      <Path d="M22 100Q43 89 46 64H69Q72 84 99 100Z" fill="#348865" />
      <Path d="M47 64H68L80 96 62 83Z" fill="#206856" />
      <Rect x="42" y="58" width="31" height="8" rx="2" fill="#6985A1" />
      <Circle cx="57" cy="17" r="7" fill="#B5C9DB" />
      <Path d="M18 25H97V31L66 37 70 58H44L48 37 18 31Z" fill="#B5C9DB" />
      <Path d="M57 25H97V31L66 37 70 58H60Z" fill="#859FBD" />
      <Rect x="3" y="97" width="114" height="14" rx="7" fill="#83D3E5" />
      <Path d="M17 104h14m14 0h8m19 0h25" stroke="white" strokeWidth="3" strokeLinecap="round" />
    </G>
  );
}

function SydneyOperaHouse() {
  return (
    <G transform="translate(210 76)">
      <Circle cx="89" cy="34" r="18" fill="#FFB578" />
      <Path d="M3 89Q16 62 46 81Q89 55 117 86V92H3Z" fill="#81CCBE" />
      <Path d="M31 80Q29 62 5 46Q39 42 57 80Z" fill="#D1E4F3" stroke="#90ADCB" strokeWidth="2" />
      <Path d="M51 80Q52 53 24 19Q76 26 81 80Z" fill="#FFF9E8" stroke="#90ADCB" strokeWidth="2" />
      <Path d="M24 19Q65 49 67 80H51Q52 53 24 19Z" fill="#BDD5E8" />
      <Path d="M66 80Q74 50 114 44Q94 59 92 80Z" fill="#FFF9E8" stroke="#90ADCB" strokeWidth="2" />
      <Path d="M66 80Q77 57 114 44Q83 63 81 80Z" fill="#BDD5E8" />
      <Rect x="20" y="79" width="82" height="10" rx="2" fill="#986344" />
      <Rect x="12" y="86" width="97" height="8" rx="3" fill="#E9A968" />
      <Rect x="1" y="93" width="118" height="18" rx="9" fill="#57C1DC" />
      <Path d="M14 101h16m12 4h23m12-6h23" stroke="white" strokeWidth="3" strokeLinecap="round" />
    </G>
  );
}

const landmarks = {
  europe: Paris, asia: Pagoda, africa: Pyramids, northAmerica: GoldenGate,
  southAmerica: Rio, oceania: SydneyOperaHouse,
};

function Pagoda() {
  return (
    <G transform="translate(210 76)">
      <Circle cx="88" cy="33" r="20" fill="#FFB58F" />
      <Path d="M4 104Q18 53 53 91Q85 51 115 104Z" fill="#BCE4DA" />
      <Ellipse cx="60" cy="109" rx="56" ry="8" fill="#DCEBE9" />
      <Path d="M58 10V28" stroke={colors.asia} strokeWidth="4" strokeLinecap="round" />
      {[0, 1, 2].map(i => (
        <G key={i} transform={`translate(58 ${24 + 24 * i}) scale(${0.74 + i * 0.13})`}>
          <Rect x="-25" y="12" width="50" height="25" fill="#E87554" />
          <Rect x="-9" y="18" width="18" height="19" fill="#FFE3A0" />
          <Path d="M-42 9Q-19 10 0-7Q19 10 42 9L34 17H-34Z" fill={colors.asia} />
        </G>
      ))}
    </G>
  );
}

function Paris() {
  return (
    <G transform="translate(210 76)">
      <Ellipse cx="60" cy="111" rx="56" ry="8" fill="#DCEBE9" />
      <Path fill="#DDE7F7" d="M7 101V78h10V67h12v17h53V72h16v13h10v16Z" />
      <Path fill="#8298C1" d="M57 9h6q1 65 29 99H75q-15-30-30 0H28Q56 74 57 9Z" />
      <Path fill={colors.background} d="M60 42 53 75h14Z" />
      <Path d="M60 2v10M50 53h20M39 81h42M28 108h17m30 0h17" stroke="#536B99" strokeWidth="5" strokeLinecap="round" />
      {[14, 100].map(x => (
        <G key={x} transform={`translate(${x} 94)`}>
          <Ellipse rx="11" ry="16" fill="#48BF9D" />
          <Path d="M0 2v14" stroke="#237767" strokeWidth="4" strokeLinecap="round" />
        </G>
      ))}
      <Path d="M84 26q5-2 8 4 3-6 8-4M23 41q4-1 6 3 2-4 6-3" stroke="#A8B9D7" strokeWidth="3" fill="none" strokeLinecap="round" />
    </G>
  );
}

function Balloon() {
  return (
    <G transform="translate(65 366)">
      <Path d="M-56 10q0-9 10-9 8-18 20 0 11 0 11 9ZM9 36q0-9 10-9 10-22 24 0 12 0 12 9Z" fill="#DDE7F7" />
      <Path d="M-10 23l4 14H6l4-14" stroke={colors.muted} strokeWidth="2" fill="none" />
      <Rect x="-8" y="34" width="16" height="11" rx="3" fill="#C67E42" />
      <Path fill="#FF835F" d="M-10 25Q-32 5-32-11a32 32 0 0 1 64 0Q32 5 10 25Z" />
      <Path fill="#FFE6B3" d="M-5 25C-19-2-19-32 0-43 19-32 19-2 5 25Z" />
      <Rect x="-12" y="22" width="24" height="6" rx="3" fill="#DC5439" />
    </G>
  );
}

function Stop({ x, y, index, completed }: { x: number; y: number; index: number; completed: number }) {
  const current = index === completed;
  const done = index < completed;
  const face = current ? colors.primary : done ? '#168566' : '#E3E9F4';
  const edge = current ? colors.primaryShadow : done ? colors.success : '#C1CDE1';
  return (
    <G transform={`translate(${x} ${y})`}>
      {current && <Circle cy="3" r="44" stroke="#B6C5FF" strokeWidth="5" fill={colors.surface} />}
      <Ellipse cy="7" rx="34" ry="30" fill={edge} />
      <Ellipse rx="34" ry="30" fill={face} />
      <Path d="M-24-9Q-14-26 8-22" fill="none" stroke="white" opacity={0.4} strokeWidth="4" strokeLinecap="round" />
      {done ? (
        <Path d="M-12 0l8 8 17-17" stroke="white" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      ) : current ? (
        <Path d="M0-16 5-6 17-4 8 4 10 15 0 10-10 15-8 4-17-4-5-6Z" fill={colors.reward} stroke={colors.reward} strokeWidth="3" strokeLinejoin="round" />
      ) : (
        <G>
          <Path d="M-7 0v-6a7 7 0 1 1 14 0v6" stroke={colors.muted} strokeWidth="4" fill="none" />
          <Rect x="-11" y="-3" width="22" height="17" rx="4" fill={colors.muted} />
          <Circle cy="5" r="2.5" fill="white" />
        </G>
      )}
    </G>
  );
}

type PathProps = { continent: PathId; completed: number; xp: number; onStart: (index: number) => void };

export function MissionPath({
  continent, completed, xp, onStart, onChooseContinent,
}: PathProps & { onChooseContinent: () => void }) {
  const { width, fontScale } = useWindowDimensions();
  const showPeaks = width / fontScale >= 320 && fontScale <= 1.5;
  const longTitle = continent === 'northAmerica' || continent === 'southAmerica';
  const peakWidth = longTitle && width / fontScale < 380 ? '30%' : '46%';
  const path = paths[continent];
  const current = path.sectionFor(completed);
  const missionCount = path.missions.length;
  const { accent, shadow, ridge, peak } = pathColors[continent];
  return (
    <View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Kontinent wechseln, ${path.title}, ${current.difficulty}, ${completed} von ${missionCount} Missionen, ${xp} XP`}
        onPress={onChooseContinent}
        style={({ pressed }) => [
          styles.banner, { backgroundColor: accent, borderColor: shadow },
          pressed && { opacity: 0.9 },
        ]}
      >
        {showPeaks && (
          <Svg pointerEvents="none" style={styles.peaks} width={peakWidth} height="100%" viewBox="0 0 160 110" preserveAspectRatio="xMaxYMax meet" aria-hidden>
            <Path d="M0 110 63 42l44 68Z" fill={ridge} />
            <Path d="M63 42 48 69l15-6 12 8Z" fill="#DCE6FF" />
            <Path d="M105 34V8" stroke="white" strokeWidth="3" />
            <Path d="M106 7h30l-7 8 7 8h-30Z" fill={colors.reward} />
            <Path d="M38 110 105 30l62 80Z" fill={shadow} />
            <Path d="M105 30 81 59l16-4 9 10 8-9 15 5Z" fill="white" />
            <Path d="M105 66 78 110h67Z" fill={peak} />
          </Svg>
        )}
        <Text style={styles.section}>{current.difficulty.toUpperCase()} · {xp} XP</Text>
        <View style={styles.bannerTitle}>
          <Text style={[styles.title, { flexShrink: 1 }]}>{path.title}</Text>
          <Icon name="down" color={colors.surface} size={24} />
        </View>
        <Text style={styles.count}>{completed} von {missionCount} Missionen</Text>
        <View style={[styles.track, { backgroundColor: shadow }, showPeaks && { width: '52%' }]}>
          <View style={[styles.fill, { width: `${100 * completed / missionCount}%` }]} />
        </View>
      </Pressable>
      {completed < missionCount ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => onStart(completed)}
          style={({ pressed }) => [styles.start, pressed && styles.pressed]}
        >
          <Text style={styles.startText}>Mission {completed + 1} starten</Text>
        </Pressable>
      ) : (
        <Text style={styles.finish}>Alle {missionCount} Missionen abgeschlossen!</Text>
      )}
      {maps[continent].map(({ first, count, section, color, map }) => (
        <View key={first}>
          {first === 0 ? (
            <Text accessibilityRole="header" style={styles.easy}>
              {path.title} · {section.difficulty} · Missionen 1–{count}
            </Text>
          ) : (
            <View style={[styles.divider, { backgroundColor: color }]}>
              <Text style={styles.section}>MISSIONEN {first + 1}–{first + count}</Text>
              <Text accessibilityRole="header" style={styles.title}>{path.title} · {section.difficulty}</Text>
              <Text style={styles.count}>
                {completed < first
                  ? `Lerne ${count} neue Flaggen kennen.`
                  : `${Math.min(completed - first, count)} von ${count} Missionen abgeschlossen`}
              </Text>
            </View>
          )}
          <SectionMap map={map} continent={continent} completed={completed} onStart={onStart} />
        </View>
      ))}
    </View>
  );
}

type MapProps = Omit<PathProps, 'xp'> & { map: ReturnType<typeof buildMap> };

function SectionMap({ map: { mapHeight, stops, trail }, continent, completed, onStart }: MapProps) {
  const Landmark = landmarks[continent];
  return (
    <View style={[styles.map, { aspectRatio: mapWidth / mapHeight }]}>
      <Svg width="100%" height="100%" viewBox={`0 0 ${mapWidth} ${mapHeight}`} aria-hidden>
        <Path d={trail}
          stroke="#C9D4E8" strokeWidth="8" strokeDasharray="4 14" strokeLinecap="round" fill="none" />
        {stops.map(({ y }, i) => i % 6 === 0 && i + 2 < stops.length && (
          <G key={y} transform={`translate(0 ${i * spacing})`}>
            <Landmark />
            {i + 4 < stops.length && <Balloon />}
          </G>
        ))}
        {stops.map(stop => <Stop key={stop.index} {...stop} completed={completed} />)}
      </Svg>
      {stops.map(({ x, y, index }, i) => (
        <Pressable
          key={index}
          accessibilityRole="button"
          accessibilityLabel={`Mission ${index + 1}, ${index < completed ? 'wiederholen' : index === completed ? 'verfügbar' : 'gesperrt'}`}
          disabled={index > completed}
          accessibilityState={{ disabled: index > completed }}
          onPress={() => onStart(index)}
          style={({ pressed }) => [
            styles.stop,
            { left: `${100 * (x - 44) / mapWidth}%`, top: `${100 * (y - 41) / mapHeight}%`, height: `${8800 / mapHeight}%` },
            pressed && styles.pressed,
          ]}
        >
          <Text style={[styles.number, i % 6 < 3 ? { right: '105%' } : { left: '105%' }]}>
            {index + 1}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    overflow: 'hidden', borderRadius: 16, padding: 16, borderBottomWidth: 4, gap: 4,
  },
  peaks: { position: 'absolute', right: 0, bottom: 0 },
  bannerTitle: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  section: { fontSize: 13, fontWeight: '700', letterSpacing: 1, color: colors.surface },
  title: { fontSize: 28, fontWeight: '700', color: colors.surface },
  count: { fontSize: 15, color: colors.surface },
  track: { height: 8, marginTop: 4, borderRadius: 4 },
  fill: { height: 8, backgroundColor: colors.reward, borderRadius: 4 },
  easy: { fontSize: 15, fontWeight: '600', textAlign: 'center', color: colors.muted, marginVertical: 8 },
  divider: { marginVertical: 16, padding: 16, gap: 4, borderRadius: 16 },
  map: { alignSelf: 'center', width: '100%', maxWidth: 380 },
  stop: {
    position: 'absolute', width: `${8800 / mapWidth}%`,
    borderRadius: 52, justifyContent: 'center',
  },
  number: { position: 'absolute', width: 36, textAlign: 'center', fontSize: 15, fontWeight: '600', color: colors.muted },
  start: {
    marginVertical: 12, padding: 12, minHeight: 48, alignItems: 'center', justifyContent: 'center',
    backgroundColor: colors.primarySoft, borderRadius: 12,
  },
  startText: { color: colors.text, fontSize: 17, fontWeight: '600' },
  finish: { color: colors.success, textAlign: 'center', marginVertical: 16, fontSize: 17, fontWeight: '700' },
  pressed: { opacity: 0.7, backgroundColor: '#4361EE16' },
});
