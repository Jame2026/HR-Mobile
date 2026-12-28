export interface AttendanceTodayRecord {
  id: string;
  clockIn: string | null;
  clockOut: string | null;
  notes: string | null;
}

export interface GeofenceState {
  todayRecord: AttendanceTodayRecord | null;
  outsideTaskCount: number;
  shiftAssignmentCount: number;
}

export interface TodayShiftInfo {
  shiftName: string | null;
  startTime: string | null;
  endTime: string | null;
  lateReasonRequired: boolean;
  earlyReasonRequired: boolean;
}

export interface CheckActionInput {
  notes?: string;
  lateReason?: string;
  earlyReason?: string;
}
