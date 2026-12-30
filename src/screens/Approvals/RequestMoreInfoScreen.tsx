import React, { useEffect, useMemo, useState } from 'react';
import {
  StyleSheet,
  View,
  ScrollView,
  StatusBar,
  Platform,
  TouchableOpacity,
  Text,
  ActivityIndicator,
  KeyboardAvoidingView,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import {
  ResidentRequestHeader,
  ApplicantSummaryCard,
} from '../../components/approvals';
import CustomDropdown, {
  DropdownItem,
} from '../../components/elements/CustomDropdown';
import InputBox from '../../components/elements/InputBox';
import VectorIcon from '../../components/elements/VectorIcon';
import { SCREENPARAMS } from '../../navigations/types';
import { REQUEST_MORE_INFO_SCREEN } from '../../navigations/url';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import {
  fetchApprovalReasons,
  performResidentApprovalAction,
  performVendorRequestAction,
} from './Services/ApprovalsSlices';
import {
  selectApprovalActionLoading,
  selectApprovalReasonsByType,
  selectApprovalReasonsLoading,
  selectVendorActionLoading,
} from './Services/ApprovalsSelectors';
import { selectProfile } from '../Onboarding/Services/Auth.selector';
import { showToast } from '../../services/helper';

type RouteProps = RouteProp<SCREENPARAMS, typeof REQUEST_MORE_INFO_SCREEN>;

const FALLBACK_REASON_OPTIONS: DropdownItem[] = [
  { id: 'incomplete_docs', name: 'Incomplete documentation' },
  { id: 'invalid_id', name: 'Invalid identity proof' },
  { id: 'expired_agreement', name: 'Rental agreement expired' },
  { id: 'owner_missing', name: 'Owner authorization missing' },
  { id: 'incorrect_details', name: 'Incorrect resident details' },
  { id: 'other', name: 'Other' },
];

const RequestMoreInfoScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<RouteProps>();
  const dispatch = useAppDispatch();

  const item = route.params?.item;
  const mode = route.params?.mode || 'request_info';
  const reasonType = mode === 'reject' ? 'rejected' : 'info_requested';
  const customTitle = route.params?.title || 'Request More Information';
  const buttonLabel =
    route.params?.buttonLabel || (mode === 'reject' ? 'Reject' : 'Send');

  const apiReasons = useAppSelector(selectApprovalReasonsByType(reasonType));
  const reasonsLoading = useAppSelector(selectApprovalReasonsLoading);
  const residentActionLoading = useAppSelector(selectApprovalActionLoading);
  const vendorActionLoading = useAppSelector(selectVendorActionLoading);
  const profile = useAppSelector(selectProfile);
  const actionLoading = residentActionLoading || vendorActionLoading;

  useEffect(() => {
    dispatch(fetchApprovalReasons(reasonType));
  }, [dispatch, reasonType]);

  const reasonOptions: DropdownItem[] = useMemo(() => {
    if (apiReasons && apiReasons.length > 0) {
      return apiReasons.map(r => ({ id: r.id, name: r.name }));
    }
    return FALLBACK_REASON_OPTIONS;
  }, [apiReasons]);

  const applicantName = item?.title || 'Rahul Sharma';
  const roleName =
    item?.requestedRole ||
    item?.detailText?.replace('Requested role: ', '') ||
    'Family member';
  const flatNumber =
    item?.flatNumber ||
    (item?.subtitle ? item.subtitle.split('·')[0].trim() : 'Flat B-204');
  const itemCategory = item?.category;
  const statusLabel =
    itemCategory === 'permissions'
      ? 'Permission request'
      : itemCategory === 'vendors'
      ? 'Registered vendor'
      : 'Applicant';

  const [selectedReason, setSelectedReason] = useState<string | number | null>(
    null,
  );
  const [message, setMessage] = useState<string>('');
  const [error, setError] = useState<string>('');

  const handleBack = () => {
    navigation.goBack();
  };

  const handleSubmit = async () => {
    if (!selectedReason) {
      setError('Please select a reason');
      return;
    }
    setError('');

    const reasonObj = reasonOptions.find(r => r.id === selectedReason);
    const reasonValue = reasonObj?.name || String(selectedReason);

    if (!item?.id) {
      showToast({
        type: 'error',
        title: 'Missing request ID',
      });
      return;
    }

    try {
      if (itemCategory === 'vendors' && mode === 'reject') {
        const vendorRequestId =
          item.requestId ??
          item.merchantId ??
          String(item.id).replace(/^vendor-/, '');
        const rejectionReason = message.trim()
          ? `${reasonValue}: ${message.trim()}`
          : reasonValue;
        const res = await dispatch(
          performVendorRequestAction({
            requestId: vendorRequestId,
            action: 'reject',
            rejectionReason,
            reviewedBy: profile?.id ?? 1,
          }),
        ).unwrap();
        showToast({
          type: 'success',
          title:
            res.message || `Request for ${applicantName} has been rejected.`,
        });
        navigation.goBack();
        return;
      }

      const res = await dispatch(
        performResidentApprovalAction({
          id: item.id,
          action: mode === 'reject' ? 'reject' : 'info_requested',
          reason: reasonValue,
          message,
        }),
      ).unwrap();

      if (mode === 'reject') {
        showToast({
          type: 'success',
          title:
            res.message || `Request for ${applicantName} has been rejected.`,
        });
        navigation.popToTop();
      } else {
        showToast({
          type: 'success',
          title: res.message || `Information requested from ${applicantName}.`,
        });
        navigation.goBack();
      }
    } catch (err: any) {
      showToast({
        type: 'error',
        title:
          typeof err === 'string' ? err : 'Failed to submit approval action',
      });
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={0}
    >
      <StatusBar
        barStyle="dark-content"
        {...(Platform.OS === 'android'
          ? { backgroundColor: COLORS.white }
          : {})}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header with back navigation */}
        <ResidentRequestHeader title={customTitle} onBackPress={handleBack} />

        {/* Top applicant card */}
        <ApplicantSummaryCard
          name={applicantName}
          role={
            item?.subtitle ||
            (flatNumber.includes('·')
              ? flatNumber
              : `${flatNumber} · ${roleName}`)
          }
          status={statusLabel}
          containerStyle={styles.topCard}
        />

        {/* Form Fields: Select reason & Message */}
        <View style={styles.formContainer}>
          <CustomDropdown
            label="Select reason"
            required={true}
            data={reasonOptions}
            value={selectedReason}
            onChange={val => {
              setSelectedReason(val);
              if (error) setError('');
            }}
            placeholder={
              reasonsLoading ? 'Loading reasons...' : 'Select reason'
            }
            error={error}
            rightIcon={
              reasonsLoading ? (
                <ActivityIndicator size="small" color={COLORS.greenPrimary} />
              ) : (
                <VectorIcon
                  type="Feather"
                  name="chevron-down"
                  size={wp(4.8)}
                  color={COLORS.darkText}
                />
              )
            }
            containerStyle={styles.dropdownContainer}
          />

          <InputBox
            label="Message"
            placeholder="Tell them what to fix"
            value={message}
            onChangeText={setMessage}
            multiline={true}
            numberOfLines={4}
            containerStyle={styles.inputBoxContainer}
            inputContainerStyle={styles.multilineInputContainer}
            inputStyle={styles.multilineInput}
          />
        </View>

        {/* Bottom Action Button (Send / Reject) */}
        <View style={styles.actionContainer}>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={buttonLabel}
            activeOpacity={0.8}
            disabled={actionLoading}
            onPress={handleSubmit}
            style={[
              styles.submitButton,
              actionLoading && styles.submitButtonDisabled,
            ]}
          >
            {actionLoading ? (
              <ActivityIndicator size="small" color={COLORS.white} />
            ) : (
              <Text style={styles.submitButtonText}>{buttonLabel}</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default RequestMoreInfoScreen;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: wp(5),
    paddingTop: Platform.OS === 'ios' ? hp(1) : 0,
    paddingBottom: hp(4),
    justifyContent: 'space-between',
  },
  topCard: {
    marginTop: hp(1.5),
  },
  formContainer: {
    marginTop: hp(2.5),
    flex: 1,
  },
  dropdownContainer: {
    marginTop: hp(1),
    marginBottom: hp(2),
  },
  inputBoxContainer: {
    marginTop: hp(1),
    marginBottom: hp(2),
  },
  multilineInputContainer: {
    minHeight: hp(13),
    alignItems: 'flex-start',
    paddingTop: hp(1.2),
  },
  multilineInput: {
    textAlignVertical: 'top',
    height: hp(10),
    fontSize: FONTSIZE.minTiny,
    fontFamily: FONTS.REGULAR_OUTFIT,
    color: COLORS.darkText,
  },
  actionContainer: {
    width: '100%',
    paddingTop: hp(4),
  },
  submitButton: {
    width: '100%',
    height: hp(5.6),
    backgroundColor: COLORS.darkBtn,
    borderRadius: wp(3.5),
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitButtonDisabled: {
    opacity: 0.7,
  },
  submitButtonText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.tiny,
    color: COLORS.white,
  },
});
