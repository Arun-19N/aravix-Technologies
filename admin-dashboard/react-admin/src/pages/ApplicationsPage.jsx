/**
 * Applications Page — Light SaaS table with cards
 */
import { useState, useEffect, useCallback } from 'react';
import { applicationService } from '../services/applicationService';
import { formatDate, truncate, stripTags } from '../utils/sanitize';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import {
  Eye, Trash2, ChevronLeft, ChevronRight, Loader2, AlertCircle,
  Briefcase, RefreshCw, CheckCircle, XCircle, FileText, Filter,
} from 'lucide-react';
import toast from 'react-hot-toast';

const statusStyles = {
  pending: { bg: 'bg-amber-50', text: 'text-amber-700', dot: 'bg-amber-500' },
  approved: { bg: 'bg-emerald-50', text: 'text-emerald-700', dot: 'bg-emerald-500' },
  rejected: { bg: 'bg-rose-50', text: 'text-rose-700', dot: 'bg-rose-500' },
};

export default function ApplicationsPage() {
  const [data, setData] = useState({ applications: [], total: 0, page: 1, total_pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState('');
  const [selectedApp, setSelectedApp] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(null);

  const fetchApplications = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      setData(await applicationService.getAll(page, 15, filter || null));
    } catch { setError('Failed to load applications'); }
    finally { setLoading(false); }
  }, [page, filter]);

  useEffect(() => { fetchApplications(); }, [fetchApplications]);

  const handleStatusUpdate = async (id, newStatus) => {
    setUpdatingStatus(id);
    try {
      await applicationService.updateStatus(id, newStatus);
      toast.success(`Application ${newStatus}`);
      fetchApplications();
    } catch { toast.error('Failed to update status'); }
    finally { setUpdatingStatus(null); }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await applicationService.delete(deleteTarget.id);
      toast.success('Application deleted');
      setDeleteTarget(null);
      fetchApplications();
    } catch { toast.error('Failed to delete'); }
    finally { setDeleting(false); }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-surface-900">Job Applications</h2>
          <p className="text-sm text-surface-500">{data.total} total submissions</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-surface-400" />
            <select value={filter} onChange={e => { setFilter(e.target.value); setPage(1); }}
              className="pl-9 pr-8 py-2.5 rounded-xl bg-white border border-surface-200 text-xs font-medium text-surface-700 focus:outline-none focus:border-primary-500 focus:ring-[3px] focus:ring-primary-500/10 transition-all appearance-none cursor-pointer">
              <option value="">All Status</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
          <button onClick={fetchApplications}
            className="p-2.5 rounded-xl bg-white border border-surface-200 text-surface-500 hover:text-primary-600 hover:border-primary-300 transition-all">
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" /><p>{error}</p>
        </div>
      )}

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-surface-100 bg-surface-50">
                <th className="text-left px-5 py-3.5 text-[11px] font-semibold text-surface-500 uppercase tracking-wider">Name</th>
                <th className="text-left px-5 py-3.5 text-[11px] font-semibold text-surface-500 uppercase tracking-wider hidden md:table-cell">Email</th>
                <th className="text-left px-5 py-3.5 text-[11px] font-semibold text-surface-500 uppercase tracking-wider hidden lg:table-cell">Skills</th>
                <th className="text-left px-5 py-3.5 text-[11px] font-semibold text-surface-500 uppercase tracking-wider">Status</th>
                <th className="text-left px-5 py-3.5 text-[11px] font-semibold text-surface-500 uppercase tracking-wider hidden sm:table-cell">Date</th>
                <th className="text-right px-5 py-3.5 text-[11px] font-semibold text-surface-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-100">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>{[...Array(6)].map((__, j) => (
                    <td key={j} className={`px-5 py-4 ${j===1?'hidden md:table-cell':''} ${j===2?'hidden lg:table-cell':''} ${j===4?'hidden sm:table-cell':''}`}>
                      <div className="skeleton h-4 w-20 rounded" />
                    </td>
                  ))}</tr>
                ))
              ) : data.applications.length === 0 ? (
                <tr><td colSpan="6" className="px-5 py-16 text-center">
                  <Briefcase className="w-10 h-10 text-surface-200 mx-auto mb-3" />
                  <p className="text-sm text-surface-500 font-medium">No applications found</p>
                </td></tr>
              ) : data.applications.map(app => {
                const s = statusStyles[app.status] || statusStyles.pending;
                return (
                  <tr key={app.id} className="hover:bg-surface-50/60 transition-colors">
                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold text-surface-800">{stripTags(app.first_name)} {stripTags(app.last_name)}</p>
                    </td>
                    <td className="px-5 py-4 hidden md:table-cell">
                      <p className="text-sm text-surface-500">{stripTags(app.email)}</p>
                    </td>
                    <td className="px-5 py-4 hidden lg:table-cell">
                      <p className="text-sm text-surface-500">{truncate(stripTags(app.skills), 25)}</p>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold ${s.bg} ${s.text}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />{app.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 hidden sm:table-cell">
                      <p className="text-xs text-surface-400">{formatDate(app.created_at)}</p>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => setSelectedApp(app)} title="View"
                          className="p-2 rounded-lg text-surface-400 hover:text-primary-600 hover:bg-primary-50 transition-colors">
                          <Eye className="w-4 h-4" />
                        </button>
                        <button onClick={() => setDeleteTarget(app)} title="Delete"
                          className="p-2 rounded-lg text-surface-400 hover:text-rose-600 hover:bg-rose-50 transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {data.total_pages > 1 && (
          <div className="flex items-center justify-between px-5 py-3.5 border-t border-surface-100 bg-surface-50/50">
            <p className="text-xs text-surface-500">Page {data.page} of {data.total_pages}</p>
            <div className="flex items-center gap-1">
              <button onClick={() => setPage(p => Math.max(1, p-1))} disabled={page<=1}
                className="p-2 rounded-lg text-surface-400 hover:text-surface-700 hover:bg-white disabled:opacity-30 transition-colors">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button onClick={() => setPage(p => Math.min(data.total_pages, p+1))} disabled={page>=data.total_pages}
                className="p-2 rounded-lg text-surface-400 hover:text-surface-700 hover:bg-white disabled:opacity-30 transition-colors">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      <Modal isOpen={!!selectedApp} onClose={() => setSelectedApp(null)} title="Application Details" size="md">
        {selectedApp && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <Field label="First Name" value={stripTags(selectedApp.first_name)} />
              <Field label="Last Name" value={stripTags(selectedApp.last_name)} />
              <Field label="Email" value={stripTags(selectedApp.email)} />
              <Field label="Applied" value={formatDate(selectedApp.created_at)} />
            </div>
            <Field label="Skills" value={stripTags(selectedApp.skills)} />
            {selectedApp.resume_path && (
              <div>
                <p className="text-[11px] font-semibold text-surface-500 mb-1.5 uppercase tracking-wider">Resume</p>
                <a href={selectedApp.resume_path} target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-primary-50 text-primary-700 text-xs font-semibold hover:bg-primary-100 transition-colors">
                  <FileText className="w-3.5 h-3.5" /> Download Resume
                </a>
              </div>
            )}
            <div>
              <p className="text-[11px] font-semibold text-surface-500 mb-1.5 uppercase tracking-wider">Status</p>
              {(() => { const s = statusStyles[selectedApp.status] || statusStyles.pending; return (
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold ${s.bg} ${s.text}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />{selectedApp.status}
                </span>
              ); })()}
            </div>
            <div className="flex gap-2 pt-4 border-t border-surface-100">
              {selectedApp.status !== 'approved' && (
                <button onClick={() => { handleStatusUpdate(selectedApp.id, 'approved'); setSelectedApp(null); }}
                  disabled={updatingStatus === selectedApp.id}
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 shadow-sm transition-all disabled:opacity-50">
                  {updatingStatus === selectedApp.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle className="w-3.5 h-3.5" />} Approve
                </button>
              )}
              {selectedApp.status !== 'rejected' && (
                <button onClick={() => { handleStatusUpdate(selectedApp.id, 'rejected'); setSelectedApp(null); }}
                  disabled={updatingStatus === selectedApp.id}
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-rose-600 hover:bg-rose-500 shadow-sm transition-all disabled:opacity-50">
                  {updatingStatus === selectedApp.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <XCircle className="w-3.5 h-3.5" />} Reject
                </button>
              )}
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete}
        loading={deleting} title="Delete Application"
        message={`Delete application from "${deleteTarget?.first_name} ${deleteTarget?.last_name}"? This cannot be undone.`} />
    </div>
  );
}

function Field({ label, value }) {
  return (
    <div>
      <p className="text-[11px] font-semibold text-surface-500 mb-1 uppercase tracking-wider">{label}</p>
      <p className="text-sm text-surface-800 font-medium">{value || '—'}</p>
    </div>
  );
}
