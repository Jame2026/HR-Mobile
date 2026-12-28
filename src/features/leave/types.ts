export interface LeaveEmployeeSummary {
  id: string;
  name: string;
}

export interface LeaveRequestItem {
  id: string;
  employeeId: string;
  employeeName: string | null;
  leaveType: string;
  startDate: string;
  endDate: string;
  days: number;
  period: string | null;
  reason: string | null;
  status: string;
  managedByGlobalApproval: boolean;
}

export interface ApplyLeaveInput {
  leaveTypeId: string;
  startDate: string;
  endDate: string;
  days: number;
  reason?: string;
}
