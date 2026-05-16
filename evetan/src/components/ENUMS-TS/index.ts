export const MODES = {
  BROWSE: 'Browse',
  ADD: 'New',
  EDIT: 'Edit',
} as const;

export type ModeType = typeof MODES[keyof typeof MODES];

export interface PaymentMode {
  name: string;
  code: string;
}

export const paymentModes: PaymentMode[] = [
  { name: 'Cash', code: 'C' },
  { name: 'Bank', code: 'B' },
];


export const bankDetailManageAttachmentRuleCode = "BACD";