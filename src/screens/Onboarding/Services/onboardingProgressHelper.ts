import {
  MAIN_TAB_NAVIGATOR,
  PROFILE_SCREEN,
  SELECT_SOCIETY_SCREEN,
  SOCIETY_ADDRESS_SCREEN,
  SOCIETY_BASICS_SCREEN,
  SOCIETY_CONTACT_SCREEN,
  SOCIETY_DOCUMENTS_SCREEN,
  SOCIETY_STRUCTURE_SCREEN,
} from '../../../navigations/url';

export const STEP_TO_SCREEN_MAP: Record<string, string> = {
  profile: PROFILE_SCREEN,
  user_profile: PROFILE_SCREEN,
  select_society: SELECT_SOCIETY_SCREEN,
  society_select: SELECT_SOCIETY_SCREEN,
  selectsociety: SELECT_SOCIETY_SCREEN,
  basics: SOCIETY_BASICS_SCREEN,
  society: SOCIETY_BASICS_SCREEN,
  society_basics: SOCIETY_BASICS_SCREEN,
  societybasics: SOCIETY_BASICS_SCREEN,
  society_details: SOCIETY_BASICS_SCREEN,
  societydetails: SOCIETY_BASICS_SCREEN,
  address: SOCIETY_ADDRESS_SCREEN,
  society_address: SOCIETY_ADDRESS_SCREEN,
  societyaddress: SOCIETY_ADDRESS_SCREEN,
  details: SOCIETY_STRUCTURE_SCREEN,
  structure: SOCIETY_STRUCTURE_SCREEN,
  society_structure: SOCIETY_STRUCTURE_SCREEN,
  societystructure: SOCIETY_STRUCTURE_SCREEN,
  amenities: SOCIETY_STRUCTURE_SCREEN,
  gates: SOCIETY_STRUCTURE_SCREEN,
  info: SOCIETY_CONTACT_SCREEN,
  contact: SOCIETY_CONTACT_SCREEN,
  society_info: SOCIETY_CONTACT_SCREEN,
  societyinfo: SOCIETY_CONTACT_SCREEN,
  society_contact: SOCIETY_CONTACT_SCREEN,
  societycontact: SOCIETY_CONTACT_SCREEN,
  documents: SOCIETY_DOCUMENTS_SCREEN,
  society_documents: SOCIETY_DOCUMENTS_SCREEN,
  societydocuments: SOCIETY_DOCUMENTS_SCREEN,
};

const STEP_LABELS: Record<string, string> = {
  [SELECT_SOCIETY_SCREEN]: 'Select Society',
  [PROFILE_SCREEN]: 'Profile',
  [SOCIETY_BASICS_SCREEN]: 'Society Details',
  [SOCIETY_ADDRESS_SCREEN]: 'Society Address',
  [SOCIETY_STRUCTURE_SCREEN]: 'Amenities & Gates',
  [SOCIETY_CONTACT_SCREEN]: 'Society Info',
  [SOCIETY_DOCUMENTS_SCREEN]: 'Documents',
};

export interface ResolvedOnboardingDestination {
  screen: string;
  isCompleted: boolean;
  societyId?: number | string;
  completionPercentage: number;
  nextStepLabel: string;
}

