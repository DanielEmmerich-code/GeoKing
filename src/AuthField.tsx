import { useState, type Ref } from 'react';
import { StyleSheet, Text, TextInput, type TextInputInstance, View } from 'react-native';
import { FeedbackButton } from './Feedback';
import { Icon } from './Icon';
import { entryColors as colors } from './theme';

type FieldProps = {
  ref?: Ref<TextInputInstance>;
  kind: 'user' | 'mail' | 'lock';
  label: string;
  placeholder: string;
  onFocus: () => void;
  onSubmit: () => void;
  last?: boolean;
};

export function AuthField({ ref, kind, label, placeholder, onFocus, onSubmit, last }: FieldProps) {
  const [visible, setVisible] = useState(false);
  const [focused, setFocused] = useState(false);
  const password = kind === 'lock';

  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.row, focused && styles.focused]}>
        <Icon color={colors.muted} name={kind} />
        <TextInput
          ref={ref}
          accessibilityLabel={label}
          placeholder={placeholder}
          placeholderTextColor={colors.muted}
          autoCapitalize="none"
          autoComplete="off"
          autoCorrect={false}
          keyboardType={kind === 'mail' ? 'email-address' : 'default'}
          secureTextEntry={password && !visible}
          returnKeyType={last ? 'done' : 'next'}
          submitBehavior={last ? 'blurAndSubmit' : 'submit'}
          onSubmitEditing={onSubmit}
          onFocus={() => {
            setFocused(true);
            onFocus();
          }}
          onBlur={() => setFocused(false)}
          style={styles.input}
        />
        {password && (
          <FeedbackButton
            accessibilityRole="button"
            accessibilityLabel={label + (visible ? ' verbergen' : ' anzeigen')}
            onPress={() => setVisible(!visible)}
            style={styles.toggle}
          >
            <Icon color={colors.muted} name={visible ? 'eyeOff' : 'eye'} />
          </FeedbackButton>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: 8 },
  label: { fontSize: 15, fontWeight: '600', color: colors.text },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 16,
    minHeight: 52,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.outline,
    borderRadius: 18,
  },
  focused: { borderColor: colors.primary, boxShadow: '0 0 0 2px #FFB27F33' },
  input: {
    flex: 1,
    minHeight: 48,
    paddingHorizontal: 12,
    color: colors.text,
    outlineWidth: 0,
    fontSize: 16,
  },
  toggle: { width: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
});
