import React from 'react';
import {
  Image,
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
import { ResidentMemberData } from './types';

export interface ResidentSectionRowProps {
  member: ResidentMemberData;
  showChevron?: boolean;
  onPress?: (member: ResidentMemberData) => void;
  containerStyle?: StyleProp<ViewStyle>;
}

const ResidentSectionRow: React.FC<ResidentSectionRowProps> = ({
  member,
  showChevron = true,
  onPress,
  containerStyle,
}) => {
  const Container = onPress ? TouchableOpacity : View;

  return (
    <Container
      activeOpacity={0.75}
      onPress={onPress ? () => onPress(member) : undefined}
      style={[styles.row, containerStyle]}
    >
      {member.profileImage ? (
        <Image
          source={{ uri: member.profileImage }}
          style={styles.avatarCircle}
        />
      ) : (
        <View style={styles.avatarCircle} />
      )}

      <View style={styles.infoColumn}>
        <Text style={styles.nameText} numberOfLines={1}>
          {member.name}
        </Text>
        <Text style={styles.subtitleText} numberOfLines={1}>
          {member.subtitle}
        </Text>
      </View>

      {showChevron ? (
        <VectorIcon
          type="Feather"
          name="chevron-right"
          size={wp(4.6)}
          color={COLORS.textSecondary}
        />
      ) : null}
    </Container>
  );
};

export default ResidentSectionRow;

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: hp(0.9),
  },
  avatarCircle: {
    width: wp(12),
    height: wp(12),
    borderRadius: wp(6),
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    marginRight: wp(3.5),
  },
  infoColumn: {
    flex: 1,
    paddingRight: wp(2),
  },
  nameText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  subtitleText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.25),
  },
});