export const resolveOnboardingDestination = (
  progress: any,
): ResolvedOnboardingDestination => {
  const data = progress?.data?.data ?? progress?.data ?? progress;
  const societyId =
    data?.societyId ?? data?.society?.id ?? data?.society_id ?? undefined;
  const completionPercentage = Math.max(
    0,
    Math.min(100, Math.round(Number(data?.completionPercentage ?? 0) || 0)),
  );

  const isCompleted = Boolean(
    data?.isCompleted ??
      data?.isOnboardingCompleted ??
      data?.onboardingCompleted ??
      data?.completed,
  );
  if (isCompleted) {
    return {
      screen: MAIN_TAB_NAVIGATOR,
      isCompleted: true,
      societyId,
      completionPercentage: 100,
      nextStepLabel: 'Completed',
    };
  }

  const completedSteps = Array.isArray(data?.completedSteps)
    ? data.completedSteps
    : [];

  if (completionPercentage === 0 && completedSteps.length === 0 && !societyId) {
    return {
      screen: SELECT_SOCIETY_SCREEN,
      isCompleted: false,
      societyId,
      completionPercentage: 0,
      nextStepLabel: STEP_LABELS[SELECT_SOCIETY_SCREEN],
    };
  }

  const rawStep =
    data?.nextScreen ??
    data?.nextStep ??
    data?.currentStep ??
    data?.pendingStep ??
    data?.incompleteStep ??
    data?.step ??
    data?.stage;

  if (typeof rawStep === 'string') {
    const normalized = rawStep.trim().toLowerCase().replace(/[\s-]+/g, '_');
    if (
      normalized === 'completed' ||
      normalized === 'done' ||
      normalized === 'home'
    ) {
      return {
        screen: MAIN_TAB_NAVIGATOR,
        isCompleted: true,
        societyId,
        completionPercentage: 100,
        nextStepLabel: 'Completed',
      };
    }
    if (STEP_TO_SCREEN_MAP[normalized]) {
      const screen = STEP_TO_SCREEN_MAP[normalized];
      return {
        screen,
        isCompleted: false,
        societyId,
        completionPercentage,
        nextStepLabel: STEP_LABELS[screen] || 'Continue Setup',
      };
    }
  }

  if (typeof rawStep === 'number') {
    const orderedSteps = [
      PROFILE_SCREEN,
      SOCIETY_BASICS_SCREEN,
      SOCIETY_ADDRESS_SCREEN,
      SOCIETY_STRUCTURE_SCREEN,
      SOCIETY_CONTACT_SCREEN,
      SOCIETY_DOCUMENTS_SCREEN,
    ];
    if (rawStep >= 0 && rawStep < orderedSteps.length) {
      const screen = orderedSteps[rawStep];
      return {
        screen,
        isCompleted: false,
        societyId,
        completionPercentage,
        nextStepLabel: STEP_LABELS[screen] || 'Continue Setup',
      };
    }
  }

  const stepChecks: Array<[boolean | undefined, string]> = [
    [
      data?.profileCompleted ?? data?.isProfileCompleted ?? data?.hasProfile,
      PROFILE_SCREEN,
    ],
    [
      data?.basicsCompleted ??
        data?.societyBasicsCompleted ??
        data?.societyCreated,
      SOCIETY_BASICS_SCREEN,
    ],
    [
      data?.addressCompleted ?? data?.societyAddressCompleted,
      SOCIETY_ADDRESS_SCREEN,
    ],
    [
      data?.detailsCompleted ??
        data?.structureCompleted ??
        data?.societyDetailsCompleted ??
        data?.societyStructureCompleted,
      SOCIETY_STRUCTURE_SCREEN,
    ],
    [
      data?.infoCompleted ??
        data?.contactCompleted ??
        data?.societyInfoCompleted ??
        data?.societyContactCompleted,
      SOCIETY_CONTACT_SCREEN,
    ],
    [
      data?.documentsCompleted ?? data?.societyDocumentsCompleted,
      SOCIETY_DOCUMENTS_SCREEN,
    ],
  ];

  for (const [done, screen] of stepChecks) {
    if (done === false) {
      return {
        screen,
        isCompleted: false,
        societyId,
        completionPercentage,
        nextStepLabel: STEP_LABELS[screen] || 'Continue Setup',
      };
    }
  }

  return {
    screen: SELECT_SOCIETY_SCREEN,
    isCompleted: false,
    societyId,
    completionPercentage,
    nextStepLabel: STEP_LABELS[SELECT_SOCIETY_SCREEN],
  };
};
