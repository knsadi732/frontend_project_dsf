import { useState } from 'react';
import { useAttendanceQuery } from '@/features/attendance/queries/useAttendanceQuery';
import { AppTable } from '@/components/ui/AppTable';
import { BaseBadge } from '@/components/ui/BaseBadge';
import { RefreshButton } from '@/components/ui/RefreshButton';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { PeriodSelectorBar } from '@/features/compliance/components/PeriodSelectorBar';
import { usePeriodSelector } from '@/features/compliance/utils/usePeriodSelector';
import { DEFAULT_PAGE_SIZE } from '@/config/constants';
import { getEmployeeFullName } from '@/utils/employeeName';
import { CategorizedFilterPanel } from '@/components/ui/CategorizedFilterPanel';

const ATTENDANCE_STATUS_VARIANT = { present: 'success', absent: 'danger', half_day: 'warning', on_leave: 'info' };

// Read-only: the backend has no create/update/delete for attendance, only
// GET /attendance. Records are created automatically on login (see
// useLoginMutation), so this panel is a filterable log, not a CRUD screen.
export function AttendancePanel({ employeesById, employeeOptions }) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [employeeId, setEmployeeId] = useState('');
  const periodSelector = usePeriodSelector({ defaultType: 'custom' });

  const { data, isLoading, isFetching, refetch } = useAttendanceQuery({
    page,
    pageSize,
    employeeId: employeeId || undefined,
    dateFrom: periodSelector.range.from,
    dateTo: periodSelector.range.to,
  });

  const columns = [
    { key: 'employee', header: 'Employee', render: (row) => employeesById?.[row.employeeId] ? getEmployeeFullName(employeesById[row.employeeId]) : row.employeeId },
    { key: 'date', header: 'Date' },
    { key: 'checkIn', header: 'Check-in', render: (row) => row.checkIn || '—' },
    { key: 'checkOut', header: 'Check-out', render: (row) => row.checkOut || '—' },
    {
      key: 'flags',
      header: 'Flags',
      render: (row) => (
        <div className="flex gap-1">
          {row.lateEntry && <BaseBadge variant="warning">Late</BaseBadge>}
          {row.earlyExit && <BaseBadge variant="warning">Early exit</BaseBadge>}
        </div>
      ),
    },
    { key: 'status', header: 'Status', render: (row) => <StatusBadge status={row.status ?? 'present'} variantMap={ATTENDANCE_STATUS_VARIANT} /> },
  ];

  return (
    <div className="flex flex-col gap-3">
      <div className="flex justify-end">
        <RefreshButton onClick={refetch} isFetching={isFetching} />
      </div>

      <div className="grid grid-cols-3 gap-4">
        <CategorizedFilterPanel
          categories={[
            { key: 'employeeId', label: 'Employee', options: [{ value: '', label: 'All' }, ...employeeOptions] },
          ]}
          values={{ employeeId }}
          onApply={(draft) => {
            setEmployeeId(draft.employeeId ?? '');
            setPage(1);
          }}
        />
      </div>

      <PeriodSelectorBar state={periodSelector} showRangeLabel={false} />

      <AppTable
        columns={columns}
        data={data?.data ?? []}
        total={data?.total ?? 0}
        page={page}
        pageSize={pageSize}
        isLoading={isLoading}
        onPageChange={setPage}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setPage(1);
        }}
        emptyMessage="No attendance records yet"
      />
    </div>
  );
}
