import { useMemo, useState } from 'react';
import { useLoansQuery } from '@/features/loans/queries/useLoansQuery';
import { useCreateLoan } from '@/features/loans/mutations/useCreateLoan';
import { useFundingSourcesQuery } from '@/features/ledger/queries/useFundingSourcesQuery';
import { LoanFormModal } from '@/features/loans/components/LoanFormModal';
import { LoanDetailModal } from '@/features/loans/components/LoanDetailModal';
import { AppTable } from '@/components/ui/AppTable';
import { RefreshButton } from '@/components/ui/RefreshButton';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { CancelButton, CreateButton } from '@/components/ui/ActionButtons';
import { Can } from '@/routes/PermissionGuard';
import { MODULES, ACTIONS } from '@/constants/roles';
import { LOAN_STATUS_OPTIONS } from '@/features/loans/validators/loan.schema';
import { DEFAULT_PAGE_SIZE } from '@/config/constants';
import { CategorizedFilterPanel } from '@/components/ui/CategorizedFilterPanel';

const LOAN_STATUS_VARIANT = { active: 'warning', closed: 'success', written_off: 'danger' };

/** Informal debt — family/friend/owner advances tagged as 'loan' in Funding Sources — shown alongside formal loans. */
function toInformalLoanRow(fundingSource) {
  return {
    id: `fs-${fundingSource.id}`,
    isInformal: true,
    loanNumber: '—',
    lenderName: fundingSource.partyName,
    lenderType: fundingSource.partyType,
    principalAmount: fundingSource.totalFunded,
    interestRate: null,
    interestType: null,
    startDate: '—',
    status: 'active',
  };
}

export function LoansPanel() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [status, setStatus] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [selectedLoanId, setSelectedLoanId] = useState(null);

  const { data, isLoading, isFetching, refetch } = useLoansQuery({ page, pageSize, status: status || undefined });
  const { data: fundingSourcesData } = useFundingSourcesQuery();
  const createLoan = useCreateLoan();

  const informalLoans = useMemo(
    () =>
      (fundingSourcesData?.data ?? [])
        .filter((fs) => fs.defaultFundingType === 'loan')
        .map(toInformalLoanRow),
    [fundingSourcesData],
  );

  const handleSubmit = (values) => {
    createLoan.mutateAsync(values).then(() => setFormOpen(false));
  };

  const rows = page === 1 && !status ? [...(data?.data ?? []), ...informalLoans] : data?.data ?? [];
  const total = (data?.total ?? 0) + (!status ? informalLoans.length : 0);

  const columns = [
    {
      key: 'source',
      header: 'Source',
      render: (row) => <StatusBadge status={row.isInformal ? 'informal' : 'formal'} variantMap={{ informal: 'default', formal: 'success' }} />,
    },
    { key: 'loanNumber', header: 'Loan #' },
    { key: 'lenderName', header: 'Lender', render: (row) => <span className="capitalize">{row.lenderName} <span className="text-text-muted">({row.lenderType})</span></span> },
    { key: 'principalAmount', header: 'Principal', render: (row) => `₹${row.principalAmount.toLocaleString('en-IN')}` },
    { key: 'interestRate', header: 'Interest', render: (row) => (row.isInformal ? '—' : `${row.interestRate}% (${row.interestType})`) },
    { key: 'startDate', header: 'Start date' },
    { key: 'status', header: 'Status', render: (row) => <StatusBadge status={row.status} variantMap={LOAN_STATUS_VARIANT} /> },
    {
      key: 'actions',
      header: '',
      render: (row) =>
        !row.isInformal &&
        row.status === 'active' && (
          <div className="flex justify-end">
            <Can module={MODULES.FINANCE} action={ACTIONS.EDIT}>
              <CancelButton label="Write off loan" onClick={(e) => { e.stopPropagation(); setSelectedLoanId(row.id); }} />
            </Can>
          </div>
        ),
    },
  ];

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <p className="text-sm text-text-muted">
          Money borrowed by the company — formal loans (bank/vendor) plus informal debt from owner/family/friends
          tagged as 'loan' in Funding Sources.
        </p>
        <div className="flex items-center gap-2">
          <RefreshButton onClick={refetch} isFetching={isFetching} />
          <Can module={MODULES.FINANCE} action={ACTIONS.CREATE}>
            <CreateButton onClick={() => setFormOpen(true)}>New loan</CreateButton>
          </Can>
        </div>
      </div>

      <CategorizedFilterPanel
        categories={[
          { key: 'status', label: 'Status', options: [{ value: '', label: 'All' }, ...LOAN_STATUS_OPTIONS] },
        ]}
        values={{ status }}
        onApply={(draft) => {
          setStatus(draft.status ?? '');
          setPage(1);
        }}
      />

      <AppTable
        columns={columns}
        data={rows}
        total={total}
        page={page}
        pageSize={pageSize}
        isLoading={isLoading}
        onPageChange={setPage}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setPage(1);
        }}
        onRowClick={(loan) => !loan.isInformal && setSelectedLoanId(loan.id)}
        emptyMessage="No loans recorded yet"
      />

      <LoanFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={handleSubmit}
        isSubmitting={createLoan.isPending}
      />

      {selectedLoanId && <LoanDetailModal loanId={selectedLoanId} onClose={() => setSelectedLoanId(null)} />}
    </div>
  );
}
