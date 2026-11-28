import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { labelApi } from '../api/endpoints';
import LabelCard from '../components/LabelCard';

export default function LabelTool() {
  const queryClient = useQueryClient();

  const queueQuery = useQuery({
    queryKey: ['label-queue'],
    queryFn: labelApi.queue
  });

  const statsQuery = useQuery({
    queryKey: ['label-stats'],
    queryFn: labelApi.stats
  });

  const submitMutation = useMutation({
    mutationFn: labelApi.submit,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['label-queue'] });
      queryClient.invalidateQueries({ queryKey: ['label-stats'] });
    }
  });

  const queue = queueQuery.data?.items || [];
  const stats = statsQuery.data;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Blind Labeling Tool</h1>
        <p className="text-sm text-slate-500">
          Annotate ground-truth risk labels from raw HTTP headers without seeing RBSA scores.
        </p>
      </div>

      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <div className="text-xs text-slate-500">Total Labels</div>
            <div className="text-2xl font-bold text-slate-900">{stats.totalLabels}</div>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <div className="text-xs text-slate-500">Unique Scans Labeled</div>
            <div className="text-2xl font-bold text-slate-900">{stats.uniqueScansLabeled}</div>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <div className="text-xs text-slate-500">Double-Labeled Pairs</div>
            <div className="text-2xl font-bold text-slate-900">{stats.doubleLabeledScans}</div>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <div className="text-xs text-slate-500">Cohen&apos;s Kappa (κ)</div>
            <div className="text-2xl font-bold text-emerald-700">
              {stats.kappa !== null ? stats.kappa : 'N/A'}
            </div>
          </div>
        </div>
      )}

      {queueQuery.isLoading ? (
        <div className="p-8 text-center text-slate-500">Loading labeling queue...</div>
      ) : queue.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-sm text-slate-500">
          No unlabeled completed scans remaining in your queue.
        </div>
      ) : (
        <LabelCard
          item={queue[0]}
          onSubmit={(payload) => submitMutation.mutate(payload)}
          submitting={submitMutation.isPending}
        />
      )}
    </div>
  );
}
