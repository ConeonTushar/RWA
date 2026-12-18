import { RootState } from '../../../stores/Store';

export const selectMoneyLoading = (state: RootState) => state.money.loading;

export const selectMoneyError = (state: RootState) => state.money.error;

export const selectFinancialOverview = (state: RootState) =>
  state.money.overview;

export const selectDuesLoading = (state: RootState) => state.money.duesLoading;

export const selectDuesLoadingMore = (state: RootState) =>
  state.money.duesLoadingMore;

export const selectDuesError = (state: RootState) => state.money.duesError;

export const selectDuesFlats = (state: RootState) => state.money.duesFlats;

export const selectDuesPagination = (state: RootState) =>
  state.money.duesPagination;

export const selectFlatLedger = (state: RootState) => state.money.flatLedger;

export const selectFlatLedgerLoading = (state: RootState) =>
  state.money.ledgerLoading;

export const selectFlatLedgerLoadingMore = (state: RootState) =>
  state.money.ledgerLoadingMore;

export const selectFlatLedgerError = (state: RootState) =>
  state.money.ledgerError;

export const selectRecordingPayment = (state: RootState) =>
  state.money.recordingPayment;

export const selectRecordPaymentError = (state: RootState) =>
  state.money.recordPaymentError;

export const selectChargeWaiverReasons = (state: RootState) =>
  state.money.chargeWaiverReasons;

export const selectChargeWaiverReasonsLoading = (state: RootState) =>
  state.money.chargeWaiverReasonsLoading;

export const selectChargeWaiverReasonsError = (state: RootState) =>
  state.money.chargeWaiverReasonsError;

export const selectCreatingAdjustment = (state: RootState) =>
  state.money.creatingAdjustment;

export const selectCreateAdjustmentError = (state: RootState) =>
  state.money.createAdjustmentError;

export const selectAddingExpense = (state: RootState) =>
  state.money.addingExpense;

export const selectAddExpenseError = (state: RootState) =>
  state.money.addExpenseError;

export const selectExpenseCategories = (state: RootState) =>
  state.money.expenseCategories;

export const selectExpenseCategoriesLoading = (state: RootState) =>
  state.money.expenseCategoriesLoading;

export const selectExpenseCategoriesError = (state: RootState) =>
  state.money.expenseCategoriesError;

export const selectExpenseSummary = (state: RootState) =>
  state.money.expenseSummary;

export const selectExpenseSummaryLoading = (state: RootState) =>
  state.money.expenseSummaryLoading;

export const selectExpenseSummaryError = (state: RootState) =>
  state.money.expenseSummaryError;

export const selectExpenseApprovalDetail = (state: RootState) =>
  state.money.expenseApprovalDetail;

export const selectExpenseApprovalDetailLoading = (state: RootState) =>
  state.money.expenseApprovalDetailLoading;

export const selectExpenseApprovalDetailError = (state: RootState) =>
  state.money.expenseApprovalDetailError;

export const selectUpdatingExpenseStatus = (state: RootState) =>
  state.money.updatingExpenseStatus;

export const selectUpdateExpenseStatusError = (state: RootState) =>
  state.money.updateExpenseStatusError;

export const selectReportsSummary = (state: RootState) =>
  state.money.reportsSummary;

export const selectReportsSummaryLoading = (state: RootState) =>
  state.money.reportsSummaryLoading;

export const selectReportsSummaryError = (state: RootState) =>
  state.money.reportsSummaryError;

export const selectReminderOptions = (state: RootState) =>
  state.money.reminderOptions;

export const selectReminderOptionsLoading = (state: RootState) =>
  state.money.reminderOptionsLoading;

export const selectReminderOptionsError = (state: RootState) =>
  state.money.reminderOptionsError;

export const selectSendingReminders = (state: RootState) =>
  state.money.sendingReminders;

export const selectSendRemindersError = (state: RootState) =>
  state.money.sendRemindersError;

export const selectBillRules = (state: RootState) => state.money.billRules;

export const selectBillRulesLoading = (state: RootState) =>
  state.money.billRulesLoading;

export const selectBillRulesError = (state: RootState) =>
  state.money.billRulesError;

export const selectBillRulesPagination = (state: RootState) =>
  state.money.billRulesPagination;

export const selectBillRuleDetail = (state: RootState) =>
  state.money.billRuleDetail;

export const selectBillRuleDetailLoading = (state: RootState) =>
  state.money.billRuleDetailLoading;

export const selectBillRuleDetailError = (state: RootState) =>
  state.money.billRuleDetailError;

export const selectCreatingBillRule = (state: RootState) =>
  state.money.creatingBillRule;

export const selectUpdatingBillRule = (state: RootState) =>
  state.money.updatingBillRule;

export const selectDeletingBillRule = (state: RootState) =>
  state.money.deletingBillRule;

export const selectDeletingFlatBill = (state: RootState) =>
  state.money.deletingFlatBill;
