import { StyleSheet } from 'react-native';

export function createSupportRequestFormStyles(colors: {
  text: string;
  secondaryText: string;
  primaryText: string;
}) {
  return StyleSheet.create({
    card: {
      backgroundColor: '#FFFFFF',
      borderRadius: 16,
      borderWidth: 1,
      borderColor: '#EEF0F3',
      padding: 16,
      gap: 14,
    },
    cardIntro: {
      borderLeftWidth: 4,
      borderLeftColor: colors.primaryText,
      paddingLeft: 12,
      gap: 4,
      marginBottom: 2,
    },
    cardTitle: {
      fontSize: 17,
      fontWeight: '800',
      color: colors.text,
    },
    cardHint: {
      fontSize: 13,
      lineHeight: 18,
      color: colors.secondaryText,
    },
    field: { gap: 6 },
    fieldLabelRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    fieldLabel: {
      fontSize: 13,
      fontWeight: '700',
      color: colors.text,
    },
    required: { color: '#DC2626' },
    input: {
      borderWidth: 1,
      borderColor: '#E5E7EB',
      borderRadius: 12,
      paddingHorizontal: 12,
      paddingVertical: 11,
      fontSize: 14,
      color: colors.text,
      backgroundColor: '#FAFAFA',
    },
    textarea: {
      minHeight: 110,
      paddingTop: 12,
    },
    selectBtn: {
      borderWidth: 1,
      borderColor: '#E5E7EB',
      borderRadius: 12,
      paddingHorizontal: 12,
      paddingVertical: 12,
      backgroundColor: '#FAFAFA',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
    },
    selectBtnText: {
      flex: 1,
      fontSize: 14,
      color: colors.text,
      fontWeight: '600',
    },
    selectList: {
      borderWidth: 1,
      borderColor: '#E5E7EB',
      borderRadius: 12,
      overflow: 'hidden',
      backgroundColor: '#FFFFFF',
    },
    selectOption: {
      paddingHorizontal: 12,
      paddingVertical: 12,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: '#EEF0F3',
    },
    selectOptionOn: {
      backgroundColor: '#F0F7FF',
    },
    selectOptionText: {
      fontSize: 14,
      color: colors.text,
      fontWeight: '500',
    },
    attachRow: { gap: 8 },
    attachBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      alignSelf: 'flex-start',
    },
    attachBtnText: {
      fontSize: 13,
      fontWeight: '700',
    },
    attachHint: {
      fontSize: 12,
      color: colors.secondaryText,
    },
    attachChip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      alignSelf: 'flex-start',
      backgroundColor: '#F3F4F6',
      borderRadius: 999,
      paddingHorizontal: 10,
      paddingVertical: 5,
      maxWidth: '100%',
    },
    attachChipText: {
      flexShrink: 1,
      fontSize: 12,
      color: colors.text,
      fontWeight: '600',
    },
    privacyBox: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 8,
      backgroundColor: '#EFF6FF',
      borderRadius: 12,
      padding: 12,
    },
    privacyText: {
      flex: 1,
      fontSize: 12,
      lineHeight: 17,
      color: colors.secondaryText,
    },
    error: {
      fontSize: 13,
      color: '#DC2626',
      fontWeight: '600',
    },
    submitBtn: {
      marginTop: 2,
      borderRadius: 12,
      paddingVertical: 14,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
    },
    submitBtnText: {
      fontSize: 15,
      fontWeight: '800',
    },
    sentCard: {
      backgroundColor: '#FFFFFF',
      borderRadius: 16,
      borderWidth: 1,
      borderColor: '#EEF0F3',
      padding: 24,
      alignItems: 'center',
      gap: 10,
    },
    sentTitle: {
      fontSize: 18,
      fontWeight: '800',
      color: colors.text,
      textAlign: 'center',
    },
    sentBody: {
      fontSize: 14,
      lineHeight: 20,
      color: colors.secondaryText,
      textAlign: 'center',
    },
    outlineBtn: {
      marginTop: 8,
      borderWidth: 1,
      borderColor: '#D1D5DB',
      borderRadius: 10,
      paddingHorizontal: 16,
      paddingVertical: 10,
    },
    outlineBtnText: {
      fontSize: 14,
      fontWeight: '700',
      color: colors.text,
    },
  });
}
