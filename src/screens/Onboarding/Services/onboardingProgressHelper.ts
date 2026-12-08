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
  member_details: PROFILE_SCREEN,
  memberdetails: PROFILE_SCREEN,
  select_society: SELECT_SOCIETY_SCREEN,
  society_select: SELECT_SOCIETY_SCREEN,
  selectsociety: SELECT_SOCIETY_SCREEN,
  society: SOCIETY_BASICS_SCREEN,
  society_details: SOCIETY_BASICS_SCREEN,
  societydetails: SOCIETY_BASICS_SCREEN,
  basics: SOCIETY_STRUCTURE_SCREEN,
  society_basics: SOCIETY_STRUCTURE_SCREEN,
  societybasics: SOCIETY_STRUCTURE_SCREEN,
  details: SOCIETY_STRUCTURE_SCREEN,
  structure: SOCIETY_STRUCTURE_SCREEN,
  society_structure: SOCIETY_STRUCTURE_SCREEN,
  societystructure: SOCIETY_STRUCTURE_SCREEN,
  amenities: SOCIETY_STRUCTURE_SCREEN,
  gates: SOCIETY_STRUCTURE_SCREEN,
  address: SOCIETY_ADDRESS_SCREEN,
  society_address: SOCIETY_ADDRESS_SCREEN,
  societyaddress: SOCIETY_ADDRESS_SCREEN,
  documents: SOCIETY_DOCUMENTS_SCREEN,
  society_documents: SOCIETY_DOCUMENTS_SCREEN,
  societydocuments: SOCIETY_DOCUMENTS_SCREEN,
  info: SOCIETY_CONTACT_SCREEN,
  contact: SOCIETY_CONTACT_SCREEN,
  society_info: SOCIETY_CONTACT_SCREEN,
  societyinfo: SOCIETY_CONTACT_SCREEN,
  society_contact: SOCIETY_CONTACT_SCREEN,
  societycontact: SOCIETY_CONTACT_SCREEN,
};

const STEP_LABELS: Record<string, string> = {
  [SELECT_SOCIETY_SCREEN]: 'Select Society',
  [PROFILE_SCREEN]: 'Your Profile',
  [SOCIETY_BASICS_SCREEN]: 'Society Details',
  [SOCIETY_STRUCTURE_SCREEN]: 'Structure & Amenities',
  [SOCIETY_ADDRESS_SCREEN]: 'Society Address',
  [SOCIETY_DOCUMENTS_SCREEN]: 'Society Documents',
  [SOCIETY_CONTACT_SCREEN]: 'Society Contact & Info',
};

export interface ResolvedOnboardingDestination {
  screen: string;
  isCompleted: boolean;
  isVerified: boolean;
  societyId?: number | string;
  completionPercentage: number;
  nextStepLabel: string;
}

export type RegistrationStepStatus = 'completed' | 'current' | 'pending';

export interface RegistrationStepItem {
  key: string;
  stepNumber: number;
  screen: string;
  title: string;
  description: string;
  iconName: string;
  requiresSocietyId: boolean;
  status: RegistrationStepStatus;
}

const REGISTRATION_STEPS_CONFIG: Array<Omit<RegistrationStepItem, 'status'>> = [
  {
    key: 'memberDetails',
    stepNumber: 1,
    screen: PROFILE_SCREEN,
    title: 'Your Profile',
    description: 'Full name, mobile, email & role',
    iconName: 'user',
    requiresSocietyId: false,
  },
  {
    key: 'societyDetails',
    stepNumber: 2,
    screen: SOCIETY_BASICS_SCREEN,
    title: 'Society Details',
    description: 'Society name, type & registration type',
    iconName: 'home',
    requiresSocietyId: false,
  },
  {
    key: 'societyBasics',
    stepNumber: 3,
    screen: SOCIETY_STRUCTURE_SCREEN,
    title: 'Structure & Amenities',
    description: 'Independent houses, towers, flats, gates & amenities',
    iconName: 'layers',
    requiresSocietyId: true,
  },
  {
    key: 'societyAddress',
    stepNumber: 4,
    screen: SOCIETY_ADDRESS_SCREEN,
    title: 'Society Address',
    description: 'Society address details',
    iconName: 'map-pin',
    requiresSocietyId: true,
  },
  {
    key: 'documents',
    stepNumber: 5,
    screen: SOCIETY_DOCUMENTS_SCREEN,
    title: 'Society Documents',
    description: 'Registration certificate, bylaws & ID proof front/back',
    iconName: 'file-text',
    requiresSocietyId: true,
  },
  {
    key: 'societyInfo',
    stepNumber: 6,
    screen: SOCIETY_CONTACT_SCREEN,
    title: 'Society Contact & Info',
    description: 'Office phone & contact details',
    iconName: 'phone',
    requiresSocietyId: true,
  },
];

