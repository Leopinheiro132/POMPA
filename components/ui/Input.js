import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import { COLORS, BORDER_RADIUS, SPACING, FONT_SIZE, TABULAR_NUMS } from '../../constants/theme';

export function Input({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = 'default',
  prefix,
  suffix,
  multiline = false,
  editable = true,
  style,
}) {
  const [focused, setFocused] = useState(false);
  const isNumeric = keyboardType === 'numeric' || keyboardType === 'decimal-pad' || keyboardType === 'number-pad';

  return (
    <View style={[styles.container, style]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View
        style={[
          styles.inputWrapper,
          focused && styles.inputFocused,
          !editable && styles.disabled,
        ]}
      >
        {prefix ? <Text style={styles.affixLeft}>{prefix}</Text> : null}
        <TextInput
          style={[
            styles.input,
            isNumeric && TABULAR_NUMS,
            multiline && styles.multiline,
          ]}
          value={String(value ?? '')}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={COLORS.textMuted}
          keyboardType={keyboardType}
          multiline={multiline}
          editable={editable}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          selectionColor={COLORS.accent}
        />
        {suffix ? <Text style={styles.affixRight}>{suffix}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.md,
  },
  label: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.xs,
    fontWeight: '500',
    marginBottom: SPACING.xs,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgInput,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.sm,
    paddingHorizontal: SPACING.md,
    minHeight: 44,
  },
  inputFocused: {
    borderColor: COLORS.borderFocus,
  },
  input: {
    flex: 1,
    color: COLORS.textPrimary,
    paddingVertical: SPACING.sm,
    fontSize: FONT_SIZE.md,
    fontWeight: '400',
  },
  multiline: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  disabled: {
    opacity: 0.55,
  },
  affixLeft: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.sm,
    marginRight: SPACING.sm,
    fontWeight: '500',
  },
  affixRight: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.sm,
    marginLeft: SPACING.sm,
    fontWeight: '500',
  },
});
