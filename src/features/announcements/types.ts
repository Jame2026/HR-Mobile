export interface AnnouncementItem {
  id: string;
  title: string;
  content: string;
  category: string;
  priority: 'urgent' | 'high' | 'normal';
  authorName: string | null;
  pinned: boolean;
  publishedAt: string | null;
}
