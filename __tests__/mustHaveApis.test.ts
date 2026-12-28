import {
  clearSessionTokens,
  setSessionTokens,
} from '../src/services/apiClient';
import {
  fetchGeofenceState,
  submitCheckIn,
} from '../src/features/attendance/api';
import {
  createWorkingOutsideRequest,
  fetchWorkingOutsideList,
} from '../src/features/workingOutside/api';
import {
  cancelLeaveRequest,
  fetchLeaves,
} from '../src/features/leave/api';
import {
  acknowledgeAnnouncement,
  fetchAnnouncements,
} from '../src/features/announcements/api';
import {
  fetchNotifications,
  markAllNotificationsRead,
} from '../src/features/notifications/api';
import {
  fetchLeaveDecisionState,
  submitLeaveDecision,
} from '../src/features/approvals/api';

function mockJsonResponse(status: number, body: unknown) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as Response;
}

describe('must-have feature API clients', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    setSessionTokens({ accessToken: 'tok-1', refreshToken: 'ref-1' });
  });

  afterEach(() => {
    clearSessionTokens();
    globalThis.fetch = originalFetch;
  });

  test('attendance parses geofence state and posts check-in', async () => {
    const fetchMock = jest
      .fn()
      .mockResolvedValueOnce(
        mockJsonResponse(200, {
          success: true,
          message: 'ok',
          data: {
            todayRecord: {
              id: 'rec-1',
              clock_in: '2026-12-28T08:00:00.000Z',
              clock_out: null,
              notes: 'On time',
            },
            outsideTasks: [{ id: 'o-1' }],
            shiftAssignments: [{ id: 's-1' }, { id: 's-2' }],
          },
        }),
      )
      .mockResolvedValueOnce(
        mockJsonResponse(201, { success: true, message: 'created', data: {} }),
      );
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const state = await fetchGeofenceState('2026-12-28');
    expect(state.todayRecord?.id).toBe('rec-1');
    expect(state.outsideTaskCount).toBe(1);
    expect(state.shiftAssignmentCount).toBe(2);

    await submitCheckIn({ notes: 'Morning' });
    const [url, init] = fetchMock.mock.calls[1];
    expect(url).toContain('/attendance/check-in');
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body)).toEqual({ notes: 'Morning' });
  });

  test('working-outside lists and creates requests', async () => {
    const fetchMock = jest
      .fn()
      .mockResolvedValueOnce(
        mockJsonResponse(200, {
          success: true,
          message: 'ok',
          data: [
            {
              id: 'wo-1',
              title: 'Client Visit',
              from_date: '2026-12-28',
              work_status: 'pending',
              work_address: 'HQ',
            },
          ],
        }),
      )
      .mockResolvedValueOnce(
        mockJsonResponse(201, {
          success: true,
          message: 'created',
          data: { id: 'wo-2' },
        }),
      );
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const list = await fetchWorkingOutsideList('emp-1');
    expect(list).toHaveLength(1);
    expect(list[0].title).toBe('Client Visit');

    const created = await createWorkingOutsideRequest(
      { title: 'Site B', workDate: '2026-12-29' },
      'emp-1',
    );
    expect(created.id).toBe('wo-2');
    const [, init] = fetchMock.mock.calls[1];
    expect(JSON.parse(init.body)).toMatchObject({
      employeeId: 'emp-1',
      title: 'Site B',
      workDate: '2026-12-29',
      requestApproval: true,
    });
  });

  test('leave lists requests and cancels pending leave', async () => {
    const fetchMock = jest
      .fn()
      .mockResolvedValueOnce(
        mockJsonResponse(200, {
          success: true,
          message: 'ok',
          data: [
            {
              id: 'lv-1',
              employee_id: 'emp-1',
              leave_type: 'Annual Leave',
              start_date: '2026-12-30T00:00:00.000Z',
              end_date: '2026-12-31T00:00:00.000Z',
              days: 2,
              status: 'pending',
              employees: { first_name: 'Jane', last_name: 'Doe' },
            },
          ],
        }),
      )
      .mockResolvedValueOnce(
        mockJsonResponse(200, { success: true, message: 'ok', data: {} }),
      );
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const list = await fetchLeaves({ employeeId: 'emp-1' });
    expect(list[0].employeeName).toBe('Jane Doe');
    expect(list[0].startDate).toBe('2026-12-30');

    await cancelLeaveRequest('lv-1');
    expect(fetchMock.mock.calls[1][0]).toContain('/leaves/lv-1/cancel');
  });

  test('announcements list and acknowledge', async () => {
    const fetchMock = jest
      .fn()
      .mockResolvedValueOnce(
        mockJsonResponse(200, {
          success: true,
          message: 'ok',
          data: [
            {
              id: 'an-1',
              title: 'Holiday Notice',
              content: 'Office closed',
              priority: 'urgent',
              pinned: true,
            },
          ],
        }),
      )
      .mockResolvedValueOnce(
        mockJsonResponse(200, {
          success: true,
          message: 'ok',
          data: { announcement_id: 'an-1' },
        }),
      );
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const list = await fetchAnnouncements('br-1');
    expect(list[0].priority).toBe('urgent');
    await acknowledgeAnnouncement('an-1');
    expect(fetchMock.mock.calls[1][0]).toContain(
      '/announcements/an-1/acknowledge',
    );
  });

  test('notifications list and mark all read', async () => {
    const fetchMock = jest
      .fn()
      .mockResolvedValueOnce(
        mockJsonResponse(200, {
          success: true,
          message: 'ok',
          data: [{ id: 'n-1', title: 'Approved', is_read: false }],
        }),
      )
      .mockResolvedValueOnce(
        mockJsonResponse(200, {
          success: true,
          message: 'ok',
          data: { count: 1 },
        }),
      );
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const list = await fetchNotifications();
    expect(list[0].isRead).toBe(false);
    await markAllNotificationsRead();
    expect(JSON.parse(fetchMock.mock.calls[1][1].body)).toEqual({ all: true });
  });

  test('approvals fetch decision state and send Idempotency-Key header', async () => {
    const fetchMock = jest
      .fn()
      .mockResolvedValueOnce(
        mockJsonResponse(200, {
          success: true,
          message: 'ok',
          data: {
            status: 'pending',
            evaluation: { state: 'pending', eligibleStepIds: ['step-1'] },
          },
        }),
      )
      .mockResolvedValueOnce(
        mockJsonResponse(200, { success: true, message: 'ok', data: {} }),
      );
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const decisionState = await fetchLeaveDecisionState('lv-9');
    expect(decisionState.eligibleStepIds).toEqual(['step-1']);

    await submitLeaveDecision('lv-9', 'approve', 'step-1');
    const [url, init] = fetchMock.mock.calls[1];
    expect(url).toContain('/leaves/lv-9/decision');
    expect(init.headers['Idempotency-Key']).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
    );
  });

  test('attendance rejects malformed payload', async () => {
    globalThis.fetch = jest.fn().mockResolvedValueOnce(
      mockJsonResponse(200, { success: true, message: 'ok', data: 'bad' }),
    ) as unknown as typeof fetch;

    await expect(fetchGeofenceState('2026-12-28')).rejects.toThrow(
      'Unexpected attendance response.',
    );
  });
});
