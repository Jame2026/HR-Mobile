export type WorkingOutsideStatus = 'pending' | 'checked_in' | 'checked_out';

export interface WorkingOutsideItem {
  id: string;
  title: string;
  description: string | null;
  fromDate: string;
  workStatus: WorkingOutsideStatus;
  approvalStatus: string | null;
  address: string | null;
  checkedInAt: string | null;
  checkedOutAt: string | null;
}

export interface CreateWorkingOutsideInput {
  title: string;
  workDate: string;
  description?: string;
  address?: string;
}
