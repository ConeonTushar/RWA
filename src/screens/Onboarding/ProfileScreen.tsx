import React, { useEffect, useMemo, useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAndroidKeyboardHeight } from '../../hooks';
import InputBox from '../../components/elements/InputBox';
import CustomDropdown, {
  DropdownItem,
} from '../../components/elements/CustomDropdown';
import SubmitButton from '../../components/elements/SubmitButton';
import OnboardingProgressBar from './Register/Components/OnboardingProgressBar';
import VectorIcon from '../../components/elements/VectorIcon';
import ImagePickerModal, { PickedImage } from '../../utils/ImagePickerModal';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { wp, textScale, vs } from '../../utils/helper';
import { IMAGES } from '../../assets/Images';
import { SCREENPARAMS } from '../../navigations/types';
import { PROFILE_SCREEN, SOCIETY_BASICS_SCREEN } from '../../navigations/url';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import {
  registerUser,
  updateUserProfile,
  clearAuthError,
  fetchRoles,
  fetchProfile,
} from './Services/Auth.slices';
import {
  selectAuthLoading,
  selectProfile,
  selectRoles,
} from './Services/Auth.selector';
import { showToast } from '../../services/helper';

type ProfileScreenNavigationProp = NativeStackNavigationProp<SCREENPARAMS>;

