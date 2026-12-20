import { Image } from 'expo-image';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { pathIds, paths, type PathId } from '../flags';
import type { Session } from '../quiz';
import { JourneyIcon } from './artwork';
import { fonts, pathTheme, type JourneyTheme } from './theme';

type Props = {
  visible: boolean;
  theme: JourneyTheme;
  continent: PathId;
  completed: Session['completed'];
  onSelect: (id: PathId) => void;
  onClose: () => void;
};

export function ContinentPicker({ visible, theme, continent, completed, onSelect, onClose }: Props) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <SafeAreaView style={styles.overlay}>
        <Pressable accessible={false} style={StyleSheet.absoluteFill} onPress={onClose} />
        <View
          accessibilityViewIsModal
          style={[styles.dialog, { backgroundColor: theme.background }]}
        >
          <View style={styles.header}>
            <Text accessibilityRole="header" style={[styles.title, { color: theme.text }]}>
              Kontinent wählen
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Kontinentauswahl schließen"
              onPress={onClose}
              style={({ pressed }) => [
                styles.close, { backgroundColor: theme.surface }, pressed && styles.pressed,
              ]}
            >
              <View style={styles.closeIcon}>
                <JourneyIcon art={theme.art} name="expand" />
              </View>
            </Pressable>
          </View>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.list}
          >
            {pathIds.map(id => {
              const selected = id === continent;
              const design = pathTheme(id, 'dark');
              const count = paths[id].missions.length;
              const done = completed[id];
              const isJourney = design.layout === 'journey';
              return (
                <Pressable
                  key={id}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  accessibilityLabel={`${paths[id].title}, ${done} von ${count} Missionen`}
                  onPress={() => {
                    onSelect(id);
                    onClose();
                  }}
                  style={({ pressed }) => [
                    styles.card,
                    { backgroundColor: isJourney ? design.banner : theme.surface },
                    pressed && styles.pressed,
                  ]}
                >
                  {isJourney && (
                    <View style={styles.thumb} pointerEvents="none" aria-hidden>
                      <View style={styles.crop}>
                        <Image
                          source={design.art.banner}
                          contentFit="fill"
                          style={[
                            styles.panorama,
                            { left: design.art.bannerLeft },
                            design.art.bannerRow === 1 && styles.secondRow,
                          ]}
                        />
                      </View>
                    </View>
                  )}
                  <View style={styles.copy}>
                    <Text style={styles.name}>{paths[id].title}</Text>
                    <Text style={styles.progress}>{done} von {count} Missionen</Text>
                  </View>
                  <View style={styles.arrow} pointerEvents="none" aria-hidden>
                    <JourneyIcon art={theme.art} name="expand" />
                  </View>
                  <View
                    pointerEvents="none"
                    style={[
                      styles.outline,
                      selected && { borderColor: isJourney ? design.accent : theme.accent, borderWidth: 2 },
                    ]}
                  />
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1, justifyContent: 'center', alignItems: 'center',
    backgroundColor: '#030510B3', paddingHorizontal: 16, paddingVertical: 20,
  },
  dialog: {
    width: '100%', maxWidth: 380, maxHeight: '100%', borderRadius: 24,
    borderWidth: 1, borderColor: '#FFFFFF24', boxShadow: '0 16px 40px #03051080',
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingLeft: 20, paddingRight: 16, paddingTop: 18, paddingBottom: 14, gap: 12,
  },
  title: { fontFamily: fonts.display, fontSize: 24, lineHeight: 30, flexShrink: 1 },
  close: {
    width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: '#FFFFFF1F',
  },
  closeIcon: { transform: [{ rotate: '180deg' }] },
  list: { paddingHorizontal: 16, paddingBottom: 18, gap: 12 },
  card: {
    flexDirection: 'row', alignItems: 'center', minHeight: 84, borderRadius: 17,
    overflow: 'hidden', boxShadow: '0 4px 10px #03051038',
  },
  outline: {
    ...StyleSheet.absoluteFill, borderRadius: 17, borderWidth: 1, borderColor: '#FFFFFF1F',
  },
  thumb: { width: 92, alignSelf: 'stretch', overflow: 'hidden' },
  crop: { alignSelf: 'center', height: '100%', minWidth: '100%', aspectRatio: 102 / 95 },
  panorama: { position: 'absolute', width: '319.49%', aspectRatio: 1.5, top: '-7.17%' },
  secondRow: { transform: [{ translateY: '-50%' }] },
  copy: { flex: 1, paddingHorizontal: 16, paddingVertical: 14, gap: 3 },
  name: { fontFamily: fonts.display, fontSize: 19, lineHeight: 24, color: 'white' },
  progress: { fontFamily: fonts.status, fontSize: 12, lineHeight: 16, color: '#FFFFFFCC' },
  arrow: { paddingRight: 16, transform: [{ rotate: '-90deg' }] },
  pressed: { opacity: 0.8 },
});
