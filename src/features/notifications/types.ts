export interface NotificationItem {
  id: string;
  title: string;
  message: string | null;
  type: string;
  source: string;
  isRead: boolean;
  createdAt: string | null;
}
