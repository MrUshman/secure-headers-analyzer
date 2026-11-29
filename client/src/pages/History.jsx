import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { scanApi } from '../api/endpoints';
import DataTable from '../components/DataTable';
import RiskBadge from '../components/RiskBadge';
import { TrendChart } from '../components/Charts';
import { getLetterGrade } from '../utils/grade';

export default function History() {
  const navigate = useNavigate();
  const [originFilter, setOriginFilter] = useState('');
  const [riskClass, setRiskClass] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);

  const { data, isLoading, isError } = useQuery({
    queryKey: ['scans-history', originFilter, riskClass],
    queryFn: () =>
      scanApi.list({
        origin: originFilter || undefined,
        riskClass: riskClass || undefined
      })
  });

  const toggleSelect = (id) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  };

  const handleCompare = () => {
    if (selectedIds.length === 2) {
      navigate(`/compare?a=${selectedIds[0]}&b=${selectedIds[1]}`);
    }
  };

  const columns = [
    {
      key: 'select',
      label: 'Compare',
      render: (row) => (
        <input
          type="checkbox"
          checked={selectedIds.includes(row.id)}
          onChange={() => toggleSelect(row.id)}
        />
      )
    },
    {
      key: 'url',
      label: 'Target URL',
      render: (row) => (
        <Link to={`/scans/${row.id}`} className="font-medium text-slate-900 dark:text-slate-100 hover:underline">
          {row.url}
        </Link>
      )
    },
    { key: 'status', label: 'Status' },
    {
      key: 'score',
      label: 'Score',
      render: (row) => (typeof row.score === 'number' ? `${row.score}/100` : '-')
    },
    {
      key: 'grade',
      label: 'Grade',
      render: (row) => {
        if (typeof row.score !== 'number') return '-';
        const g = getLetterGrade(row.score);
        return (
          <span className={`inline-flex items-center px-2 py-0.5 rounded border text-xs font-bold ${g.badgeClass}`}>
            {g.grade}
          </span>
        );
      }
    },
    {
      key: 'riskClass',
      label: 'Risk',
      render: (row) => (row.riskClass ? <RiskBadge riskClass={row.riskClass} /> : '-')
    },
    {
      key: 'createdAt',
      label: 'Scanned At',
      render: (row) => new Date(row.createdAt).toLocaleString()
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Scan History</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Filter past scans or select two scans to compare.</p>
        </div>
        <button
          onClick={handleCompare}
          disabled={selectedIds.length !== 2}
          className="px-4 py-2 rounded-lg bg-slate-900 dark:bg-emerald-600 text-white text-sm font-semibold disabled:opacity-40"
        >
          Compare Selected ({selectedIds.length}/2)
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 flex flex-wrap gap-3">
        <input
          type="text"
          value={originFilter}
          onChange={(e) => setOriginFilter(e.target.value)}
          placeholder="Search by domain..."
          className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-3 py-2 text-sm flex-1 min-w-[200px]"
        />
        <select
          value={riskClass}
          onChange={(e) => setRiskClass(e.target.value)}
          className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-3 py-2 text-sm"
        >
          <option value="">All Risk Levels</option>
          <option value="low">Low</option>
          <option value="moderate">Moderate</option>
          <option value="high">High</option>
          <option value="critical">Critical</option>
        </select>
      </div>

      {data?.items?.length > 1 && <TrendChart scans={data.items} />}

      {isLoading ? (
        <div className="p-8 text-center text-slate-500">Loading history...</div>
      ) : isError ? (
        <div className="p-6 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
          Failed to load scan history.
        </div>
      ) : (
        <DataTable columns={columns} rows={data?.items || []} emptyMessage="No scans recorded yet." />
      )}
    </div>
  );
}
