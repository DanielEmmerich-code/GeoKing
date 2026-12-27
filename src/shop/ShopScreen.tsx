import { useRef, useState } from 'react';
import { ScrollView, type ScrollViewInstance, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { FeedbackButton, Reveal } from '../Feedback';
import { DetailPopup } from '../PlayerStatus';
import { CardGradient } from '../ProfileArtwork';
import { PixelAvatar } from '../avatar/PixelAvatar';
import { useAvatar } from '../avatar/useAvatar';
import { JourneyIcon } from '../journey/artwork';
import { fonts, palettes, statusColors, type JourneyTheme } from '../journey/theme';
import { coinsPerMission, maxHearts, type Session } from '../quiz';
import { Companion } from './Companion';
import { companionIds, companions, packIds, packs, type CompanionId, type PackId, type ShopAction } from './catalog';
import type { Billing } from './useBilling';

const dark = palettes.dark;
const sections = { avatar: 'Avatar', gold: 'Gold', hearts: 'Herzen' };
type Section = keyof typeof sections;
type Props = {
  session: Session;
  theme: JourneyTheme;
  onAction: (action: Exclude<ShopAction, { type: 'creditPurchase' }>) => void;
  storageError: boolean;
  billing: Billing;
};

export function ShopScreen(props: Props) {
  const { theme, session, billing } = props;
  const [section, setSection] = useState<Section>('avatar');
  const list = useRef<ScrollViewInstance>(null);
  return (
    <View style={{ flex: 1 }}>
      <View style={s.top}>
        <View style={s.heading}>
          <Text accessibilityRole="header" style={s.title}>Shop</Text>
          <View style={s.purse}>
            <JourneyIcon art={theme.art} name="coins" size={23} />
            <Text style={s.gold}>{session.coins.toLocaleString('de-DE')} Gold</Text>
          </View>
        </View>
        <View accessibilityRole="tablist" style={s.tabs}>
          {(Object.keys(sections) as Section[]).map(id => (
            <FeedbackButton key={id} accessibilityRole="tab" accessibilityState={{ selected: section === id }}
              onPress={() => setSection(id)} style={[s.tab, section === id && s.selected]}>
              <Text style={[s.action, { color: section === id ? theme.accent : dark.muted }]}>{sections[id]}</Text>
            </FeedbackButton>
          ))}
        </View>
      </View>
      <ScrollView ref={list} key={section} showsVerticalScrollIndicator={false} contentContainerStyle={s.list}>
        {!!billing.notice && <Text accessibilityLiveRegion="polite" style={s.note}>{billing.notice}</Text>}
        {section === 'avatar'
          ? <Wardrobe {...props} showPreview={() => list.current?.scrollTo({ y: 0 })} />
          : <PackList {...props} section={section} />}
      </ScrollView>
    </View>
  );
}

function Wardrobe({ session, theme, onAction, storageError, showPreview }: Props & { showPreview: () => void }) {
  const { saved, ready, error } = useAvatar();
  const { owned, equipped } = session.inventory;
  const [id, select] = useState<CompanionId>(equipped ?? 'fox');
  const [confirm, setConfirm] = useState(false);
  const { width } = useWindowDimensions();
  const size = Math.min(166, Math.round(width * 0.4));
  const item = companions[id];
  const active = equipped === id;
  const mine = owned.includes(id);
  const missing = item.cost - session.coins;
  const disabled = storageError || !ready || !!error || (!mine && missing > 0);
  const label = active ? 'Ablegen' : mine ? 'Ausrüsten' : missing > 0 ? `Noch ${missing} Gold` : 'Kaufen';
  return (
    <>
      <View style={[s.hero, { borderColor: item.color + '55' }]}>
        <CardGradient radius={21} from={item.color + '43'} to={dark.surface} />
        <View style={s.info}>
          <Text style={[s.tag, { color: item.color }]}>{active ? 'AUSGERÜSTET' : 'VORSCHAU'}</Text>
          <Text style={s.name}>{item.name}</Text>
          <Text style={s.note}>{mine ? 'In deiner Sammlung' : item.cost + ' Gold'}</Text>
          <FeedbackButton accessibilityRole="button" disabled={disabled} accessibilityState={{ disabled }}
            style={[s.button, { backgroundColor: disabled ? dark.divider : item.color }]}
            onPress={() => mine ? onAction({ type: 'equip', id: active ? null : id }) : setConfirm(true)}>
            <Text style={[s.action, { color: disabled ? dark.muted : dark.background }]}>{label}</Text>
          </FeedbackButton>
        </View>
        <Reveal key={id} pop style={{ alignSelf: 'flex-end' }}>
          <PixelAvatar cutout size={size} config={saved} companion={id} />
        </Reveal>
      </View>
      {!!error && <Text accessibilityRole="alert" style={s.note}>{error}</Text>}
      <View style={s.heading}>
        <Text style={s.headingText}>Reisebegleiter</Text>
        <Text style={s.note}>{owned.length} von {companionIds.length}</Text>
      </View>
      <View style={s.grid}>
        {companionIds.map(key => {
          const pet = companions[key];
          const unlocked = owned.includes(key);
          const price = unlocked ? (equipped === key ? 'Aktiv' : 'Gekauft') : pet.cost + ' Gold';
          return (
            <FeedbackButton key={key} accessibilityRole="button" accessibilityState={{ selected: key === id }}
              accessibilityLabel={pet.name + ', ' + price} onPress={() => { select(key); showPreview(); }}
              style={[s.tile, { borderColor: key === id ? pet.color : dark.divider, width: width < 360 ? '48%' : '31.5%' }]}>
              <CardGradient from={pet.color + (key === id ? '3D' : '19')} to={dark.surface} radius={15} />
              <Companion id={key} size={68} />
              <Text style={s.tileName}>{pet.name}</Text>
              <View style={s.row}>
                {!unlocked && <JourneyIcon name="coins" art={theme.art} size={16} />}
                <Text style={[s.cost, unlocked && { color: dark.doneRing }]}>{unlocked ? price : pet.cost}</Text>
              </View>
            </FeedbackButton>
          );
        })}
      </View>
      <Text style={s.note}>Du verdienst {coinsPerMission} Goldmünzen pro Mission. Deine Begleiter kannst du jederzeit wechseln.</Text>
      {confirm && (
        <DetailPopup from={dark.card} accent={theme.accent} onClose={() => setConfirm(false)}>
          <Companion id={id} size={98} />
          <Text style={s.name}>{item.name} kaufen?</Text>
          <Text style={[s.note, { marginVertical: 14 }]}>Danach bleiben dir {session.coins - item.cost} Gold.</Text>
          <FeedbackButton accessibilityRole="button" disabled={disabled || mine} style={[s.button, { backgroundColor: item.color, width: '100%' }]}
            onPress={() => { onAction({ type: 'buyCompanion', id }); setConfirm(false); }}>
            <Text style={s.action}>Für {item.cost} Gold kaufen</Text>
          </FeedbackButton>
        </DetailPopup>
      )}
    </>
  );
}

function PackList({ section, theme, session, onAction, storageError, billing }: Props & { section: 'gold' | 'hearts' }) {
  const [selection, select] = useState<PackId | null>(null);
  const hearts = section === 'hearts';
  const icon = hearts ? 'hearts' : 'coins';
  const accent = statusColors[icon];
  const products = packIds.filter(id => packs[id].kind === section);
  const reserve = session.inventory.reserve;
  function title(id: PackId) {
    const { amount } = packs[id];
    return amount.toLocaleString('de-DE') + (hearts ? (amount === 1 ? ' Herz' : ' Herzen') : ' Gold');
  }
  return (
    <>
      <View style={[s.summary, { borderColor: accent + '4D' }]}>
        <CardGradient from={hearts ? '#46293F' : '#44352A'} to={dark.surface} radius={20} />
        <JourneyIcon art={theme.art} name={icon} size={58} />
        <View style={{ flex: 1, gap: 5 }}>
          <Text style={s.headingText}>{hearts ? `${session.hearts} von ${maxHearts} Herzen` : 'Goldmünzen'}</Text>
          <Text style={s.note}>{hearts ? `${reserve} im Vorrat. Überzählige Herzen bleiben dort für später.` :
            'Mit Gold schaltest du Begleiter für deinen Avatar frei.'}</Text>
        </View>
      </View>
      {hearts && reserve > 0 && session.hearts < maxHearts && (
        <FeedbackButton accessibilityRole="button" disabled={storageError} style={[s.button, { backgroundColor: accent }]}
          onPress={() => onAction({ type: 'useHeart', now: Date.now() })}>
          <Text style={s.action}>1 Herz aus dem Vorrat einsetzen</Text>
        </FeedbackButton>
      )}
      <Text style={s.headingText}>Mit Echtgeld kaufen</Text>
      {products.map(id => {
        const price = billing.prices[id];
        const disabled = !!billing.busy || !price || !!billing.unavailable || billing.loading;
        return (
          <FeedbackButton key={id} accessibilityRole="button" disabled={disabled} accessibilityState={{ disabled }}
            style={s.pack} onPress={() => select(id)}>
            <JourneyIcon art={theme.art} name={icon} size={26} />
            <Text style={[s.packTitle, { flex: 1 }]}>{title(id)}</Text>
            <View style={[s.price, !!price && !disabled && { backgroundColor: accent }]}>
              <Text style={[s.cost, { color: disabled ? dark.muted : dark.background }]}>
                {billing.loading || billing.busy === id ? 'Lädt …' : price ?? 'Nicht verfügbar'}
              </Text>
            </View>
          </FeedbackButton>
        );
      })}
      <Text style={s.note}>{billing.unavailable || 'Einmalkäufe für dieses Gerät. Dein Guthaben ist nur lokal gespeichert.'}</Text>
      {!billing.unavailable && !billing.busy && !billing.loading && (
        <FeedbackButton accessibilityRole="button" style={s.button} onPress={billing.retry}>
          <Text style={[s.action, { color: theme.accent }]}>Store und offene Käufe prüfen</Text>
        </FeedbackButton>
      )}
      {selection && billing.prices[selection] && (
        <DetailPopup from={dark.card} accent={theme.accent} onClose={() => select(null)}>
          <JourneyIcon art={theme.art} name={icon} size={60} />
          <Text style={s.name}>{title(selection)}</Text>
          <Text style={[s.note, { marginVertical: 14 }]}>Einmaliger Echtgeldkauf. Die Gutschrift gilt nur für den Spielstand auf diesem Gerät.</Text>
          <FeedbackButton accessibilityRole="button" disabled={!!billing.busy || !!billing.unavailable}
            style={[s.button, { backgroundColor: accent, width: '100%' }]}
            onPress={() => { billing.buy(selection); select(null); }}>
            <Text style={s.action}>Für {billing.prices[selection]} kaufen</Text>
          </FeedbackButton>
        </DetailPopup>
      )}
    </>
  );
}

const s = StyleSheet.create({
  top: { paddingHorizontal: 18, paddingTop: 12, gap: 16, paddingBottom: 8 },
  title: { color: dark.text, fontSize: 30, fontFamily: fonts.display },
  heading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 4 },
  purse: { flexDirection: 'row', gap: 7, alignItems: 'center', backgroundColor: '#352F2B', borderColor: '#FFD27544', borderWidth: 1, borderRadius: 18, paddingVertical: 6, paddingHorizontal: 12 },
  gold: { fontFamily: fonts.display, fontSize: 16, color: statusColors.coins },
  tabs: { flexDirection: 'row', padding: 4, backgroundColor: dark.surface, borderRadius: 16 },
  tab: { flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 12 },
  selected: { backgroundColor: '#303A53' },
  list: { paddingHorizontal: 18, paddingTop: 10, paddingBottom: 28, gap: 16 },
  hero: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 22, overflow: 'hidden', minHeight: 174 },
  info: { flex: 1, paddingLeft: 16, paddingVertical: 16, gap: 5 },
  tag: { fontFamily: fonts.mono, fontSize: 11, letterSpacing: 1 },
  name: { fontFamily: fonts.display, color: dark.text, fontSize: 22 },
  note: { color: dark.muted, fontFamily: fonts.medium, fontSize: 13, lineHeight: 19 },
  button: { minHeight: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 13, marginTop: 6, paddingHorizontal: 6 },
  action: { fontFamily: fonts.display, textAlign: 'center', fontSize: 15, color: dark.background },
  headingText: { fontFamily: fonts.display, color: dark.text, fontSize: 21 },
  grid: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', rowGap: 10 },
  tile: { borderWidth: 1.5, borderRadius: 17, alignItems: 'center', paddingVertical: 10, gap: 4, backgroundColor: dark.surface },
  tileName: { fontFamily: fonts.display, color: dark.text, fontSize: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  cost: { fontFamily: fonts.status, color: statusColors.coins, fontSize: 13 },
  summary: { borderRadius: 21, borderWidth: 1, flexDirection: 'row', gap: 16, alignItems: 'center', padding: 18 },
  pack: { backgroundColor: dark.surface, borderColor: dark.divider, borderWidth: 1, borderRadius: 16, padding: 14, gap: 10, flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' },
  packTitle: { fontFamily: fonts.display, color: dark.text, fontSize: 17 },
  price: { padding: 10, borderRadius: 12, backgroundColor: dark.divider },
});
