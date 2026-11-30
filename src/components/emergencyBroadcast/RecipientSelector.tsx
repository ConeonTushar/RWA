import React, { useState } from 'react';
import {
  StyleProp,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import VectorIcon from '../elements/VectorIcon';
import { BroadcastRecipient } from './types';

export interface RecipientSelectorProps {
  recipients: BroadcastRecipient[];
  selectedRecipient: BroadcastRecipient;
  onSelectRecipient: (recipient: BroadcastRecipient) => void;
  containerStyle?: StyleProp<ViewStyle>;
}

const RecipientSelector: React.FC<RecipientSelectorProps> = ({
  recipients,
  selectedRecipient,
  onSelectRecipient,
  containerStyle,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <View style={[styles.container, containerStyle]}>
      <TouchableOpacity
        activeOpacity={0.75}
        onPress={() => setIsExpanded(prev => !prev)}
        style={styles.selectorRow}
      >
        <View style={styles.leftColumn}>
          <View style={styles.labelRow}>
            <View style={styles.dotIcon} />
            <Text style={styles.labelText}>Recipient</Text>
          </View>
          <Text style={styles.selectedValue}>{selectedRecipient}</Text>
          <Text style={styles.helperText}>
            This broadcast will alert everyone in the society.
          </Text>
        </View>
        <VectorIcon
          type="Feather"
          name={isExpanded ? 'chevron-up' : 'chevron-down'}
          size={wp(4.8)}
          color={COLORS.darkText}
        />
      </TouchableOpacity>

      {isExpanded && (
        <View style={styles.dropdown}>
          {recipients.map(item => {
            const isSelected = item === selectedRecipient;
            return (
              <TouchableOpacity
                key={item}
                activeOpacity={0.75}
                onPress={() => {
                  onSelectRecipient(item);
                  setIsExpanded(false);
                }}
                style={[
                  styles.dropdownItem,
                  isSelected && styles.dropdownItemSelected,
                ]}
              >
                <Text
                  style={[
                    styles.dropdownItemText,
                    isSelected && styles.dropdownItemTextSelected,
                  ]}
                >
                  {item}
                </Text>
                {isSelected && (
                  <VectorIcon
                    type="Feather"
                    name="check"
                    size={wp(4)}
                    color={COLORS.greenPrimary}
                  />
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      )}
    </View>
  );
};

export default RecipientSelector;

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  selectorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: hp(0.6),
  },
  leftColumn: {
    flex: 1,
    paddingRight: wp(3),
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: hp(0.4),
  },
  dotIcon: {
    width: wp(3.8),
    height: wp(3.8),
    borderRadius: wp(1.9),
    backgroundColor: COLORS.avatarBg,
    marginRight: wp(2),
  },
  labelText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.textSecondary,
  },
  selectedValue: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  helperText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.4),
  },
  dropdown: {
    marginTop: hp(1),
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    borderRadius: wp(3),
    backgroundColor: COLORS.white,
    overflow: 'hidden',
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: wp(4),
    paddingVertical: hp(1.3),
    borderBottomWidth: 1,
    borderBottomColor: COLORS.lightGrey,
  },
  dropdownItemSelected: {
    backgroundColor: COLORS.lightGrey,
  },
  dropdownItemText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  dropdownItemTextSelected: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    color: COLORS.greenPrimary,
  },
});
