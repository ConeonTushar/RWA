import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  Modal,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import moment from 'moment';
import { DetailKeyValueRow } from '../../components/approvals';
import { SubmitButton } from '../../components/elements';
import {
  ApprovalProgressStep,
  ExpenseApprovalProgressCard,
  ExpenseApprovalSummary,
  MoneyDetailHeader,
  SupportingDocumentRow,
} from '../../components/money';
import { SCREENPARAMS } from '../../navigations/types';
import { EXPENSE_APPROVAL_SCREEN } from '../../navigations/url';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { formatCurrency, hp, wp } from '../../utils/helper';
import {
  selectExpenseApprovalDetail,
  selectExpenseApprovalDetailError,
  selectExpenseApprovalDetailLoading,
  selectUpdatingExpenseStatus,
} from './Services/MoneySelectors';
import {
  clearExpenseApprovalDetail,
  fetchExpenseApprovalDetail,
  updateExpenseStatus,
} from './Services/MoneySlices';
import { ExpenseApprovalActionStatus } from './Services/MoneyTypes';

const formatStatusBadge = (status?: string): string | undefined => {
  if (!status) return undefined;
  const normalized = status.trim().toLowerCase();
  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
};

const ExpenseApprovalScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();
  const route =
    useRoute<RouteProp<SCREENPARAMS, typeof EXPENSE_APPROVAL_SCREEN>>();
  const dispatch = useAppDispatch();

  const expense = route.params?.expense;
  const expenseId = route.params?.expenseId ?? expense?.id;

  const detail = useAppSelector(selectExpenseApprovalDetail);
  const loading = useAppSelector(selectExpenseApprovalDetailLoading);
  const error = useAppSelector(selectExpenseApprovalDetailError);
  const updatingStatus = useAppSelector(selectUpdatingExpenseStatus);

  const [pendingAction, setPendingAction] =
    useState<ExpenseApprovalActionStatus | null>(null);
  const [remarks, setRemarks] = useState('');

  const loadDetail = useCallback(() => {
    if (
      expenseId !== undefined &&
      expenseId !== null &&
      `${expenseId}` !== ''
    ) {
      dispatch(fetchExpenseApprovalDetail(expenseId));
    }
  }, [dispatch, expenseId]);

  useEffect(() => {
    loadDetail();
    return () => {
      dispatch(clearExpenseApprovalDetail());
    };
  }, [dispatch, loadDetail]);

  const amount =
    detail?.expenseAmount !== undefined
      ? formatCurrency(detail.expenseAmount)
      : expense?.amount || '₹0';
  const title =
    detail?.expenseTitle ||
    detail?.expenseDetails?.expenseTitle ||
    expense?.title ||
    '-';
  const submittedDate = detail?.submittedAt
    ? moment(detail.submittedAt).format('DD MMM YYYY')
    : expense?.billDate || '-';

  const detailRows = useMemo(() => {
    const details = detail?.expenseDetails;
    const submittedByValue = details?.submittedBy
      ? details.submittedBy.role
        ? `${details.submittedBy.name} (${details.submittedBy.role})`
        : details.submittedBy.name
      : expense?.submittedBy || '-';

    return [
      {
        label: 'Expense title',
        value: details?.expenseTitle || title,
      },
      {
        label: 'Category',
        value: details?.categoryName || expense?.category || '-',
      },
      {
        label: 'Amount',
        value:
          details?.amount !== undefined
            ? formatCurrency(details.amount)
            : amount,
      },
      {
        label: 'Paid to',
        value: details?.paidTo || expense?.paidTo || '-',
      },
      {
        label: 'Bill date',
        value: details?.billDate
          ? moment(details.billDate).format('DD MMM YYYY')
          : expense?.billDate || '-',
      },
      {
        label: 'Payment mode',
        value:
          details?.paymentModeLabel ||
          details?.paymentMode ||
          expense?.paymentMode ||
          '-',
      },
      {
        label: 'Submitted by',
        value: submittedByValue,
      },
    ];
  }, [amount, detail?.expenseDetails, expense, title]);

  const approvalSteps: ApprovalProgressStep[] = useMemo(() => {
    if (!detail?.approvalProgress?.length) return [];
    return detail.approvalProgress.map(step => {
      const normalized = (step.status || '').toLowerCase().trim();
      return {
        id: step.id,
        title: step.title,
        subtitle: step.description,
        badgeText: formatStatusBadge(step.status),
        badgeTone: normalized === 'approved' ? 'approved' : 'pending',
      };
    });
  }, [detail?.approvalProgress]);

  const attachments = detail?.attachments ?? [];
  const canViewAttachments =
    detail?.availableActions?.canViewAttachments ?? true;
  const canApprove = detail?.availableActions?.canApprove ?? false;
  const canReject = detail?.availableActions?.canReject ?? false;

  const handleViewAttachment = async (fileName: string, fileUrl?: string) => {
    if (!canViewAttachments) {
      Alert.alert(
        'Access restricted',
        'You do not have permission to view attachments.',
      );
      return;
    }
    if (!fileUrl) {
      Alert.alert('Invoice preview', `Opening ${fileName}`);
      return;
    }
    try {
      const supported = await Linking.canOpenURL(fileUrl);
      if (supported) {
        await Linking.openURL(fileUrl);
      } else {
        Alert.alert('Unable to open', `Cannot open ${fileName}`);
      }
    } catch {
      Alert.alert('Unable to open', `Failed to open ${fileName}`);
    }
  };

  const openActionModal = (action: ExpenseApprovalActionStatus) => {
    setRemarks('');
    setPendingAction(action);
  };

  const closeActionModal = () => {
    if (updatingStatus) return;
    setPendingAction(null);
    setRemarks('');
  };

  const handleConfirmAction = async () => {
    if (!pendingAction) return;
    const targetExpenseId = detail?.id ?? expenseId;
    if (
      targetExpenseId === undefined ||
      targetExpenseId === null ||
      `${targetExpenseId}` === ''
    ) {
      Alert.alert('Error', 'Missing expense ID.');
      return;
    }

    const trimmedRemarks = remarks.trim();
    if (pendingAction === 'rejected' && !trimmedRemarks) {
      Alert.alert('Remarks required', 'Please enter a reason for rejection.');
      return;
    }

    const actionToSubmit = pendingAction;
    try {
      await dispatch(
        updateExpenseStatus({
          expenseId: targetExpenseId,
          status: actionToSubmit,
        }),
      ).unwrap();

      setPendingAction(null);
      setRemarks('');
      Alert.alert(
        actionToSubmit === 'approved' ? 'Expense approved' : 'Expense rejected',
        `${title} (${amount}) has been ${actionToSubmit}.`,
        [{ text: 'OK', onPress: () => navigation.goBack() }],
      );
    } catch (err: any) {
      Alert.alert(
        'Action failed',
        typeof err === 'string'
          ? err
          : err?.message || `Failed to ${actionToSubmit} expense`,
      );
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.headerWrapper}>
        <MoneyDetailHeader
          title="Expense Approval"
          onBackPress={() => navigation.goBack()}
        />
      </View>

      {loading && !detail ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="small" color={COLORS.greenPrimary} />
        </View>
      ) : (
        <View style={styles.contentWrapper}>
          <ScrollView
            style={styles.scrollView}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
            refreshControl={
              <RefreshControl
                refreshing={loading && Boolean(detail)}
                onRefresh={loadDetail}
              />
            }
          >
            {Boolean(error) && <Text style={styles.errorText}>{error}</Text>}

            <ExpenseApprovalSummary
              amount={amount}
              title={title}
              submittedDate={submittedDate}
            />

            <Text style={styles.sectionTitle}>EXPENSE DETAILS</Text>
            <View style={styles.detailsBlock}>
              {detailRows.map(row => (
                <DetailKeyValueRow
                  key={row.label}
                  label={row.label}
                  value={row.value}
                />
              ))}
            </View>

            <Text style={styles.sectionTitle}>
              INVOICE / SUPPORTING DOCUMENTS
            </Text>
            {attachments.length > 0 ? (
              attachments.map(attachment => (
                <SupportingDocumentRow
                  key={attachment.id}
                  fileName={attachment.fileName}
                  subtitle={attachment.documentType || 'Supporting document'}
                  onPressView={() =>
                    handleViewAttachment(
                      attachment.fileName,
                      attachment.fileUrl,
                    )
                  }
                />
              ))
            ) : expense?.invoiceName ? (
              <SupportingDocumentRow
                fileName={expense.invoiceName}
                onPressView={() => handleViewAttachment(expense.invoiceName!)}
              />
            ) : (
              <Text style={styles.emptyText}>
                No supporting documents attached.
              </Text>
            )}

            {approvalSteps.length > 0 && (
              <>
                <Text style={styles.sectionTitle}>APPROVAL PROGRESS</Text>
                <ExpenseApprovalProgressCard
                  steps={approvalSteps}
                  containerStyle={styles.progressSpacing}
                />
              </>
            )}
          </ScrollView>

          {(canApprove || canReject) && (
            <View style={styles.footer}>
              {canApprove && (
                <SubmitButton
                  title="Approve"
                  onPress={() => openActionModal('approved')}
                  disabled={updatingStatus}
                  loading={updatingStatus && pendingAction === 'approved'}
                  containerStyle={styles.approveSpacing}
                />
              )}

              {canReject && (
                <TouchableOpacity
                  activeOpacity={0.85}
                  disabled={updatingStatus}
                  onPress={() => openActionModal('rejected')}
                  style={[
                    styles.rejectButton,
                    !canApprove && styles.rejectButtonStandalone,
                    updatingStatus && styles.disabledButton,
                  ]}
                >
                  {updatingStatus && pendingAction === 'rejected' ? (
                    <ActivityIndicator size="small" color={COLORS.darkText} />
                  ) : (
                    <Text style={styles.rejectButtonText}>Reject</Text>
                  )}
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>
      )}
    </SafeAreaView>
  );
};

export default ExpenseApprovalScreen;

const styles = StyleSheet.create({
  safeArea: { 
    flex: 1,
    backgroundColor: COLORS.white,
  },
  headerWrapper: {
    paddingHorizontal: wp(5),
  },
  contentWrapper: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: wp(5),
    paddingTop: hp(1),
    paddingBottom: hp(2.5),
  },
  sectionTitle: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.darkText,
    letterSpacing: 0.7,
    textTransform: 'uppercase',
    marginTop: hp(2.4),
    marginBottom: hp(0.8),
  },
  detailsBlock: {
    width: '100%',
  },
  progressSpacing: {
    marginTop: hp(0.4),
  },
  footer: {
    paddingHorizontal: wp(5),
    paddingTop: hp(1.2),
    paddingBottom: hp(2),
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.cardBorder,
  },
  approveSpacing: {
    marginTop: 0,
  },
  rejectButton: {
    width: '100%',
    height: hp(6),
    borderRadius: wp(3.5),
    borderWidth: 1.2,
    borderColor: COLORS.darkBtn,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: hp(1.4),
  },
  rejectButtonStandalone: {
    marginTop: 0,
  },
  rejectButtonText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.tiny,
    color: COLORS.darkText,
  },
  loaderContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.red,
    marginBottom: hp(1),
  },
  emptyText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
    paddingVertical: hp(0.6),
  },
  disabledButton: {
    opacity: 0.6,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'center',
    paddingHorizontal: wp(5),
  },
  modalCard: {
    backgroundColor: COLORS.white,
    borderRadius: wp(4),
    padding: wp(5),
  },
  modalTitle: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.h5,
    color: COLORS.darkText,
  },
  modalSubtitle: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.6),
    marginBottom: hp(1.4),
  },
  remarksInput: {
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    borderRadius: wp(3),
    paddingHorizontal: wp(3.5),
    paddingVertical: hp(1.2),
    minHeight: hp(10),
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
    backgroundColor: COLORS.white,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: hp(2),
    gap: wp(3),
  },
  modalCancelButton: {
    paddingHorizontal: wp(4),
    height: hp(5),
    borderRadius: wp(2.5),
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCancelText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  modalConfirmButton: {
    paddingHorizontal: wp(5),
    height: hp(5),
    borderRadius: wp(2.5),
    backgroundColor: COLORS.greenPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: wp(24),
  },
  modalRejectButton: {
    backgroundColor: COLORS.red,
  },
  modalConfirmText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.white,
  },
});
