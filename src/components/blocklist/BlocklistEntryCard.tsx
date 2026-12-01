import React from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import SubmitButton from '../elements/SubmitButton';
import { BlocklistEntryData } from './types';

export interface BlocklistEntryCardProps {
  entry: BlocklistEntryData;
  onRemove?: (entry: BlocklistEntryData) => void;
  showDivider?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
}

const BlocklistEntryCard: React.FC<BlocklistEntryCardProps> = ({
  entry,
  onRemove,
  showDivider = true,
  containerStyle,
}) => {
  return (
    <View
      style={[
        styles.card,
        showDivider && styles.dashedDivider,
        containerStyle,
      ]}
    >
      <View style={styles.topRow}>
        <View style={styles.avatarBox} />

        <View style={styles.infoColumn}>
          <Text style={styles.nameText}>{entry.name}</Text>
          <Text style={styles.mobileText}>{entry.mobile}</Text>
          <Text style={styles.reasonText} numberOfLines={2}>
            {entry.reason}
          </Text>
        </View>

        <SubmitButton
          title="Remove"
          variant="outline"
          onPress={() => onRemove?.(entry)}
          containerStyle={styles.removeBtnContainer}
          buttonStyle={styles.removeBtn}
          textStyle={styles.removeBtnText}
        />
      </View>

      <Text style={styles.addedByText}>Added by: {entry.addedBy}</Text>
    </View>
  );
};

export default BlocklistEntryCard;

const styles = StyleSheet.create({
  card: {
    paddingVertical: hp(2),
    backgroundColor: COLORS.white,
  },
  dashedDivider: {
    borderBottomWidth: 1,
    borderStyle: 'dashed',
    borderColor: COLORS.dashedBorder,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  avatarBox: {
    width: wp(14),
    height: wp(14),
    borderRadius: wp(3),
    backgroundColor: COLORS.lightGrey,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    marginRight: wp(3.5),
  },
  infoColumn: {
    flex: 1,
    paddingRight: wp(2),
  },
  nameText: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  mobileText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.25),
  },
  reasonText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.charcoalText,
    marginTop: hp(0.45),
  },
  removeBtnContainer: {
    width: wp(21),
    paddingTop: 0,
  },
  removeBtn: {
    height: hp(4),
    borderRadius: wp(2),
  },
  removeBtnText: {
    fontSize: FONTSIZE.xxsmall,
  },
  addedByText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.charcoalText,
    marginTop: hp(1.2),
  },
});
