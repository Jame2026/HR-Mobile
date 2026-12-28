export interface LeaveDecisionState {
  status: string;
  state: string;
  eligibleStepIds: string[];
  reason?: string;
}
