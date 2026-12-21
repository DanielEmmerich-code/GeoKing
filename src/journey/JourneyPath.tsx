import { Fragment, useEffect, useRef, useState } from 'react';
import { ScrollView, type ScrollViewInstance, StyleSheet, Text, View } from 'react-native';
import { FeedbackButton, Reveal } from '../Feedback';
import { Panorama } from './Panorama';
import Svg, { Circle, Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { paths, type PathId } from '../flags';
import { JourneyIcon, Landmark } from './artwork';
import { fonts, type JourneyTheme } from './theme';

type Props = {
  theme: JourneyTheme;
  continent: PathId;
  completed: number;
  xp: number;
  onChooseContinent: () => void;
  onStart?: (index: number) => void;
};

function ContinentCard({ theme, continent, completed, xp, onChooseContinent }: Omit<Props, 'onStart'>) {
  const path = paths[continent];
  const count = path.missions.length;
  const section = path.sectionFor(completed);
  const difficulty = section === path.sections[0] ? 'Einfach' : section.difficulty;
  return (
    <FeedbackButton accessibilityRole="button" onPress={onChooseContinent}
      accessibilityLabel={`Kontinent wechseln, ${path.title}, ${difficulty}, ${completed} von ${count} Missionen, ${xp} XP`}
      style={({ pressed }) => [styles.card, { backgroundColor: theme.banner }, pressed && styles.pressed]}>
      <View style={styles.shade} pointerEvents="none" aria-hidden>
        <Svg width="100%" height="100%">
          <Defs>
            <LinearGradient id="card" x1="0%" y1="0%" x2="100%" y2="0%">
              <Stop offset="0" stopColor={theme.card} />
              <Stop offset="1" stopColor={theme.banner} />
            </LinearGradient>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#card)" />
        </Svg>
      </View>
      <Panorama art={theme.art} variant="banner" color={theme.banner} />
      <Text style={[styles.eyebrow, { color: theme.accent }]}>{difficulty.toUpperCase()}  ·  +{xp} XP</Text>
      <View style={styles.name}>
        <Text style={[styles.title, { color: theme.text, fontSize: theme.titleSize ?? 31 }]}>{path.title}</Text>
        <JourneyIcon art={theme.art} name="expand" />
      </View>
      <Text style={[styles.count, { color: theme.count }]}>{completed} von {count} Missionen</Text>
      <View style={[styles.track, { backgroundColor: theme.track }]}>
        <View style={[styles.fill, { backgroundColor: theme.accent, width: `${100 * completed / count}%` }]} />
      </View>
      <View style={[styles.outline, { borderColor: theme.cardBorder }]} pointerEvents="none" />
    </FeedbackButton>
  );
}

const referenceWidth = 390;
const spacing = 98;
const steps = 12;
const inset = 77;
const dividerHeight = 84;

// The dots and stops share the same sine curve, sampled 12 times per mission.
function xAt(index: number) {
  return referenceWidth / 2 - 82 * Math.sin(index * Math.PI / 3);
}

type StopProps = Pick<Props, 'theme' | 'completed' | 'onStart'> & {
  index: number;
  position: number;
  scale: number;
};

function MissionStop({ theme, index, position, completed, onStart, scale }: StopProps) {
  const current = !!onStart && index === completed;
  const done = index < completed;
  const label = String(index + 1).padStart(2, '0');
  const size = current ? 94 : 60;
  const left = Math.round(xAt(position)) * scale - size / 2;
  const top = (inset + spacing * position) * scale - size / 2;
  const side = position % 6 < 3 ? { right: 74 } : { left: 74 };
  return (
    <FeedbackButton accessibilityRole="button" disabled={!onStart || index > completed}
      accessibilityLabel={`Mission ${index + 1}, ${current ? 'verfügbar' : done ? 'wiederholen' : 'gesperrt'}`}
      accessibilityState={{ disabled: !onStart || index > completed }}
      onPress={() => onStart?.(index)}
      style={({ pressed }) => [styles.stop, {
        left, top, width: size, height: size, backgroundColor: current ? theme.banner : theme.background,
      }, pressed && styles.pressed]}>
      {current ? (
        <Reveal pop style={[styles.activeRing, { borderColor: theme.accent }]}>
          <View style={[styles.active, { backgroundColor: theme.accent }]}>
            <Text maxFontSizeMultiplier={1.5} style={[styles.activeNumber, { color: theme.background }]}>{label}</Text>
          </View>
        </Reveal>
      ) : (
        <>
          <View style={[styles.ring, { borderColor: done ? theme.doneRing : theme.lockRing }]}>
            <View style={[styles.inner, { backgroundColor: done ? theme.done : theme.lock }]}>
              <JourneyIcon art={theme.art} name={done ? 'done' : 'lock'} />
            </View>
          </View>
          <Text maxFontSizeMultiplier={1.5} style={[styles.number, side, { color: theme.muted }]}>{label}</Text>
        </>
      )}
    </FeedbackButton>
  );
}

type SectionProps = Pick<Props, 'theme' | 'completed' | 'onStart'> & {
  first: number;
  count: number;
  continues: boolean;
  scale: number;
};

function PathSection({ theme, first, count, continues, scale, completed, onStart }: SectionProps) {
  const height = 2 * inset + (count - 1) * spacing;
  const dotCount = (count - 1) * steps + (continues ? 7 : 0);
  return (
    <View style={{ height: height * scale }}>
      <Svg width={referenceWidth * scale} height={height * scale} viewBox={`0 0 ${referenceWidth} ${height}`} aria-hidden>
        {Array.from({ length: dotCount }, (_, i) => {
          const position = (i + 1) / steps;
          const done = first + position < completed;
          return <Circle key={i} cx={xAt(position)} cy={inset + position * spacing} r={1.8}
            fill={done ? theme.accent : theme.trail} opacity={done ? 0.95 : 0.85} />;
        })}
      </Svg>
      {Array.from({ length: count }, (_, position) => (
        <Fragment key={position}>
          {position % 6 === 0 && theme.art.landmarks.map((art, i) => (
            position + (i === 0 ? 1 : 3) < count &&
              <Landmark key={i} art={art} scale={scale} top={(inset + position * spacing) * scale} />
          ))}
          <MissionStop theme={theme} index={first + position} position={position} scale={scale}
            completed={completed} onStart={onStart} />
        </Fragment>
      ))}
    </View>
  );
}

export function JourneyPath(props: Props) {
  const { continent, completed, theme, onStart } = props;
  const { sections, missions } = paths[continent];
  const groups = sections.map(section => ({
    difficulty: section.difficulty, count: section.missions.length,
  }));
  // Keep the five-stop preview continuous until a short first stage is cleared.
  if (groups.length > 1 && groups[0].count < 5 && completed < groups[0].count) {
    groups[0].count += groups[1].count;
    groups.splice(1, 1);
  }
  const [viewport, setViewport] = useState({ width: referenceWidth, height: 0 });
  const [activeY, setActiveY] = useState<number>();
  const scale = viewport.width / referenceWidth;
  const scroll = useRef<ScrollViewInstance>(null);
  const positioned = useRef(false);
  useEffect(() => {
    if (positioned.current || !viewport.height || activeY === undefined) return;
    if (activeY + 47 > viewport.height) {
      scroll.current?.scrollTo({ y: activeY - viewport.height / 2, animated: false });
    }
    positioned.current = true;
  }, [activeY, viewport]);
  let first = 0;
  return (
    <ScrollView ref={scroll} showsVerticalScrollIndicator={false} style={styles.scroll}
      onLayout={({ nativeEvent: { layout } }) => {
        if (layout.width && layout.height) setViewport(layout);
      }}>
      <ContinentCard {...props} />
      {viewport.height > 0 && groups.map(({ difficulty, count }, index) => {
        const start = first;
        first += count;
        return (
          <Fragment key={difficulty}>
            {index > 0 && (
              <View style={[styles.divider, { backgroundColor: theme.banner }]}>
                <Text style={[styles.eyebrow, { color: theme.accent }]}>MISSIONEN {start + 1}–{start + count}</Text>
                <Text accessibilityRole="header" style={[styles.section, { color: theme.text }]}>
                  {paths[continent].title} · {difficulty}
                </Text>
                <Text style={[styles.detail, { color: theme.muted }]}>
                  {completed < start
                    ? `Lerne ${count} neue Flaggen kennen.`
                    : `${Math.min(completed - start, count)} von ${count} Missionen abgeschlossen`}
                </Text>
              </View>
            )}
            <View onLayout={completed >= start && completed < first ? ({ nativeEvent: { layout } }) => {
              setActiveY(layout.y + (inset + (completed - start) * spacing) * scale);
            } : undefined}>
              <PathSection theme={theme} first={start} count={count} continues={index < groups.length - 1}
                scale={scale} completed={completed} onStart={onStart} />
            </View>
          </Fragment>
        );
      })}
      {completed === missions.length && (
        <Text style={[styles.finish, { color: theme.doneRing }]}>Alle {missions.length} Missionen abgeschlossen!</Text>
      )}
    </ScrollView>
  );
}

const centered = { alignItems: 'center', justifyContent: 'center', borderRadius: 48 } as const;
const styles = StyleSheet.create({
  scroll: { flex: 1, marginBottom: 18 },
  card: {
    marginHorizontal: 17, marginTop: 16, minHeight: 148, paddingTop: 17, paddingBottom: 22,
    borderRadius: 21, boxShadow: '0 5px 9px #03051047',
  },
  outline: { ...StyleSheet.absoluteFill, borderWidth: 1, borderRadius: 21 },
  shade: { position: 'absolute', left: 0, top: 0, bottom: 0, width: '50%', borderTopLeftRadius: 21, borderBottomLeftRadius: 21, overflow: 'hidden' },
  eyebrow: { marginLeft: 18, fontFamily: fonts.mono, fontSize: 12, lineHeight: 16 },
  name: { flexDirection: 'row', alignItems: 'center', marginLeft: 17, marginTop: 8, gap: 8 },
  title: { fontFamily: fonts.display, lineHeight: 40, flexShrink: 1 },
  count: { marginLeft: 19, marginTop: 8, fontFamily: fonts.display, fontSize: 15, lineHeight: 20 },
  track: { marginLeft: 19, marginTop: 11, height: 6, width: '46.35%', borderRadius: 3 },
  fill: { height: 6, borderRadius: 3 },
  stop: { ...centered, position: 'absolute' },
  activeRing: { ...centered, width: 92, height: 92, borderWidth: 1.5 },
  active: { ...centered, width: 70, height: 70 },
  activeNumber: { fontFamily: fonts.display, fontSize: 25, lineHeight: 32 },
  ring: { ...centered, width: 60, height: 60, borderWidth: 2 },
  inner: { ...centered, width: 48, height: 48 },
  number: { position: 'absolute', fontFamily: fonts.mono, fontSize: 13, lineHeight: 17 },
  divider: { marginHorizontal: 17, borderRadius: 21, paddingVertical: 16, minHeight: dividerHeight, justifyContent: 'center', gap: 4 },
  detail: { fontFamily: fonts.display, fontSize: 15, marginHorizontal: 18 },
  section: { fontFamily: fonts.display, fontSize: 24, marginHorizontal: 18 },
  finish: { textAlign: 'center', fontFamily: fonts.display, fontSize: 18, padding: 16 },
  pressed: { opacity: 0.8 },
});
