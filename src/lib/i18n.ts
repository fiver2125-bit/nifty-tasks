import { Language, TaskCategory } from '../types';

export interface TranslationStrings {
  brand: string;
  nav: {
    marketplace: string;
    howItWorks: string;
    dashboard: string;
    help: string;
    contact: string;
    profile: string;
    signIn: string;
    register: string;
    signOut: string;
    workerHub: string;
    employerHub: string;
    createTask: string;
    submissions: string;
    wallet: string;
    withdrawals: string;
    paymentMethods: string;
    adminConsole: string;
    terms: string;
    privacy: string;
    reportTask: string;
  };
  categories: Record<TaskCategory, string>;
  categoryDescriptions: Record<TaskCategory, string>;
  proofTypes: {
    text: string;
    url: string;
    screenshot: string;
  };
  statuses: {
    active: string;
    paused: string;
    completed: string;
    removed: string;
    pending: string;
    approved: string;
    rejected: string;
    paid: string;
    open: string;
    resolved: string;
    dismissed: string;
    suspended: string;
  };
  landing: {
    heroEyebrow: string;
    heroTitle: string;
    heroSubtitle: string;
    heroPrimaryCta: string;
    heroSecondaryCta: string;
    stat1Label: string;
    stat1Value: string;
    stat2Label: string;
    stat2Value: string;
    stat3Label: string;
    stat3Value: string;
    stat4Label: string;
    stat4Value: string;
    categoriesTitle: string;
    categoriesSubtitle: string;
    workflowTitle: string;
    workflowSubtitle: string;
    workerStep1Title: string;
    workerStep1Desc: string;
    workerStep2Title: string;
    workerStep2Desc: string;
    workerStep3Title: string;
    workerStep3Desc: string;
    employerStep1Title: string;
    employerStep1Desc: string;
    employerStep2Title: string;
    employerStep2Desc: string;
    employerStep3Title: string;
    employerStep3Desc: string;
    featuredTitle: string;
    featuredSubtitle: string;
    viewAllTasks: string;
    mvpBannerTitle: string;
    mvpBannerBody: string;
  };
  marketplace: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    allCategories: string;
    sortNewest: string;
    sortHighestReward: string;
    sortMostSlots: string;
    rewardPerTask: string;
    slotsRemaining: string;
    viewTask: string;
    emptyTitle: string;
    emptyDesc: string;
    clearFilters: string;
    deadline: string;
  };
  taskDetail: {
    backToMarketplace: string;
    postedBy: string;
    reward: string;
    slots: string;
    deadline: string;
    proofRequired: string;
    descriptionHeading: string;
    instructionsHeading: string;
    submitProofHeading: string;
    alreadySubmitted: string;
    ownTaskNotice: string;
    employerCannotSubmitNotice: string;
    signInToSubmit: string;
    proofTextLabel: string;
    proofTextPlaceholder: string;
    proofUrlLabel: string;
    proofUrlPlaceholder: string;
    screenshotUrlLabel: string;
    screenshotUrlPlaceholder: string;
    submitProofBtn: string;
    submitting: string;
    submittedSuccess: string;
    reportThisTask: string;
    taskClosedNotice: string;
  };
  auth: {
    loginTitle: string;
    loginSubtitle: string;
    continueWithGoogle: string;
    registerTitle: string;
    registerSubtitle: string;
    roleLabel: string;
    roleWorker: string;
    roleWorkerDesc: string;
    roleEmployer: string;
    roleEmployerDesc: string;
    displayNameLabel: string;
    districtLabel: string;
    languageLabel: string;
    bioLabel: string;
    bioPlaceholder: string;
    termsAgree: string;
    completeRegistration: string;
    googleStepTitle: string;
    googleStepDesc: string;
    switchToRegister: string;
    switchToLogin: string;
    authNote: string;
  };
  profile: {
    title: string;
    subtitle: string;
    emailLabel: string;
    roleLockedHint: string;
    accountStatusLabel: string;
    saveBtn: string;
    savedSuccess: string;
    quickLinksHeading: string;
  };
  worker: {
    title: string;
    subtitle: string;
    availableBalance: string;
    pendingWithdrawals: string;
    totalEarned: string;
    submittedCount: string;
    recentSubmissions: string;
    recentTransactions: string;
    recentWithdrawals: string;
    recommendedTasks: string;
    browseMarketplace: string;
    viewWallet: string;
    requestPayout: string;
    profileSettings: string;
    helpAndSupport: string;
    roleNotice: string;
  };
  employer: {
    title: string;
    subtitle: string;
    activeTasks: string;
    completedTasks: string;
    committedBudget: string;
    remainingBudget: string;
    pendingReviews: string;
    approvedSubmissions: string;
    newTaskBtn: string;
    myTasksHeading: string;
    reviewQueueHeading: string;
    submissionFilterPending: string;
    submissionFilterApproved: string;
    submissionFilterRejected: string;
    approveBtn: string;
    rejectBtn: string;
    reviewNotePlaceholder: string;
    pauseTask: string;
    resumeTask: string;
    noTasksTitle: string;
    noTasksDesc: string;
    noPendingReviews: string;
    roleNotice: string;
  };
  createTask: {
    title: string;
    subtitle: string;
    taskTitleLabel: string;
    taskTitlePlaceholder: string;
    categoryLabel: string;
    descriptionLabel: string;
    descriptionPlaceholder: string;
    instructionsLabel: string;
    instructionsPlaceholder: string;
    proofTypeLabel: string;
    rewardLkrLabel: string;
    maxWorkersLabel: string;
    deadlineLabel: string;
    totalBudgetLabel: string;
    policyConfirm: string;
    prohibitedNotice: string;
    newTasksDisabledNotice: string;
    publishBtn: string;
    publishing: string;
  };
  wallet: {
    title: string;
    subtitle: string;
    mvpDisclaimerTitle: string;
    mvpDisclaimerBody: string;
    availableBalance: string;
    pendingPayouts: string;
    totalEarned: string;
    totalWithdrawn: string;
    ledgerHeading: string;
    approvedRewardsTab: string;
    allLedgerTab: string;
    withdrawalHistoryTab: string;
    dateCol: string;
    typeCol: string;
    descCol: string;
    amountCol: string;
    noLedgerEntries: string;
  };
  withdrawals: {
    title: string;
    subtitle: string;
    requestFormTitle: string;
    amountLabel: string;
    methodLabel: string;
    savedAccountLabel: string;
    noSavedAccountsNotice: string;
    addMethodCta: string;
    manageMethodsBtn: string;
    methodDisabledNotice: string;
    duplicatePendingNotice: string;
    submitRequestBtn: string;
    reviewConfirmTitle: string;
    reviewConfirmNote: string;
    confirmAndSubmitBtn: string;
    minWithdrawalHint: string;
    historyTitle: string;
    noWithdrawals: string;
    paymentRef: string;
    adminNote: string;
    manualPayoutNotice: string;
  };
  paymentMethods: {
    title: string;
    subtitle: string;
    addNewTitle: string;
    editTitle: string;
    selectMethodLabel: string;
    globalWalletsGroup: string;
    cryptoGroup: string;
    localGroup: string;
    preferredBadge: string;
    setPreferredBtn: string;
    editBtn: string;
    removeBtn: string;
    saveAccountBtn: string;
    cancelEditBtn: string;
    savedEmpty: string;
    savedSuccess: string;
    removedSuccess: string;
    availabilityNotice: string;
    securityNotice: string;
    cryptoWarning: string;
    minLimitLabel: string;
    disabledTag: string;
    fields: {
      email: string;
      accountHolderName: string;
      customerId: string;
      usernameOrEmail: string;
      faucetCoin: string;
      payoutNote: string;
      binancePayId: string;
      emailOrPhone: string;
      perfectMoneyId: string;
      network: string;
      walletAddress: string;
      confirmWalletAddress: string;
      bankName: string;
      accountNumber: string;
      branch: string;
      swiftCode: string;
      mobileNumber: string;
      setPreferredCheckbox: string;
    };
  };
  admin: {
    title: string;
    subtitle: string;
    unauthorized: string;
    stats: {
      totalUsers: string;
      workersEmployers: string;
      activeTasks: string;
      pendingSubs: string;
      pendingWithdrawals: string;
      openReports: string;
      openSupport: string;
      totalEarnedLedger: string;
    };
    tabs: {
      withdrawals: string;
      paymentConfig: string;
      wallets: string;
      tasks: string;
      submissions: string;
      reports: string;
      users: string;
      support: string;
      settings: string;
    };
    userFilterAll: string;
    userFilterWorkers: string;
    userFilterEmployers: string;
    approvePayout: string;
    markPaid: string;
    rejectPayout: string;
    paymentRefPlaceholder: string;
    adminNotePlaceholder: string;
    exportCsvBtn: string;
    auditTrailHeading: string;
    recipientDetailsHeading: string;
    methodEnableToggle: string;
    methodMinWithdrawalLabel: string;
    savePaymentConfigBtn: string;
    manualAdjustmentTitle: string;
    targetUserIdLabel: string;
    adjustmentAmountLabel: string;
    adjustmentDescLabel: string;
    applyAdjustmentBtn: string;
    settingsTitle: string;
    minWithdrawalLabel: string;
    allowNewTasksLabel: string;
    supportEmailLabel: string;
    enabledCategoriesLabel: string;
    announcementEnLabel: string;
    announcementSiLabel: string;
    saveSettingsBtn: string;
    settingsSaved: string;
    replyPlaceholder: string;
    markResolvedBtn: string;
  };
  notifications: {
    title: string;
    markAllRead: string;
    empty: string;
  };
  info: {
    helpTitle: string;
    termsTitle: string;
    privacyTitle: string;
    reportTitle: string;
    reportSubtitle: string;
    reportTaskIdLabel: string;
    reportReasonLabel: string;
    reportDetailsLabel: string;
    reportSubmitBtn: string;
    contactTitle: string;
    contactSubtitle: string;
    contactSubjectLabel: string;
    contactMessageLabel: string;
    contactSubmitBtn: string;
    contactSuccess: string;
    contactHistoryTitle: string;
    contactEmpty: string;
  };
  common: {
    loading: string;
    save: string;
    cancel: string;
    confirm: string;
    retry: string;
    noData: string;
    lkr: string;
    offlineError: string;
    suspendedNotice: string;
  };
}