const ProfileScreen = () => {
  const navigation = useNavigation<ProfileScreenNavigationProp>();
  const route = useRoute<RouteProp<SCREENPARAMS, typeof PROFILE_SCREEN>>();
  const isFromProfile = Boolean(route.params?.fromProfile);
  const insets = useSafeAreaInsets();
  const keyboardHeight = useAndroidKeyboardHeight();
  const dispatch = useAppDispatch();
  const loading = useAppSelector(selectAuthLoading);
  const roles = useAppSelector(selectRoles);
  const profile = useAppSelector(selectProfile);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<string | number | null>(null);
  const [profileImage, setProfileImage] = useState<PickedImage | null>(null);
  const [existingProfileImageUrl, setExistingProfileImageUrl] = useState<
    string | null
  >(null);
  const [imagePickerVisible, setImagePickerVisible] = useState(false);
  const [nameError, setNameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [roleError, setRoleError] = useState('');

  useEffect(() => {
    if (roles.length === 0) {
      dispatch(fetchRoles());
    }
    dispatch(fetchProfile());
  }, [dispatch, roles.length]);

  useEffect(() => {
    if (!profile || !profile.isProfileCompleted) {
      return;
    }
    if (profile.fullName) {
      setFullName(profile.fullName);
    }
    if (profile.email) {
      setEmail(profile.email);
    }
    if (profile.profileImage) {
      setExistingProfileImageUrl(profile.profileImage);
    }
    if (
      profile.role !== null &&
      profile.role !== undefined &&
      roles.length > 0
    ) {
      const normalized = String(profile.role).trim().toLowerCase();
      const matched = roles.find(
        item =>
          item.id === profile.role ||
          String(item.id) === String(profile.role) ||
          item.roleCode.toLowerCase() === normalized ||
          item.roleName.toLowerCase() === normalized,
      );
      if (matched) {
        setRole(matched.id);
      }
    }
  }, [profile, roles]);

  const roleOptions = useMemo<DropdownItem[]>(
    () =>
      roles.map(item => ({
        id: item.id,
        name: item.roleName,
      })),
    [roles],
  );

  const handleFullNameChange = (text: string) => {
    setFullName(text);
    if (nameError) {
      setNameError('');
      dispatch(clearAuthError());
    }
  };

  const handleEmailChange = (text: string) => {
    setEmail(text);
    if (emailError) {
      setEmailError('');
      dispatch(clearAuthError());
    }
  };

  const validateForm = () => {
    let isValid = true;
    let firstError = '';

    if (!fullName.trim()) {
      const msg = 'Please enter your full name';
      setNameError(msg);
      if (!firstError) {
        firstError = msg;
      }
      isValid = false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (email.trim() && !emailRegex.test(email.trim())) {
      const msg = 'Please enter a valid email address';
      setEmailError(msg);
      if (!firstError) {
        firstError = msg;
      }
      isValid = false;
    }

    if (!role) {
      const msg = 'Please select your role';
      setRoleError(msg);
      if (!firstError) {
        firstError = msg;
      }
      isValid = false;
    }

    if (!isValid && firstError) {
      showToast({
        type: 'error',
        title: firstError,
        position: 'top',
      });
    }

    return isValid;
  };

  const handleContinue = async () => {
    if (!validateForm()) {
      return;
    }

    const isEditMode = Boolean(isFromProfile || profile?.isProfileCompleted);
    const payload = {
      fullName: fullName.trim(),
      email: email.trim(),
      role: role,
      profileImage,
    };

    try {
      const result = await dispatch(
        isEditMode ? updateUserProfile(payload) : registerUser(payload),
      ).unwrap();

      showToast({
        type: 'success',
        title: result?.message || 'Profile updated successfully',
      });
      if (isFromProfile) {
        dispatch(fetchProfile());
        navigation.goBack();
        return;
      }
      navigation.navigate(SOCIETY_BASICS_SCREEN);
    } catch (err: any) {
      const errorMessage =
        typeof err === 'string'
          ? err
          : 'Failed to save profile. Please try again.';
      showToast({
        type: 'error',
        title: errorMessage,
      });
    }
  };

  const handleProfilePhotoPress = () => {
    setImagePickerVisible(true);
  };

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="dark-content"
        {...(Platform.OS === 'android'
          ? { backgroundColor: COLORS.white }
          : {})}
      />

      <KeyboardAvoidingView
        style={[
          styles.keyboardView,
          Platform.OS === 'android' && keyboardHeight > 0
            ? { paddingBottom: keyboardHeight }
            : null,
        ]}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? insets.top : 0}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          {/* Top Section */}
          <View style={styles.topSection}>
            {/* Header Bar */}
            <View style={styles.headerBar}>
              <TouchableOpacity
                style={styles.backButton}
                onPress={() => navigation.goBack()}
                hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                activeOpacity={0.7}
              >
                <Image
                  source={IMAGES.backArrow}
                  style={styles.backIcon}
                  resizeMode="contain"
                />
              </TouchableOpacity>
            </View>

            {!isFromProfile && <OnboardingProgressBar />}

            {/* Title & Subtitle */}
            <View style={styles.textContainer}>
              <Text style={styles.title}>Tell Us About Yourself</Text>
              <Text style={styles.subtitle}>
                Add your details to complete your resident profile.
              </Text>
            </View>

            {/* Profile Photo Avatar Section */}
            <View style={styles.avatarSection}>
              <TouchableOpacity
                style={styles.avatarPlaceholder}
                activeOpacity={0.8}
                onPress={handleProfilePhotoPress}
              >
                {profileImage?.uri || existingProfileImageUrl ? (
                  <Image
                    source={{
                      uri: profileImage?.uri || existingProfileImageUrl || '',
                    }}
                    style={styles.avatarImage}
                    resizeMode="cover"
                  />
                ) : (
                  <VectorIcon
                    type="Feather"
                    name="camera"
                    size={vs(26)}
                    color={COLORS.textSecondary}
                  />
                )}
              </TouchableOpacity>
              <Text style={styles.avatarLabel}>Profile photo</Text>
            </View>

            {/* Form Inputs */}
            <View style={styles.formContainer}>
              <InputBox
                label="Full Name"
                required
                value={fullName}
                onChangeText={handleFullNameChange}
                placeholder="Enter your full name"
                placeholderTextColor={COLORS.placeholder}
                autoCapitalize="words"
                error={nameError}
                containerStyle={styles.inputSpacing}
              />

              <InputBox
                label="Email Address"
                value={email}
                onChangeText={handleEmailChange}
                placeholder="Enter your email address"
                placeholderTextColor={COLORS.placeholder}
                keyboardType="email-address"
                autoCapitalize="none"
                error={emailError}
                containerStyle={styles.inputSpacing}
              />

              <CustomDropdown
                label="Role"
                required
                data={roleOptions}
                value={role}
                onChange={val => {
                  setRole(val);
                  if (roleError) {
                    setRoleError('');
                  }
                }}
                placeholder="Select your role"
                error={roleError}
                containerStyle={styles.inputSpacing}
              />
            </View>
          </View>
        </ScrollView>

        {/* Bottom Button */}
        <View
          style={[
            styles.footerContainer,
            {
              paddingBottom:
                Platform.OS === 'android' && keyboardHeight > 0
                  ? vs(12)
                  : Math.max(insets.bottom, vs(16)),
            },
          ]}
        >
          <SubmitButton
            title={isFromProfile ? 'Save' : undefined}
            onPress={handleContinue}
            loading={loading}
          />
        </View>
      </KeyboardAvoidingView>

      <ImagePickerModal
        visible={imagePickerVisible}
        onClose={() => setImagePickerVisible(false)}
        onImagePicked={setProfileImage}
        onRemoveImage={() => setProfileImage(null)}
        hasImage={Boolean(profileImage?.uri)}
        title="Upload Profile Photo"
      />
    </View>
  );
};

export default ProfileScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  keyboardView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: wp(6),
    paddingBottom: vs(16),
  },
  footerContainer: {
    paddingHorizontal: wp(6),
    paddingTop: vs(8),
    paddingBottom: vs(16),
    backgroundColor: COLORS.white,
  },
  topSection: {
    width: '100%',
  },
  headerBar: {
    paddingTop: vs(8),
    paddingBottom: vs(12),
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    width: vs(36),
    height: vs(36),
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  backIcon: {
    width: vs(20),
    height: vs(20),
  },
  textContainer: {
    marginTop: vs(8),
    marginBottom: vs(16),
  },
  title: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.l2,
    color: COLORS.darkText,
    marginBottom: vs(4),
  },
  subtitle: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.minTiny,
    color: COLORS.textSecondary,
    lineHeight: textScale(15),
  },
  avatarSection: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: vs(16),
    marginBottom: vs(24),
  },
  avatarPlaceholder: {
    width: vs(96),
    height: vs(96),
    borderRadius: vs(48),
    backgroundColor: COLORS.avatarBg,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  avatarLabel: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.darkText,
    marginTop: vs(8),
  },
  formContainer: {
    width: '100%',
    marginTop: vs(8),
  },
  inputSpacing: {
    marginBottom: vs(18),
  },
});
