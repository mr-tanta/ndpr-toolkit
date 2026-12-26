/**
 * Hooks module — React hooks only.
 * Requires React as a peer dependency. No UI component dependencies.
 *
 * Usage: import { useConsent, useLawfulBasis } from '@tantainnovative/ndpr-toolkit/hooks'
 */

// Re-export all types needed by hooks
export type { ConsentOption, ConsentSettings, ConsentStorageOptions, LawfulBasisType } from './types/consent';
export type { DSRRequest, DSRType, DSRStatus } from './types/dsr';
export type { DPIAResult, DPIARisk } from './types/dpia';
export type { BreachReport, RiskAssessment, NotificationRequirement } from './types/breach';
export type { PrivacyPolicy, PolicySection, OrganizationInfo } from './types/privacy';
export type { LawfulBasis, ProcessingActivity, LawfulBasisSummary } from './types/lawful-basis';
export type { CrossBorderTransfer, CrossBorderSummary } from './types/cross-border';
export type { ProcessingRecord, RecordOfProcessingActivities, ROPASummary } from './types/ropa';

// All hooks
export {
  useConsent,
  ConsentPersistenceError,
} from './hooks/useConsent';
export type {
  UseConsentOptions,
  UseConsentReturn,
  ConsentPersistenceOperation,
} from './hooks/useConsent';
export { useConsentGranted } from './hooks/useConsentGranted';
export { useDCPMI } from './hooks/useDCPMI';
export type { DCPMIInput, DCPMIClassification, DCPMIClassificationOptions } from './utils/dcpmi';
export { useCookieScan } from './hooks/useCookieScan';
export type { UseCookieScanReturn } from './hooks/useCookieScan';
export type {
  DeclaredCookie,
  CookieScanOptions,
  CookieScanResult,
  ScannedCookie,
  CookieMatchSource,
} from './utils/cookie-scanner';
export { useComplianceAuditReturn } from './hooks/useComplianceAuditReturn';
export type { CARInput, CAROptions, ComplianceAuditReturn } from './utils/car';
export { useDSR } from './hooks/useDSR';
export type { UseDSROptions, UseDSRReturn } from './hooks/useDSR';
export { useDPIA } from './hooks/useDPIA';
export type { DPIAAnswerMap, DPIAAnswerValue, UseDPIAOptions, UseDPIAReturn } from './hooks/useDPIA';
export { useBreach } from './hooks/useBreach';
export type { UseBreachOptions, UseBreachReturn } from './hooks/useBreach';
export { useBreachNotificationAssessment } from './hooks/useBreachNotificationAssessment';
export type {
  BreachNotificationOptions, BreachNotificationItem, BreachNotificationTiming, BreachNotificationAssessment,
} from './utils/breach-notification';
export { usePrivacyPolicy } from './hooks/usePrivacyPolicy';
export type { UsePrivacyPolicyOptions, UsePrivacyPolicyReturn } from './hooks/usePrivacyPolicy';
export { useDefaultPrivacyPolicy } from './hooks/useDefaultPrivacyPolicy';
export { useLawfulBasis } from './hooks/useLawfulBasis';
export type { UseLawfulBasisOptions, UseLawfulBasisReturn } from './hooks/useLawfulBasis';
export { useCrossBorderTransfer } from './hooks/useCrossBorderTransfer';
export type {
  UseCrossBorderTransferOptions,
  UseCrossBorderTransferReturn,
} from './hooks/useCrossBorderTransfer';
export { useROPA } from './hooks/useROPA';
export type { UseROPAOptions, UseROPAReturn } from './hooks/useROPA';

// Compliance score
export { useComplianceScore } from './hooks/useComplianceScore';
export type { UseComplianceScoreOptions } from './hooks/useComplianceScore';
export type {
  ComplianceInput,
  ComplianceReport,
  ComplianceScoreOptions,
  ComplianceApplicability,
  ComplianceRulesetOverrides,
} from './utils/compliance-score';

export { useAdaptivePolicyWizard } from './hooks/useAdaptivePolicyWizard';
export type { UseAdaptivePolicyWizardOptions, UseAdaptivePolicyWizardReturn } from './hooks/useAdaptivePolicyWizard';

// Accessibility primitives
export { useFocusTrap } from './hooks/useFocusTrap';
export type { UseFocusTrapOptions } from './hooks/useFocusTrap';