export const translations: Record<Language, TranslationStrings> = {
  en: {
    brand: 'NIFTY TASKS',
    nav: {
      marketplace: 'Marketplace',
      howItWorks: 'How It Works',
      dashboard: 'Dashboard',
      help: 'Help',
      contact: 'Contact Us',
      profile: 'Profile Settings',
      signIn: 'Sign In',
      register: 'Create Account',
      signOut: 'Sign Out',
      workerHub: 'Worker Hub',
      employerHub: 'Employer Hub',
      createTask: 'Create Task',
      submissions: 'Submissions',
      wallet: 'Wallet Ledger',
      withdrawals: 'Withdrawals',
      paymentMethods: 'Payment Methods',
      adminConsole: 'Admin Console',
      terms: 'Terms',
      privacy: 'Privacy',
      reportTask: 'Report Task',
    },
    categories: {
      website_testing: 'Website Testing',
      surveys: 'Surveys',
      research: 'Research',
      data_collection: 'Data Collection',
      content_review: 'Content Review',
      genuine_feedback: 'Genuine Feedback',
    },
    categoryDescriptions: {
      website_testing: 'Test checkout flows, mobile layouts, and broken links with structured bug notes.',
      surveys: 'Complete verified consumer and product questionnaires from Sri Lankan and regional teams.',
      research: 'Gather verified public business directories, pricing comparisons, and market references.',
      data_collection: 'Label, categorize, and structure clean datasets with clear verification criteria.',
      content_review: 'Proofread Sinhala and English copy, check readability, and verify factual clarity.',
      genuine_feedback: 'Provide honest, constructive UX evaluations on prototypes, apps, and landing pages.',
    },
    proofTypes: {
      text: 'Written Text Proof',
      url: 'Live URL Proof',
      screenshot: 'Screenshot Link Proof',
    },
    statuses: {
      active: 'Active',
      paused: 'Paused',
      completed: 'Completed',
      removed: 'Removed',
      pending: 'Pending Review',
      approved: 'Approved',
      rejected: 'Rejected',
      paid: 'Paid',
      open: 'Open',
      resolved: 'Resolved',
      dismissed: 'Dismissed',
      suspended: 'Suspended',
    },
    landing: {
      heroEyebrow: 'Sri Lanka Microtask Marketplace · LKR Ledger',
      heroTitle: 'Structured digital microtasks with transparent LKR rewards.',
      heroSubtitle:
        'Connect Sri Lankan workers and digital teams for real website testing, research, surveys, data collection, and genuine product feedback—tracked in an auditable LKR ledger.',
      heroPrimaryCta: 'Browse Open Tasks',
      heroSecondaryCta: 'Post a Task',
      stat1Label: 'Settlement Currency',
      stat1Value: 'LKR (Rs.)',
      stat2Label: 'Allowed Categories',
      stat2Value: '6 Verified',
      stat3Label: 'Languages Supported',
      stat3Value: 'EN & සිංහල',
      stat4Label: 'Minimum Payout',
      stat4Value: 'Rs. 500.00',
      categoriesTitle: 'Legitimate task categories only',
      categoriesSubtitle:
        'We strictly prohibit paid fake YouTube views, likes, subscribers, comments, or manipulated social engagement.',
      workflowTitle: 'How NIFTY TASKS operates',
      workflowSubtitle:
        'Clear steps from task publication to proof verification and manual LKR payout settlement.',
      workerStep1Title: '01. Select a verified task',
      workerStep1Desc:
        'Review exact instructions, proof format (text, URL, or screenshot link), and the LKR reward per approved submission.',
      workerStep2Title: '02. Submit verifiable proof',
      workerStep2Desc:
        'Complete the work honestly and submit structured evidence directly to the employer review queue.',
      workerStep3Title: '03. Track ledger & request payout',
      workerStep3Desc:
        'Approved rewards credit your LKR ledger. Request manual payouts via Payoneer, FaucetPay, Skrill, PayPal, Binance Pay, Perfect Money, crypto, Local Bank Transfer, eZ Cash, or mCash.',
      employerStep1Title: '01. Define scope & LKR budget',
      employerStep1Desc:
        'Publish clear instructions, choose proof requirements, and set reward per worker alongside total worker slots.',
      employerStep2Title: '02. Review worker submissions',
      employerStep2Desc:
        'Inspect each proof submission and approve accurate work or reject incomplete submissions with feedback.',
      employerStep3Title: '03. Auditable task completion',
      employerStep3Desc:
        'Task slots update automatically upon approval and automatically close once all required workers are verified.',
      featuredTitle: 'Latest active tasks',
      featuredSubtitle: 'Live opportunities published in Cloud Firestore.',
      viewAllTasks: 'Explore All Tasks',
      mvpBannerTitle: 'Important Platform Transparency Notice',
      mvpBannerBody:
        'NIFTY TASKS does not guarantee earnings. Earnings depend on available tasks and employer approval of valid work. In this release, the wallet functions as a transparent ledger record with no automated payment gateway—administrators manually review withdrawal requests and record payouts made from actually received funds.',
    },
    marketplace: {
      title: 'Task Marketplace',
      subtitle: 'Browse active microtasks across verified categories with transparent LKR rewards.',
      searchPlaceholder: 'Search by title, keyword, or employer...',
      allCategories: 'All Categories',
      sortNewest: 'Newest First',
      sortHighestReward: 'Highest Reward (LKR)',
      sortMostSlots: 'Most Slots Open',
      rewardPerTask: 'Reward per worker',
      slotsRemaining: 'slots left',
      viewTask: 'View Details',
      emptyTitle: 'No matching active tasks',
      emptyDesc: 'Adjust your search query or category filter, or check back as employers publish new tasks.',
      clearFilters: 'Clear Filters',
      deadline: 'Deadline',
    },
    taskDetail: {
      backToMarketplace: 'Back to Marketplace',
      postedBy: 'Employer',
      reward: 'Reward',
      slots: 'Slots Filled',
      deadline: 'Deadline',
      proofRequired: 'Required Proof',
      descriptionHeading: 'Task Overview',
      instructionsHeading: 'Step-by-Step Instructions',
      submitProofHeading: 'Submit Your Proof',
      alreadySubmitted: 'You have already submitted proof for this task. Track its review status in Submission History.',
      ownTaskNotice: 'You cannot submit worker proof on a task you created.',
      employerCannotSubmitNotice: 'Your account is registered as an Employer. Only Worker accounts can submit proof on marketplace tasks.',
      signInToSubmit: 'Sign in with Google and complete your profile to access this workspace.',
      proofTextLabel: 'Written Proof / Summary Notes',
      proofTextPlaceholder: 'Describe what you tested, findings observed, or survey completion notes...',
      proofUrlLabel: 'Reference URL (https://...)',
      proofUrlPlaceholder: 'https://example.com/your-submission',
      screenshotUrlLabel: 'Hosted Screenshot URL (https://...)',
      screenshotUrlPlaceholder: 'https://drive.google.com/... or https://imgur.com/...',
      submitProofBtn: 'Submit Proof for Review',
      submitting: 'Submitting Proof...',
      submittedSuccess: 'Proof submitted successfully. Your submission is now pending employer review.',
      reportThisTask: 'Report this task',
      taskClosedNotice: 'This task is no longer accepting new submissions.',
    },
    auth: {
      loginTitle: 'Sign in to NIFTY TASKS',
      loginSubtitle: 'Use your verified Google account to access your Worker, Employer, or Admin workspace.',
      continueWithGoogle: 'Continue with Google',
      registerTitle: 'Complete Your Profile',
      registerSubtitle: 'Choose your workspace role and Sri Lankan district to start using NIFTY TASKS.',
      roleLabel: 'Account Role',
      roleWorker: 'Worker',
      roleWorkerDesc: 'Complete tasks, submit verifiable proof, and track LKR ledger earnings.',
      roleEmployer: 'Employer',
      roleEmployerDesc: 'Publish legitimate microtasks, set LKR budgets, and review submissions.',
      displayNameLabel: 'Full Name or Studio Name',
      districtLabel: 'District (Sri Lanka)',
      languageLabel: 'Preferred Language',
      bioLabel: 'Short Bio / Skills (Optional)',
      bioPlaceholder: 'e.g., QA tester based in Colombo fluent in Sinhala and English.',
      termsAgree: 'I agree to the Terms of Service, Privacy Policy, and prohibited fake engagement rules.',
      completeRegistration: 'Save Profile & Enter Workspace',
      googleStepTitle: 'Register with Google',
      googleStepDesc: 'Authenticate with Google first, then select your Worker or Employer profile details.',
      switchToRegister: 'New to NIFTY TASKS? Create an account',
      switchToLogin: 'Already registered? Sign in',
      authNote: 'Google Authentication is active. Admin roles are strictly restricted and never self-assigned.',
    },
    profile: {
      title: 'Profile Settings',
      subtitle: 'Manage your public display name, Sri Lankan district, preferred language, and skills summary.',
      emailLabel: 'Verified Google Email',
      roleLockedHint: 'Account roles are locked after registration for security. Contact Support for assistance.',
      accountStatusLabel: 'Account Status',
      saveBtn: 'Save Profile Changes',
      savedSuccess: 'Your profile settings were updated.',
      quickLinksHeading: 'Workspace Shortcuts',
    },
    worker: {
      title: 'Worker Workspace',
      subtitle: 'Track available tasks, proof submissions, LKR ledger earnings, and manual withdrawals.',
      availableBalance: 'Available Ledger Balance',
      pendingWithdrawals: 'Pending Withdrawal Hold',
      totalEarned: 'Total Earned',
      submittedCount: 'Total Submissions',
      recentSubmissions: 'My Submissions & Status',
      recentTransactions: 'Recent Wallet Transactions',
      recentWithdrawals: 'Recent Withdrawal Requests',
      recommendedTasks: 'Available Tasks',
      browseMarketplace: 'Browse Marketplace',
      viewWallet: 'Wallet & Ledger',
      requestPayout: 'Request Withdrawal',
      profileSettings: 'Profile Settings',
      helpAndSupport: 'Help & Support',
      roleNotice: 'This workspace is tailored for Worker accounts. Employers manage tasks inside Employer Hub.',
    },
    employer: {
      title: 'Employer Workspace',
      subtitle: 'Manage published tasks, remaining LKR budgets, completed tasks, and worker proof reviews.',
      activeTasks: 'Active Tasks',
      completedTasks: 'Completed Tasks',
      committedBudget: 'Total Task Budget',
      remainingBudget: 'Remaining Unspent Budget',
      pendingReviews: 'Pending Reviews',
      approvedSubmissions: 'Approved Proofs',
      newTaskBtn: 'Create New Task',
      myTasksHeading: 'Your Posted Tasks & Budgets',
      reviewQueueHeading: 'Submitted Proofs & Review Queue',
      submissionFilterPending: 'Pending',
      submissionFilterApproved: 'Approved',
      submissionFilterRejected: 'Rejected',
      approveBtn: 'Approve & Credit LKR',
      rejectBtn: 'Reject',
      reviewNotePlaceholder: 'Optional feedback or reason for rejection...',
      pauseTask: 'Pause',
      resumeTask: 'Resume',
      noTasksTitle: 'No tasks published yet',
      noTasksDesc: 'Create your first microtask in Website Testing, Surveys, Research, Data Collection, Content Review, or Genuine Feedback.',
      noPendingReviews: 'No submissions found in this filter.',
      roleNotice: 'Only Employer accounts can publish and manage tasks. Register as an Employer or contact support for role questions.',
    },
    createTask: {
      title: 'Create a Microtask',
      subtitle: 'Publish clear instructions in an allowed category. Fake social engagement is strictly blocked.',
      taskTitleLabel: 'Task Title',
      taskTitlePlaceholder: 'e.g., Test Sinhala checkout flow on mobile browser',
      categoryLabel: 'Allowed Category',
      descriptionLabel: 'Short Task Summary',
      descriptionPlaceholder: 'Explain the goal and what kind of feedback or data you need...',
      instructionsLabel: 'Detailed Step-by-Step Instructions',
      instructionsPlaceholder: '1. Visit the staging link...\n2. Test cart addition...\n3. Note any layout issues...',
      proofTypeLabel: 'Required Proof Format',
      rewardLkrLabel: 'Reward per Worker (LKR)',
      maxWorkersLabel: 'Number of Workers',
      deadlineLabel: 'Submission Deadline',
      totalBudgetLabel: 'Total Estimated Budget (LKR)',
      policyConfirm: 'I confirm this task does not request fake YouTube views, likes, subscribers, comments, or manipulated engagement.',
      prohibitedNotice: 'Tasks requesting manipulated social engagement are rejected automatically and may lead to account suspension.',
      newTasksDisabledNotice: 'New task creation is currently paused by platform administration.',
      publishBtn: 'Publish Task',
      publishing: 'Publishing Task...',
    },
    wallet: {
      title: 'Wallet Ledger (LKR)',
      subtitle: 'Auditable record of approved task rewards, withdrawal holds, and admin-recorded payouts.',
      mvpDisclaimerTitle: 'MVP Ledger Notice — No Automatic Payment Gateway',
      mvpDisclaimerBody:
        'This wallet is a ledger record only. There is no automated payment gateway in this version. Administrators manually review withdrawal requests and record payments made from funds actually received.',
      availableBalance: 'Available Balance',
      pendingPayouts: 'Held for Withdrawal',
      totalEarned: 'Total Earned',
      totalWithdrawn: 'Total Paid Out',
      ledgerHeading: 'Ledger & Payout History',
      approvedRewardsTab: 'Approved Task Rewards',
      allLedgerTab: 'All Transactions',
      withdrawalHistoryTab: 'Withdrawal History',
      dateCol: 'Date',
      typeCol: 'Entry Type',
      descCol: 'Description',
      amountCol: 'Amount (LKR)',
      noLedgerEntries: 'No ledger entries recorded yet. Complete and get approved for a task to receive your first LKR credit.',
    },
    withdrawals: {
      title: 'Withdrawal Requests',
      subtitle: 'Withdraw LKR earnings using your saved international, crypto, or local payment accounts.',
      requestFormTitle: 'Request Manual Payout',
      amountLabel: 'Withdrawal Amount (LKR)',
      methodLabel: 'Payment Method',
      savedAccountLabel: 'Select Saved Payment Account',
      noSavedAccountsNotice: 'Add at least one payment method before submitting a withdrawal request.',
      addMethodCta: 'Add Payment Method',
      manageMethodsBtn: 'Manage Saved Payment Methods',
      methodDisabledNotice: 'This payment method is currently disabled by administration. Choose another saved method.',
      duplicatePendingNotice: 'You already have a pending withdrawal request awaiting review. Duplicate requests are blocked until it is processed.',
      submitRequestBtn: 'Review & Request Withdrawal',
      reviewConfirmTitle: 'Confirm Manual Withdrawal Request',
      reviewConfirmNote: 'Verify the recipient details and network below. Admin reviews requests manually and records payouts after funds are transferred.',
      confirmAndSubmitBtn: 'Confirm & Submit Request',
      minWithdrawalHint: 'Funds move into Pending Hold until reviewed, approved, and paid manually by Admin.',
      historyTitle: 'Your Withdrawal & Payment History',
      noWithdrawals: 'You have not submitted any withdrawal requests yet.',
      paymentRef: 'Transaction ID / TX Hash',
      adminNote: 'Admin Note',
      manualPayoutNotice: 'Manual payouts only. Eligibility and payout availability depend on your country and payment provider rules.',
    },
    paymentMethods: {
      title: 'Payment Methods',
      subtitle: 'Save, manage, and set your preferred international, cryptocurrency, or Sri Lankan payout accounts.',
      addNewTitle: 'Add Payment Account',
      editTitle: 'Edit Payment Account',
      selectMethodLabel: 'Choose Payment Method',
      globalWalletsGroup: 'International E-Wallets & Global Payouts',
      cryptoGroup: 'Cryptocurrencies (Confirmed Networks Only)',
      localGroup: 'Sri Lankan Local Methods',
      preferredBadge: 'Preferred',
      setPreferredBtn: 'Set Preferred',
      editBtn: 'Edit',
      removeBtn: 'Remove',
      saveAccountBtn: 'Save Payment Account',
      cancelEditBtn: 'Cancel Edit',
      savedEmpty: 'No saved payment accounts yet. Choose any enabled method below to add your payout details.',
      savedSuccess: 'Payment account saved securely.',
      removedSuccess: 'Payment account removed.',
      availabilityNotice: 'Provider notice: Availability depends on your country and provider restrictions. You must hold an eligible, verified receiving account.',
      securityNotice: 'Security policy: NIFTY TASKS will never ask for passwords, PINs, OTP codes, Binance login credentials, private keys, or seed phrases.',
      cryptoWarning: 'Network verification warning: Carefully verify both the destination wallet address and selected network. Transfers sent to the wrong network cannot be recovered.',
      minLimitLabel: 'Min withdrawal',
      disabledTag: 'Disabled by Admin',
      fields: {
        email: 'Registered Email Address',
        accountHolderName: 'Account Holder Full Name',
        customerId: 'Payoneer Customer ID (Optional)',
        usernameOrEmail: 'FaucetPay Email or Username',
        faucetCoin: 'Supported Cryptocurrency',
        payoutNote: 'Linked Coin Payout Address / Confirmation Note',
        binancePayId: 'Binance Pay ID',
        emailOrPhone: 'Binance Registered Email or Phone',
        perfectMoneyId: 'Perfect Money Account ID (e.g. U12345678)',
        network: 'Confirmed Blockchain Network',
        walletAddress: 'Destination Wallet Address',
        confirmWalletAddress: 'Confirm Wallet Address',
        bankName: 'Bank Name',
        accountNumber: 'Bank Account Number',
        branch: 'Branch Name',
        swiftCode: 'SWIFT / BIC Code (Where Required)',
        mobileNumber: 'Registered Mobile Number',
        setPreferredCheckbox: 'Set as my preferred withdrawal method',
      },
    },
    admin: {
      title: 'Admin Operations Console',
      subtitle: 'Manage international/local payment methods, verify manual payouts, audit LKR balances, and moderate tasks.',
      unauthorized: 'Access restricted. Verified project-owner administrator privileges required.',
      stats: {
        totalUsers: 'Registered Users',
        workersEmployers: 'Workers / Employers',
        activeTasks: 'Active Tasks',
        pendingSubs: 'Pending Proofs',
        pendingWithdrawals: 'Active Withdrawals',
        openReports: 'Open Reports',
        openSupport: 'Support Inbox',
        totalEarnedLedger: 'Total Ledger Earned',
      },
      tabs: {
        withdrawals: 'Withdrawals',
        paymentConfig: 'Payment Management',
        wallets: 'Wallets & Ledger',
        tasks: 'Tasks',
        submissions: 'Submissions',
        reports: 'Reports',
        users: 'Users',
        support: 'Support Messages',
        settings: 'Platform Settings',
      },
      userFilterAll: 'All Users',
      userFilterWorkers: 'Workers',
      userFilterEmployers: 'Employers',
      approvePayout: 'Approve Request',
      markPaid: 'Mark Paid',
      rejectPayout: 'Reject & Refund',
      paymentRefPlaceholder: 'Payment TXID / Blockchain Hash...',
      adminNotePlaceholder: 'Internal verification note...',
      exportCsvBtn: 'Export Payment CSV',
      auditTrailHeading: 'Admin Payment Audit Trail',
      recipientDetailsHeading: 'Recipient Payout Details',
      methodEnableToggle: 'Enabled',
      methodMinWithdrawalLabel: 'Minimum LKR',
      savePaymentConfigBtn: 'Save Payment Method Rules',
      manualAdjustmentTitle: 'Record Manual Wallet Ledger Adjustment',
      targetUserIdLabel: 'Target User UID',
      adjustmentAmountLabel: 'Amount (LKR, positive or negative)',
      adjustmentDescLabel: 'Audit Reason',
      applyAdjustmentBtn: 'Apply Ledger Adjustment',
      settingsTitle: 'Website, Category & Withdrawal Settings',
      minWithdrawalLabel: 'Minimum Withdrawal Amount (LKR)',
      allowNewTasksLabel: 'Allow Employers to Publish New Tasks',
      supportEmailLabel: 'Support Contact Email',
      enabledCategoriesLabel: 'Enabled Task Categories',
      announcementEnLabel: 'Sitewide Notice Banner (English, optional)',
      announcementSiLabel: 'Sitewide Notice Banner (Sinhala, optional)',
      saveSettingsBtn: 'Save Platform Settings',
      settingsSaved: 'Platform settings saved to Firestore.',
      replyPlaceholder: 'Write an administrator reply to this user...',
      markResolvedBtn: 'Send Reply & Mark Resolved',
    },
    notifications: {
      title: 'Notifications',
      markAllRead: 'Mark all read',
      empty: 'No notifications yet.',
    },
    info: {
      helpTitle: 'Help Center & Marketplace Guide',
      termsTitle: 'Terms and Conditions',
      privacyTitle: 'Privacy Policy',
      reportTitle: 'Report a Task',
      reportSubtitle: 'Flag tasks that violate platform policies, request fake social engagement, or contain misleading instructions.',
      reportTaskIdLabel: 'Task ID',
      reportReasonLabel: 'Violation Reason',
      reportDetailsLabel: 'Detailed Explanation',
      reportSubmitBtn: 'Submit Report to Admin',
      contactTitle: 'Contact Support',
      contactSubtitle: 'Send an inquiry regarding tasks, proof reviews, LKR ledger records, or manual payouts.',
      contactSubjectLabel: 'Subject',
      contactMessageLabel: 'Message Details',
      contactSubmitBtn: 'Send Support Message',
      contactSuccess: 'Message sent to NIFTY TASKS administration. Track replies below.',
      contactHistoryTitle: 'Your Support Inquiries',
      contactEmpty: 'You have not sent any support messages yet.',
    },
    common: {
      loading: 'Loading...',
      save: 'Save',
      cancel: 'Cancel',
      confirm: 'Confirm',
      retry: 'Retry',
      noData: 'No records available.',
      lkr: 'LKR',
      offlineError: 'Unable to reach Cloud Firestore. Please check your network or Firebase configuration.',
      suspendedNotice: 'Your account is currently suspended. Contact platform administration for review.',
    },
  },
  si: {
    brand: 'NIFTY TASKS',
    nav: {
      marketplace: 'කාර්ය වෙළඳපොළ',
      howItWorks: 'ක්‍රියාකාරීත්වය',
      dashboard: 'පුවරුව',
      help: 'උදව්',
      contact: 'අප අමතන්න',
      profile: 'ගිණුම් සැකසුම්',
      signIn: 'පිවිසෙන්න',
      register: 'ලියාපදිංචි වන්න',
      signOut: 'පිටවන්න',
      workerHub: 'සේවක පුවරුව',
      employerHub: 'සේවායෝජක පුවරුව',
      createTask: 'කාර්යයක් සාදන්න',
      submissions: 'ඉදිරිපත් කිරීම්',
      wallet: 'පසුම්බි ලේඛනය',
      withdrawals: 'මුදල් ආපසු ගැනීම්',
      paymentMethods: 'ගෙවීම් ක්‍රම',
      adminConsole: 'පරිපාලක පුවරුව',
      terms: 'නියමයන්',
      privacy: 'රහස්‍යතාව',
      reportTask: 'කාර්යයක් වාර්තා කරන්න',
    },
    categories: {
      website_testing: 'වෙබ් අඩවි පරීක්ෂාව',
      surveys: 'සමීක්ෂණ',
      research: 'පර්යේෂණ',
      data_collection: 'දත්ත රැස්කිරීම',
      content_review: 'අන්තර්ගත සමාලෝචනය',
      genuine_feedback: 'සැබෑ ප්‍රතිචාර',
    },
    categoryDescriptions: {
      website_testing: 'වෙබ් අඩවි ගෙවීම් පියවර, ජංගම දුරකථන පෙනුම සහ දෝෂ පරීක්ෂා කර සටහන් ලබා දෙන්න.',
      surveys: 'ශ්‍රී ලාංකික සහ කලාපීය කණ්ඩායම්වල සත්‍යාපිත පාරිභෝගික සමීක්ෂණ සම්පූර්ණ කරන්න.',
      research: 'ව්‍යාපාර නාමාවලි, මිල සැසඳීම් සහ වෙළඳපොළ තොරතුරු නිවැරදිව සොයා දෙන්න.',
      data_collection: 'පැහැදිලි නිර්ණායක අනුව දත්ත වර්ගීකරණය සහ ව්‍යුහගත කිරීම සිදු කරන්න.',
      content_review: 'සිංහල සහ ඉංග්‍රීසි ලිපිවල අක්ෂර වින්‍යාසය සහ පැහැදිලි බව සමාලෝචනය කරන්න.',
      genuine_feedback: 'නව යෙදුම් සහ වෙබ් අඩවි සඳහා අවංක, නිර්මාණශීලී පරිශීලක ප්‍රතිචාර ලබා දෙන්න.',
    },
    proofTypes: {
      text: 'ලිඛිත සාක්ෂි',
      url: 'සජීවී URL සබැඳිය',
      screenshot: 'තිර රූප සබැඳිය (Screenshot URL)',
    },
    statuses: {
      active: 'සක්‍රීයයි',
      paused: 'තාවකාලිකව නවතා ඇත',
      completed: 'සම්පූර්ණයි',
      removed: 'ඉවත් කරන ලදී',
      pending: 'සමාලෝචනයට යොමු කර ඇත',
      approved: 'අනුමතයි',
      rejected: 'ප්‍රතික්ෂේපිතයි',
      paid: 'ගෙවා ඇත',
      open: 'විවෘතයි',
      resolved: 'විසඳා ඇත',
      dismissed: 'ඉවත දමා ඇත',
      suspended: 'අත්හිටුවා ඇත',
    },
    landing: {
      heroEyebrow: 'ශ්‍රී ලංකාවේ ක්ෂුද්‍ර කාර්ය වෙළඳපොළ · LKR ලේඛනය',
      heroTitle: 'විනිවිද පෙනෙන LKR ගෙවීම් සහිත ව්‍යුහගත ඩිජිටල් ක්ෂුද්‍ර කාර්යයන්.',
      heroSubtitle:
        'සැබෑ වෙබ් අඩවි පරීක්ෂාව, සමීක්ෂණ, පර්යේෂණ, දත්ත රැස්කිරීම සහ අවංක ප්‍රතිචාර සඳහා ශ්‍රී ලාංකික සේවකයින් සහ ව්‍යාපාර සම්බන්ධ කරන වේදිකාව.',
      heroPrimaryCta: 'කාර්යයන් බලන්න',
      heroSecondaryCta: 'කාර්යයක් පළ කරන්න',
      stat1Label: 'ගෙවීම් මුදල් ඒකකය',
      stat1Value: 'LKR (රු.)',
      stat2Label: 'අනුමත කාර්ය වර්ග',
      stat2Value: '6 සත්‍යාපිත',
      stat3Label: 'භාෂා සහාය',
      stat3Value: 'සිංහල & EN',
      stat4Label: 'අවම මුදල් ගැනීම',
      stat4Value: 'රු. 500.00',
      categoriesTitle: 'නීත්‍යානුකූල කාර්ය ප්‍රභේද පමණි',
      categoriesSubtitle:
        'ව්‍යාජ YouTube views, likes, subscribers, comments හෝ කෘත්‍රිම සමාජ මාධ්‍ය ප්‍රතිචාර මිලදී ගැනීම සම්පූර්ණයෙන්ම තහනම්ය.',
      workflowTitle: 'NIFTY TASKS ක්‍රියාත්මක වන ආකාරය',
      workflowSubtitle:
        'කාර්යයක් පළ කිරීමේ සිට සාක්ෂි සමාලෝචනය සහ අතින් සිදු කරන LKR ගෙවීම් දක්වා පැහැදිලි පියවර.',
      workerStep1Title: '01. සත්‍යාපිත කාර්යයක් තෝරන්න',
      workerStep1Desc:
        'උපදෙස්, අවශ්‍ය සාක්ෂි වර්ගය (ලිඛිත, URL හෝ Screenshot සබැඳිය) සහ එක් අනුමැතියකට හිමි LKR මුදල පරීක්ෂා කරන්න.',
      workerStep2Title: '02. සත්‍යාපනය කළ හැකි සාක්ෂි එවන්න',
      workerStep2Desc:
        'කාර්යය නිවැරදිව සම්පූර්ණ කර සේවායෝජක සමාලෝචනය සඳහා පැහැදිලි සාක්ෂි ඉදිරිපත් කරන්න.',
      workerStep3Title: '03. ලේඛනය බලා මුදල් ඉල්ලන්න',
      workerStep3Desc:
        'අනුමත වූ ගෙවීම් ඔබේ LKR ලේඛනයට එක් වේ. Payoneer, FaucetPay, Skrill, PayPal, Binance Pay, Perfect Money, ක්‍රිප්ටෝ, දේශීය බැංකු, eZ Cash හෝ mCash හරහා මුදල් ඉල්ලුම් කළ හැක.',
      employerStep1Title: '01. කාර්යය සහ LKR අයවැය සකසන්න',
      employerStep1Desc:
        'පැහැදිලි උපදෙස්, සාක්ෂි ක්‍රමය සහ අවශ්‍ය සේවක සංඛ්‍යාව අනුව LKR ප්‍රතිලාභ නියම කරන්න.',
      employerStep2Title: '02. සේවක සාක්ෂි සමාලෝචනය කරන්න',
      employerStep2Desc:
        'ලැබෙන සාක්ෂි පරීක්ෂා කර නිවැරදි වැඩ අනුමත කිරීමට හෝ අඩුපාඩු සහිත ඒවා ප්‍රතික්ෂේප කිරීමට හැකිය.',
      employerStep3Title: '03. විනිවිද පෙනෙන කාර්ය අවසානය',
      employerStep3Desc:
        'අනුමත කිරීම් සමඟ කාර්ය අවස්ථා ස්වයංක්‍රීයව යාවත්කාලීන වන අතර අවශ්‍ය පිරිස සම්පූර්ණ වූ පසු කාර්යය වැසේ.',
      featuredTitle: 'නවතම සක්‍රීය කාර්යයන්',
      featuredSubtitle: 'Cloud Firestore හි පළ කර ඇති සජීවී කාර්යයන්.',
      viewAllTasks: 'සියලුම කාර්යයන් බලන්න',
      mvpBannerTitle: 'වැදගත් විනිවිදභාව නිවේදනය',
      mvpBannerBody:
        'NIFTY TASKS ස්ථිර ආදායමක් සහතික නොකරයි. ආදායම රඳා පවතින්නේ පවතින කාර්යයන් සහ සේවායෝජක අනුමැතිය මතය. මෙම මුල් අනුවාදයේ ස්වයංක්‍රීය ගෙවීම් ද්වාරයක් නොමැති අතර, පසුම්බිය ලේඛන වාර්තාවක් පමණි. පරිපාලක විසින් ලැබුණු මුදල් අනුව මුදල් ආපසු ගැනීම් අතින් සමාලෝචනය කර ගෙවීම් සටහන් කරයි.',
    },
    marketplace: {
      title: 'කාර්ය වෙළඳපොළ',
      subtitle: 'පැහැදිලි LKR ගෙවීම් සහිත සත්‍යාපිත කාර්ය ප්‍රභේද හරහා කාර්යයන් සොයන්න.',
      searchPlaceholder: 'මාතෘකාව, වචනය හෝ සේවායෝජකයා අනුව සොයන්න...',
      allCategories: 'සියලු ප්‍රභේද',
      sortNewest: 'නවතම කාර්යයන්',
      sortHighestReward: 'ඉහළම ගෙවීම (LKR)',
      sortMostSlots: 'වැඩිම අවස්ථා ගණන',
      rewardPerTask: 'සේවකයෙකුට ගෙවීම',
      slotsRemaining: 'අවස්ථා ඉතිරියි',
      viewTask: 'විස්තර බලන්න',
      emptyTitle: 'ගැලපෙන කාර්යයන් හමු නොවීය',
      emptyDesc: 'ඔබගේ සෙවුම හෝ ප්‍රභේද පෙරහන වෙනස් කර බලන්න, නැතහොත් නව කාර්යයන් සඳහා පසුව පරීක්ෂා කරන්න.',
      clearFilters: 'පෙරහන් ඉවත් කරන්න',
      deadline: 'අවසන් දිනය',
    },
    taskDetail: {
      backToMarketplace: 'වෙළඳපොළට ආපසු යන්න',
      postedBy: 'සේවායෝජකයා',
      reward: 'ගෙවීම',
      slots: 'පිරුණු අවස්ථා',
      deadline: 'අවසන් දිනය',
      proofRequired: 'අවශ්‍ය සාක්ෂිය',
      descriptionHeading: 'කාර්ය සාරාංශය',
      instructionsHeading: 'පියවරෙන් පියවර උපදෙස්',
      submitProofHeading: 'ඔබේ සාක්ෂි ඉදිරිපත් කරන්න',
      alreadySubmitted: 'ඔබ දැනටමත් මෙම කාර්යය සඳහා සාක්ෂි ඉදිරිපත් කර ඇත. ඉදිරිපත් කිරීම් ඉතිහාසයෙන් තත්ත්වය බලන්න.',
      ownTaskNotice: 'ඔබ විසින්ම නිර්මාණය කළ කාර්යයකට සේවක සාක්ෂි ඉදිරිපත් කළ නොහැක.',
      employerCannotSubmitNotice: 'ඔබගේ ගිණුම සේවායෝජක (Employer) ගිණුමකි. කාර්යයන් සඳහා සාක්ෂි ඉදිරිපත් කළ හැක්කේ සේවක (Worker) ගිණුම්වලට පමණි.',
      signInToSubmit: 'මෙම පුවරුවට පිවිසීමට Google හරහා පිවිස ඔබේ ගිණුම සම්පූර්ණ කරන්න.',
      proofTextLabel: 'ලිඛිත සාක්ෂි / සටහන්',
      proofTextPlaceholder: 'ඔබ පරීක්ෂා කළ දේ, සොයා ගත් දෝෂ හෝ සමීක්ෂණ සටහන් මෙහි ලියන්න...',
      proofUrlLabel: 'යොමු සබැඳිය (https://...)',
      proofUrlPlaceholder: 'https://example.com/your-submission',
      screenshotUrlLabel: 'තිර රූප සබැඳිය (https://...)',
      screenshotUrlPlaceholder: 'https://drive.google.com/... හෝ https://imgur.com/...',
      submitProofBtn: 'සමාලෝචනය සඳහා යවන්න',
      submitting: 'යවමින් පවතී...',
      submittedSuccess: 'සාක්ෂි සාර්ථකව යවන ලදී. දැන් සේවායෝජක සමාලෝචනය සඳහා පවතී.',
      reportThisTask: 'මෙම කාර්යය වාර්තා කරන්න',
      taskClosedNotice: 'මෙම කාර්යය සඳහා තවදුරටත් නව ඉදිරිපත් කිරීම් භාර නොගනී.',
    },
    auth: {
      loginTitle: 'NIFTY TASKS වෙත පිවිසෙන්න',
      loginSubtitle: 'ඔබේ සේවක, සේවායෝජක හෝ පරිපාලක පුවරුවට පිවිසීමට සත්‍යාපිත Google ගිණුම භාවිතා කරන්න.',
      continueWithGoogle: 'Google සමඟ ඉදිරියට යන්න',
      registerTitle: 'ඔබේ ගිණුම් තොරතුරු සම්පූර්ණ කරන්න',
      registerSubtitle: 'NIFTY TASKS භාවිතා කිරීමට ඔබේ ප්‍රධාන භූමිකාව සහ දිස්ත්‍රික්කය තෝරන්න.',
      roleLabel: 'ගිණුම් භූමිකාව',
      roleWorker: 'සේවක (Worker)',
      roleWorkerDesc: 'කාර්යයන් සම්පූර්ණ කර සාක්ෂි ඉදිරිපත් කර LKR ලේඛන ආදායම ලබා ගන්න.',
      roleEmployer: 'සේවායෝජක (Employer)',
      roleEmployerDesc: 'නීත්‍යානුකූල කාර්යයන් පළ කර LKR අයවැය සකසා සාක්ෂි අනුමත කරන්න.',
      displayNameLabel: 'සම්පූර්ණ නම හෝ ආයතනයේ නම',
      districtLabel: 'දිස්ත්‍රික්කය (ශ්‍රී ලංකාව)',
      languageLabel: 'කැමති භාෂාව',
      bioLabel: 'කෙටි හැඳින්වීම / කුසලතා (අත්‍යවශ්‍ය නොවේ)',
      bioPlaceholder: 'උදා: කොළඹ ප්‍රදේශයේ සිංහල සහ ඉංග්‍රීසි QA පරීක්ෂක.',
      termsAgree: 'මම සේවා නියමයන්, රහස්‍යතා ප්‍රතිපත්තිය සහ ව්‍යාජ ප්‍රතිචාර තහනම් නීතිවලට එකඟ වෙමි.',
      completeRegistration: 'ගිණුම සුරැක පිවිසෙන්න',
      googleStepTitle: 'Google සමඟ ලියාපදිංචි වන්න',
      googleStepDesc: 'පළමුව Google හරහා තහවුරු කර පසුව සේවක හෝ සේවායෝජක විස්තර තෝරන්න.',
      switchToRegister: 'නව පරිශීලකයෙක්ද? ගිණුමක් සාදන්න',
      switchToLogin: 'දැනටමත් ගිණුමක් තිබේද? පිවිසෙන්න',
      authNote: 'Google සත්‍යාපනය සක්‍රීයයි. පරිපාලක බලතල ස්වයංක්‍රීයව ලබා ගත නොහැක.',
    },
    profile: {
      title: 'ගිණුම් සැකසුම් (Profile)',
      subtitle: 'ඔබගේ නම, දිස්ත්‍රික්කය, කැමති භාෂාව සහ කුසලතා විස්තර යාවත්කාලීන කරන්න.',
      emailLabel: 'සත්‍යාපිත Google විද්‍යුත් තැපෑල',
      roleLockedHint: 'ආරක්ෂාව සඳහා ලියාපදිංචියෙන් පසු ගිණුම් භූමිකාව වෙනස් කළ නොහැක.',
      accountStatusLabel: 'ගිණුම් තත්ත්වය',
      saveBtn: 'වෙනස්කම් සුරකින්න',
      savedSuccess: 'ඔබගේ ගිණුම් සැකසුම් සාර්ථකව යාවත්කාලීන කරන ලදී.',
      quickLinksHeading: 'ඉක්මන් සබැඳි',
    },
    worker: {
      title: 'සේවක පුවරුව',
      subtitle: 'පවතින කාර්යයන්, ඉදිරිපත් කළ සාක්ෂි සහ ඔබේ LKR පසුම්බි ලේඛනය බලන්න.',
      availableBalance: 'පවතින ලේඛන ශේෂය',
      pendingWithdrawals: 'අනුමැතිය අපේක්ෂිත මුදල්',
      totalEarned: 'මුළු උපයාගත් මුදල',
      submittedCount: 'මුළු ඉදිරිපත් කිරීම්',
      recentSubmissions: 'මගේ ඉදිරිපත් කිරීම් සහ තත්ත්වය',
      recentTransactions: 'මෑත පසුම්බි ගනුදෙනු',
      recentWithdrawals: 'මෑත මුදල් ආපසු ගැනීමේ ඉල්ලීම්',
      recommendedTasks: 'පවතින කාර්යයන්',
      browseMarketplace: 'වෙළඳපොළ බලන්න',
      viewWallet: 'පසුම්බිය සහ ගනුදෙනු',
      requestPayout: 'මුදල් ඉල්ලන්න',
      profileSettings: 'ගිණුම් සැකසුම්',
      helpAndSupport: 'උදව් සහ සහාය',
      roleNotice: 'මෙම පුවරුව සේවක (Worker) ගිණුම් සඳහා වේ. සේවායෝජකයින් Employer Hub භාවිතා කරයි.',
    },
    employer: {
      title: 'සේවායෝජක පුවරුව',
      subtitle: 'ඔබ පළ කළ කාර්යයන්, ඉතිරි LKR අයවැය සහ සේවක සාක්ෂි කළමනාකරණය කරන්න.',
      activeTasks: 'සක්‍රීය කාර්යයන්',
      completedTasks: 'සම්පූර්ණ කාර්යයන්',
      committedBudget: 'මුළු කාර්ය අයවැය',
      remainingBudget: 'ඉතිරි අයවැය',
      pendingReviews: 'සමාලෝචනයට ඇති සාක්ෂි',
      approvedSubmissions: 'අනුමත කළ සාක්ෂි',
      newTaskBtn: 'නව කාර්යයක් සාදන්න',
      myTasksHeading: 'ඔබ පළ කළ කාර්යයන් සහ අයවැය',
      reviewQueueHeading: 'ලැබුණු සාක්ෂි සහ සමාලෝචන පෝලිම',
      submissionFilterPending: 'අපේක්ෂිත',
      submissionFilterApproved: 'අනුමතයි',
      submissionFilterRejected: 'ප්‍රතික්ෂේපිතයි',
      approveBtn: 'අනුමත කර LKR ගෙවන්න',
      rejectBtn: 'ප්‍රතික්ෂේප කරන්න',
      reviewNotePlaceholder: 'ප්‍රතික්ෂේප කිරීමට හේතුව හෝ ප්‍රතිචාරය...',
      pauseTask: 'නවත්වන්න',
      resumeTask: 'නැවත අරඹන්න',
      noTasksTitle: 'තවමත් කාර්යයන් පළ කර නැත',
      noTasksDesc: 'වෙබ් අඩවි පරීක්ෂාව, සමීක්ෂණ, පර්යේෂණ හෝ දත්ත රැස්කිරීම යටතේ ඔබේ පළමු කාර්යය සාදන්න.',
      noPendingReviews: 'මෙම පෙරහන තුළ ඉදිරිපත් කිරීම් නොමැත.',
      roleNotice: 'කාර්යයන් පළ කිරීමට සහ කළමනාකරණය කිරීමට හැක්කේ සේවායෝජක (Employer) ගිණුම්වලට පමණි.',
    },
    createTask: {
      title: 'නව ක්ෂුද්‍ර කාර්යයක් සාදන්න',
      subtitle: 'අනුමත ප්‍රභේදයක් යටතේ පැහැදිලි උපදෙස් පළ කරන්න. ව්‍යාජ සමාජ මාධ්‍ය ප්‍රතිචාර තහනම්ය.',
      taskTitleLabel: 'කාර්යයේ මාතෘකාව',
      taskTitlePlaceholder: 'උදා: ජංගම දුරකථන බ්‍රවුසරයේ සිංහල ගෙවීම් පිටුව පරීක්ෂා කිරීම',
      categoryLabel: 'අනුමත ප්‍රභේදය',
      descriptionLabel: 'කෙටි හැඳින්වීම',
      descriptionPlaceholder: 'මෙම කාර්යයේ අරමුණ සහ අවශ්‍ය තොරතුරු කෙටියෙන් පැහැදිලි කරන්න...',
      instructionsLabel: 'පියවරෙන් පියවර උපදෙස්',
      instructionsPlaceholder: '1. අදාළ වෙබ් අඩවියට පිවිසෙන්න...\n2. පරීක්ෂාව සිදු කරන්න...\n3. දෝෂ සටහන් කරන්න...',
      proofTypeLabel: 'අවශ්‍ය සාක්ෂි වර්ගය',
      rewardLkrLabel: 'සේවකයෙකුට ගෙවීම (LKR)',
      maxWorkersLabel: 'අවශ්‍ය සේවක සංඛ්‍යාව',
      deadlineLabel: 'අවසන් දිනය',
      totalBudgetLabel: 'මුළු ඇස්තමේන්තුගත අයවැය (LKR)',
      policyConfirm: 'මෙම කාර්යය ව්‍යාජ YouTube views, likes, subscribers, comments හෝ කෘත්‍රිම ප්‍රතිචාර ඉල්ලා නොසිටින බව මම තහවුරු කරමි.',
      prohibitedNotice: 'ව්‍යාජ සමාජ මාධ්‍ය ප්‍රතිචාර ඉල්ලන කාර්යයන් ස්වයංක්‍රීයව අවහිර කෙරේ.',
      newTasksDisabledNotice: 'නව කාර්යයන් පළ කිරීම දැනට පරිපාලනය විසින් තාවකාලිකව නවතා ඇත.',
      publishBtn: 'කාර්යය පළ කරන්න',
      publishing: 'පළ කරමින් පවතී...',
    },
    wallet: {
      title: 'පසුම්බි ලේඛනය (LKR)',
      subtitle: 'අනුමත කාර්ය ගෙවීම්, මුදල් රඳවා ගැනීම් සහ පරිපාලක ගෙවීම් පිළිබඳ විගණන වාර්තාව.',
      mvpDisclaimerTitle: 'MVP ලේඛන දැන්වීම — ස්වයංක්‍රීය ගෙවීම් ද්වාරයක් නොමැත',
      mvpDisclaimerBody:
        'මෙම පසුම්බිය ලේඛන වාර්තාවක් පමණි. මෙම අනුවාදයේ ස්වයංක්‍රීය ගෙවීම් පද්ධතියක් නොමැත. පරිපාලක විසින් මුදල් ඉල්ලීම් අතින් පරීක්ෂා කර සැබවින්ම ලැබුණු මුදල් අනුව ගෙවීම් සටහන් කරයි.',
      availableBalance: 'පවතින ශේෂය',
      pendingPayouts: 'ඉල්ලීම සඳහා රඳවා ඇති මුදල',
      totalEarned: 'මුළු උපයාගැනීම්',
      totalWithdrawn: 'මුළු ගෙවා ඇති මුදල',
      ledgerHeading: 'ලේඛන සහ ගෙවීම් ඉතිහාසය',
      approvedRewardsTab: 'අනුමත කාර්ය ගෙවීම්',
      allLedgerTab: 'සියලු ගනුදෙනු',
      withdrawalHistoryTab: 'මුදල් ආපසු ගැනීම්',
      dateCol: 'දිනය',
      typeCol: 'වර්ගය',
      descCol: 'විස්තරය',
      amountCol: 'මුදල (LKR)',
      noLedgerEntries: 'තවමත් ලේඛන සටහන් නොමැත. පළමු LKR ගෙවීම ලබා ගැනීමට කාර්යයක් සම්පූර්ණ කරන්න.',
    },
    withdrawals: {
      title: 'මුදල් ආපසු ගැනීමේ ඉල්ලීම්',
      subtitle: 'සුරකින ලද ජාත්‍යන්තර, ක්‍රිප්ටෝ හෝ දේශීය ගෙවීම් ක්‍රම හරහා LKR ඉල්ලුම් කරන්න.',
      requestFormTitle: 'අතින් ගෙවීමක් ඉල්ලන්න',
      amountLabel: 'ඉල්ලන මුදල (LKR)',
      methodLabel: 'ගෙවීම් ක්‍රමය',
      savedAccountLabel: 'සුරකින ලද ගෙවීම් ගිණුම තෝරන්න',
      noSavedAccountsNotice: 'මුදල් ඉල්ලීමට පෙර අවම වශයෙන් එක් ගෙවීම් ක්‍රමයක්වත් සුරකින්න.',
      addMethodCta: 'ගෙවීම් ක්‍රමයක් එක් කරන්න',
      manageMethodsBtn: 'ගෙවීම් ක්‍රම කළමනාකරණය කරන්න',
      methodDisabledNotice: 'මෙම ගෙවීම් ක්‍රමය දැනට පරිපාලනය විසින් අක්‍රීය කර ඇත. වෙනත් ක්‍රමයක් තෝරන්න.',
      duplicatePendingNotice: 'ඔබට දැනටමත් සමාලෝචනය වෙමින් පවතින ඉල්ලීමක් ඇත. එය අවසන් වන තෙක් අනුපිටපත් ඉල්ලීම් යැවිය නොහැක.',
      submitRequestBtn: 'පරීක්ෂා කර ඉල්ලීම යවන්න',
      reviewConfirmTitle: 'මුදල් ඉල්ලීම තහවුරු කරන්න',
      reviewConfirmNote: 'පහත ලබන්නාගේ විස්තර සහ ජාලය නිවැරදි දැයි පරීක්ෂා කරන්න. පරිපාලක අතින් ගෙවීම් සිදු කරයි.',
      confirmAndSubmitBtn: 'තහවුරු කර ඉල්ලීම යොමු කරන්න',
      minWithdrawalHint: 'පරිපාලක අනුමත කර ගෙවීම් සිදු කරන තෙක් මුදල Pending Hold හි රඳවා තබනු ලැබේ.',
      historyTitle: 'ඔබගේ ඉල්ලීම් සහ ගෙවීම් ඉතිහාසය',
      noWithdrawals: 'ඔබ තවමත් මුදල් ආපසු ගැනීමේ ඉල්ලීම් ඉදිරිපත් කර නැත.',
      paymentRef: 'ගනුදෙනු අංකය / TX Hash',
      adminNote: 'පරිපාලක සටහන',
      manualPayoutNotice: 'අතින් ගෙවීම් පමණි. සෑම ගෙවීම් ක්‍රමයකම ලබා ගැනීමේ හැකියාව ඔබගේ රට සහ සැපයුම්කරුගේ නීති මත රඳා පවතී.',
    },
    paymentMethods: {
      title: 'ගෙවීම් ක්‍රම (Payment Methods)',
      subtitle: 'ඔබගේ ජාත්‍යන්තර, ක්‍රිප්ටෝ හෝ දේශීය ගෙවීම් ගිණුම් ආරක්ෂිතව සුරකින්න.',
      addNewTitle: 'නව ගෙවීම් ගිණුමක් එක් කරන්න',
      editTitle: 'ගෙවීම් ගිණුම සංස්කරණය කරන්න',
      selectMethodLabel: 'ගෙවීම් ක්‍රමය තෝරන්න',
      globalWalletsGroup: 'ජාත්‍යන්තර විද්‍යුත් පසුම්බි',
      cryptoGroup: 'ක්‍රිප්ටෝ මුදල් (සහතික කළ ජාල පමණි)',
      localGroup: 'ශ්‍රී ලංකාවේ දේශීය ක්‍රම',
      preferredBadge: 'ප්‍රධාන ක්‍රමය',
      setPreferredBtn: 'ප්‍රධාන ක්‍රමය කරන්න',
      editBtn: 'සංස්කරණය',
      removeBtn: 'ඉවත් කරන්න',
      saveAccountBtn: 'ගෙවීම් ගිණුම සුරකින්න',
      cancelEditBtn: 'අවලංගු කරන්න',
      savedEmpty: 'තවමත් ගෙවීම් ගිණුම් සුරැක නැත. පහතින් සක්‍රීය ක්‍රමයක් තෝරා එක් කරන්න.',
      savedSuccess: 'ගෙවීම් ගිණුම ආරක්ෂිතව සුරැකුණි.',
      removedSuccess: 'ගෙවීම් ගිණුම ඉවත් කරන ලදී.',
      availabilityNotice: 'සැපයුම්කරු දැන්වීම: සෑම ගෙවීම් ක්‍රමයක්ම සෑම රටකම ලබා ගත නොහැක. සත්‍යාපිත, සුදුසුකම් ඇති ගිණුමක්ම භාවිතා කරන්න.',
      securityNotice: 'ආරක්ෂක ප්‍රතිපත්තිය: කිසිවිටෙකත් මුරපද, PIN, OTP, Binance login, private keys හෝ seed phrases ඇතුළත් නොකරන්න.',
      cryptoWarning: 'ජාල අවවාදය: ගමනාන්ත ලිපිනය සහ තෝරාගත් ජාලය නිවැරදි දැයි පරීක්ෂා කරන්න. වැරදි ජාලයකට යවන ලද ක්‍රිප්ටෝ ආපසු ලබා ගත නොහැක.',
      minLimitLabel: 'අවම සීමාව',
      disabledTag: 'පරිපාලක විසින් නවතා ඇත',
      fields: {
        email: 'ලියාපදිංචි විද්‍යුත් තැපෑල',
        accountHolderName: 'ගිණුම් හිමිකරුගේ සම්පූර්ණ නම',
        customerId: 'Payoneer පාරිභෝගික අංකය (අත්‍යවශ්‍ය නොවේ)',
        usernameOrEmail: 'FaucetPay විද්‍යුත් තැපෑල හෝ පරිශීලක නාමය',
        faucetCoin: 'සහාය දක්වන ක්‍රිප්ටෝ වර්ගය',
        payoutNote: 'FaucetPay ගෙවීම් ලිපිනය / තහවුරු කිරීම',
        binancePayId: 'Binance Pay ID',
        emailOrPhone: 'Binance ලියාපදිංචි විද්‍යුත් තැපෑල හෝ දුරකථන අංකය',
        perfectMoneyId: 'Perfect Money ගිණුම් අංකය (උදා: U12345678)',
        network: 'සහතික කළ Blockchain ජාලය',
        walletAddress: 'පසුම්බි ලිපිනය (Wallet Address)',
        confirmWalletAddress: 'පසුම්බි ලිපිනය නැවත තහවුරු කරන්න',
        bankName: 'බැංකුවේ නම',
        accountNumber: 'ගිණුම් අංකය',
        branch: 'ශාඛාව',
        swiftCode: 'SWIFT කේතය (අවශ්‍ය නම්)',
        mobileNumber: 'ලියාපදිංචි ජංගම දුරකථන අංකය',
        setPreferredCheckbox: 'මගේ ප්‍රධාන මුදල් ගැනීමේ ක්‍රමය ලෙස සකසන්න',
      },
    },
    admin: {
      title: 'පරිපාලක මෙහෙයුම් පුවරුව',
      subtitle: 'මුදල් ගෙවීම් තහවුරු කිරීම, ලේඛන ශේෂ පරීක්ෂාව, කාර්ය නියාමනය සහ ගෙවීම් ක්‍රම කළමනාකරණය.',
      unauthorized: 'ප්‍රවේශය සීමා කර ඇත. සත්‍යාපිත ව්‍යාපෘති හිමිකරු පරිපාලක අවසරය අවශ්‍ය වේ.',
      stats: {
        totalUsers: 'මුළු පරිශීලකයින්',
        workersEmployers: 'සේවක / සේවායෝජක',
        activeTasks: 'සක්‍රීය කාර්යයන්',
        pendingSubs: 'අපේක්ෂිත සාක්ෂි',
        pendingWithdrawals: 'සක්‍රීය ඉල්ලීම්',
        openReports: 'විවෘත වාර්තා',
        openSupport: 'සහාය පණිවිඩ',
        totalEarnedLedger: 'මුළු ලේඛන ආදායම',
      },
      tabs: {
        withdrawals: 'මුදල් ඉල්ලීම්',
        paymentConfig: 'ගෙවීම් කළමනාකරණය',
        wallets: 'පසුම්බි සහ ලේඛනය',
        tasks: 'කාර්යයන්',
        submissions: 'ඉදිරිපත් කිරීම්',
        reports: 'වාර්තා',
        users: 'පරිශීලකයින්',
        support: 'සහාය පණිවිඩ',
        settings: 'වේදිකා සැකසුම්',
      },
      userFilterAll: 'සියලු දෙනා',
      userFilterWorkers: 'සේවකයින්',
      userFilterEmployers: 'සේවායෝජකයින්',
      approvePayout: 'ඉල්ලීම අනුමත කරන්න',
      markPaid: 'ගෙවූ බව සටහන් කරන්න',
      rejectPayout: 'ප්‍රතික්ෂේප කර මුදල ආපසු දෙන්න',
      paymentRefPlaceholder: 'ගනුදෙනු අංකය / TX Hash...',
      adminNotePlaceholder: 'පරිපාලක සටහන...',
      exportCsvBtn: 'ගෙවීම් CSV බාගන්න',
      auditTrailHeading: 'පරිපාලක ගෙවීම් විගණන වාර්තාව',
      recipientDetailsHeading: 'ලබන්නාගේ ගෙවීම් විස්තර',
      methodEnableToggle: 'සක්‍රීයයි',
      methodMinWithdrawalLabel: 'අවම LKR',
      savePaymentConfigBtn: 'ගෙවීම් ක්‍රම සැකසුම් සුරකින්න',
      manualAdjustmentTitle: 'අතින් පසුම්බි ලේඛන සැකසීම',
      targetUserIdLabel: 'පරිශීලක UID',
      adjustmentAmountLabel: 'මුදල (LKR, ධන හෝ ඍණ)',
      adjustmentDescLabel: 'හේතුව',
      applyAdjustmentBtn: 'ලේඛන වෙනස යොදන්න',
      settingsTitle: 'වෙබ් අඩවි, ප්‍රභේද සහ අවම මුදල් ගැනීමේ සැකසුම්',
      minWithdrawalLabel: 'අවම ආපසු ගැනීමේ මුදල (LKR)',
      allowNewTasksLabel: 'සේවායෝජකයින්ට නව කාර්යයන් පළ කිරීමට ඉඩ දෙන්න',
      supportEmailLabel: 'සහාය විද්‍යුත් තැපෑල',
      enabledCategoriesLabel: 'සක්‍රීය කාර්ය ප්‍රභේද',
      announcementEnLabel: 'වෙබ් අඩවි දැන්වීම (English)',
      announcementSiLabel: 'වෙබ් අඩවි දැන්වීම (සිංහල)',
      saveSettingsBtn: 'සැකසුම් සුරකින්න',
      settingsSaved: 'වේදිකා සැකසුම් Firestore වෙත සුරැකුණි.',
      replyPlaceholder: 'පරිශීලකයාට පිළිතුරක් ලියන්න...',
      markResolvedBtn: 'පිළිතුර යවා විසඳූ බව සටහන් කරන්න',
    },
    notifications: {
      title: 'දැනුම්දීම්',
      markAllRead: 'සියල්ල කියවූ ලෙස සටහන් කරන්න',
      empty: 'තවමත් දැනුම්දීම් නොමැත.',
    },
    info: {
      helpTitle: 'උදව් මධ්‍යස්ථානය සහ මාර්ගෝපදේශය',
      termsTitle: 'සේවා නියමයන්',
      privacyTitle: 'රහස්‍යතා ප්‍රතිපත්තිය',
      reportTitle: 'කාර්යයක් වාර්තා කරන්න',
      reportSubtitle: 'වේදිකා නීති උල්ලංඝනය කරන, ව්‍යාජ ප්‍රතිචාර ඉල්ලන හෝ නොමඟ යවන කාර්යයන් වාර්තා කරන්න.',
      reportTaskIdLabel: 'කාර්ය අංකය (Task ID)',
      reportReasonLabel: 'වාර්තා කිරීමට හේතුව',
      reportDetailsLabel: 'විස්තරාත්මක පැහැදිලි කිරීම',
      reportSubmitBtn: 'පරිපාලක වෙත වාර්තා කරන්න',
      contactTitle: 'අප අමතන්න (සහාය)',
      contactSubtitle: 'කාර්යයන්, සාක්ෂි සමාලෝචන හෝ LKR මුදල් ආපසු ගැනීම් පිළිබඳ විමසීම් යොමු කරන්න.',
      contactSubjectLabel: 'මාතෘකාව',
      contactMessageLabel: 'පණිවිඩය',
      contactSubmitBtn: 'පණිවිඩය යවන්න',
      contactSuccess: 'ඔබගේ පණිවිඩය පරිපාලක වෙත යොමු කරන ලදී.',
      contactHistoryTitle: 'ඔබගේ සහාය ඉල්ලීම්',
      contactEmpty: 'ඔබ තවමත් සහාය පණිවිඩ යවා නැත.',
    },
    common: {
      loading: 'පූරණය වෙමින් පවතී...',
      save: 'සුරකින්න',
      cancel: 'අවලංගු කරන්න',
      confirm: 'තහවුරු කරන්න',
      retry: 'නැවත උත්සාහ කරන්න',
      noData: 'දත්ත නොමැත.',
      lkr: 'LKR',
      offlineError: 'Cloud Firestore වෙත සම්බන්ධ වීමට නොහැකි විය. අන්තර්ජාලය හෝ Firebase සැකසුම පරීක්ෂා කරන්න.',
      suspendedNotice: 'ඔබගේ ගිණුම දැනට අත්හිටුවා ඇත. කරුණාකර පරිපාලක අමතන්න.',
    },
  },
};