const mapRawStepToScreen = (rawStep: unknown): string | null => {
  if (typeof rawStep === 'string') {
    const normalized = rawStep.trim().toLowerCase().replace(/[\s-]+/g, '_');
    return STEP_TO_SCREEN_MAP[normalized] ?? null;
  }
  if (typeof rawStep === 'number') {
    const config =
      REGISTRATION_STEPS_CONFIG[rawStep] ??
      REGISTRATION_STEPS_CONFIG[rawStep - 1];
    return config?.screen ?? null;
  }
  return null;
};

export const getRegistrationStepsStatus = (
  progress: any,
): {
  steps: RegistrationStepItem[];
  completedCount: number;
  totalSteps: number;
  destination: ResolvedOnboardingDestination;
} => {
  const data = progress?.data?.data ?? progress?.data ?? progress;
  const destination = resolveOnboardingDestination(progress);

  if (destination.isCompleted) {
    return {
      steps: REGISTRATION_STEPS_CONFIG.map(step => ({
        ...step,
        status: 'completed',
      })),
      completedCount: REGISTRATION_STEPS_CONFIG.length,
      totalSteps: REGISTRATION_STEPS_CONFIG.length,
      destination,
    };
  }

  const completedScreenSet = new Set<string>();
  const pendingScreenSet = new Set<string>();

  if (Array.isArray(data?.completedSteps)) {
    for (const item of data.completedSteps) {
      const mapped = mapRawStepToScreen(item);
      if (mapped) {
        completedScreenSet.add(mapped);
      }
    }
  }

  if (Array.isArray(data?.pendingSteps)) {
    for (const item of data.pendingSteps) {
      const mapped = mapRawStepToScreen(item);
      if (mapped) {
        pendingScreenSet.add(mapped);
      }
    }
  }

  const flagChecks: Array<[boolean | undefined, string]> = [
    [
      data?.profileCompleted ??
        data?.isProfileCompleted ??
        data?.hasProfile ??
        data?.memberDetailsCompleted,
      PROFILE_SCREEN,
    ],
    [
      data?.societyDetailsCompleted ?? data?.societyCreated,
      SOCIETY_BASICS_SCREEN,
    ],
    [
      data?.basicsCompleted ??
        data?.societyBasicsCompleted ??
        data?.detailsCompleted ??
        data?.structureCompleted ??
        data?.societyStructureCompleted,
      SOCIETY_STRUCTURE_SCREEN,
    ],
    [
      data?.addressCompleted ?? data?.societyAddressCompleted,
      SOCIETY_ADDRESS_SCREEN,
    ],
    [
      data?.documentsCompleted ?? data?.societyDocumentsCompleted,
      SOCIETY_DOCUMENTS_SCREEN,
    ],
    [
      data?.infoCompleted ??
        data?.contactCompleted ??
        data?.societyInfoCompleted ??
        data?.societyContactCompleted,
      SOCIETY_CONTACT_SCREEN,
    ],
  ];

  for (const [done, screen] of flagChecks) {
    if (done === true) {
      completedScreenSet.add(screen);
    } else if (done === false) {
      pendingScreenSet.add(screen);
    }
  }

  const nextScreenIndex = REGISTRATION_STEPS_CONFIG.findIndex(
    step => step.screen === destination.screen,
  );

  const steps: RegistrationStepItem[] = REGISTRATION_STEPS_CONFIG.map(
    (step, index) => {
      let status: RegistrationStepStatus = 'pending';

      if (completedScreenSet.has(step.screen)) {
        status = 'completed';
      } else if (pendingScreenSet.has(step.screen)) {
        status = step.screen === destination.screen ? 'current' : 'pending';
      } else if (nextScreenIndex !== -1) {
        if (index < nextScreenIndex) {
          status = 'completed';
        } else if (index === nextScreenIndex) {
          status = 'current';
        } else {
          status = 'pending';
        }
      } else if (index === 0) {
        status = 'current';
      }

      return {
        ...step,
        status,
      };
    },
  );

  const firstIncompleteIndex = steps.findIndex(
    step => step.status !== 'completed',
  );
  if (firstIncompleteIndex !== -1) {
    steps.forEach((step, idx) => {
      if (step.status !== 'completed') {
        step.status = idx === firstIncompleteIndex ? 'current' : 'pending';
      }
    });
  }

  const completedCount = steps.filter(s => s.status === 'completed').length;

  return {
    steps,
    completedCount,
    totalSteps: REGISTRATION_STEPS_CONFIG.length,
    destination,
  };
};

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
  const isVerified = data?.isVerified !== false;

  const isRegCompleted = Boolean(
    data?.isCompleted ??
      data?.isOnboardingCompleted ??
      data?.onboardingCompleted ??
      data?.completed,
  );
  const isCompleted = isRegCompleted && isVerified;
  if (isCompleted) {
    return {
      screen: MAIN_TAB_NAVIGATOR,
      isCompleted: true,
      isVerified: true,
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
      isVerified,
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
        screen: isVerified ? MAIN_TAB_NAVIGATOR : PROFILE_SCREEN,
        isCompleted: isVerified,
        isVerified,
        societyId,
        completionPercentage: isVerified ? 100 : completionPercentage,
        nextStepLabel: isVerified ? 'Completed' : 'Verification Pending',
      };
    }
    if (STEP_TO_SCREEN_MAP[normalized]) {
      const screen = STEP_TO_SCREEN_MAP[normalized];
      return {
        screen,
        isCompleted: false,
        isVerified,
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
      SOCIETY_STRUCTURE_SCREEN,
      SOCIETY_ADDRESS_SCREEN,
      SOCIETY_DOCUMENTS_SCREEN,
      SOCIETY_CONTACT_SCREEN,
    ];
    const zeroBasedIndex = rawStep - 1;
    if (zeroBasedIndex >= 0 && zeroBasedIndex < orderedSteps.length) {
      const screen = orderedSteps[zeroBasedIndex];
      return {
        screen,
        isCompleted: false,
        isVerified,
        societyId,
        completionPercentage,
        nextStepLabel: STEP_LABELS[screen] || 'Continue Setup',
      };
    }
  }

  const stepChecks: Array<[boolean | undefined, string]> = [
    [
      data?.profileCompleted ??
        data?.isProfileCompleted ??
        data?.hasProfile ??
        data?.memberDetailsCompleted,
      PROFILE_SCREEN,
    ],
    [
      data?.societyDetailsCompleted ?? data?.societyCreated,
      SOCIETY_BASICS_SCREEN,
    ],
    [
      data?.basicsCompleted ??
        data?.societyBasicsCompleted ??
        data?.detailsCompleted ??
        data?.structureCompleted ??
        data?.societyStructureCompleted,
      SOCIETY_STRUCTURE_SCREEN,
    ],
    [
      data?.addressCompleted ?? data?.societyAddressCompleted,
      SOCIETY_ADDRESS_SCREEN,
    ],
    [
      data?.documentsCompleted ?? data?.societyDocumentsCompleted,
      SOCIETY_DOCUMENTS_SCREEN,
    ],
    [
      data?.infoCompleted ??
        data?.contactCompleted ??
        data?.societyInfoCompleted ??
        data?.societyContactCompleted,
      SOCIETY_CONTACT_SCREEN,
    ],
  ];

  for (const [done, screen] of stepChecks) {
    if (done === false) {
      return {
        screen,
        isCompleted: false,
        isVerified,
        societyId,
        completionPercentage,
        nextStepLabel: STEP_LABELS[screen] || 'Continue Setup',
      };
    }
  }

  return {
    screen: SELECT_SOCIETY_SCREEN,
    isCompleted: false,
    isVerified,
    societyId,
    completionPercentage,
    nextStepLabel: STEP_LABELS[SELECT_SOCIETY_SCREEN],
  };
};
