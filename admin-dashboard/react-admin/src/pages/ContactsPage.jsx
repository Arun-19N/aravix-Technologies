/**
 * Contact Messages Page — Light SaaS card grid
 */
import { useState, useEffect, useCallback } from 'react';
import { contactService } from '../services/contactService';
import { formatDate, truncate, stripTags } from '../utils/sanitize';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import {
  Eye, Trash2, ChevronLeft, ChevronRight, AlertCircle,
  MessageSquare, RefreshCw, Mail, Calendar, Phone,
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function ContactsPage() {
  const [data, setData] = useState({ messages: [], total: 0, page: 1, total_pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [selectedMsg, setSelectedMsg] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchContacts = useCallback(async () => {
    setLoading(true); setError(null);
    try { setData(await contactService.getAll(page, 12)); }
    catch { setError('Failed to load messages'); }
    finally { setLoading(false); }
  }, [page]);

  useEffect(() => { fetchContacts(); }, [fetchContacts]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await contactService.delete(deleteTarget.id);
      toast.success('Message deleted');
      setDeleteTarget(null);
      fetchContacts();
    } catch { toast.error('Failed to delete'); }
    finally { setDeleting(false); }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-surface-900">Contact Messages</h2>
          <p className="text-sm text-surface-500">{data.total} total messages</p>
        </div>
        <button onClick={fetchContacts}
          className="p-2.5 rounded-xl bg-white border border-surface-200 text-surface-500 hover:text-primary-600 hover:border-primary-300 transition-all">
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" /><p>{error}</p>
        </div>
      )}

      {/* Cards */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton h-[180px] rounded-2xl" />)}
        </div>
      ) : data.messages.length === 0 ? (
        <div className="flex flex-col items-center py-20">
          <MessageSquare className="w-12 h-12 text-surface-200 mb-3" />
          <p className="text-sm text-surface-500 font-medium">No messages yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {data.messages.map(msg => (
            <div key={msg.id} className="card card-lift p-5">
              {/* Sender */}
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center text-sm font-bold text-white shadow-sm shrink-0">
                  {stripTags(msg.name)?.charAt(0)?.toUpperCase() || '?'}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-surface-800 truncate">{stripTags(msg.name)}</p>
                  <p className="text-[11px] text-surface-400 truncate">{stripTags(msg.email)}</p>
                </div>
              </div>

              {/* Preview */}
              <p className="text-sm text-surface-500 leading-relaxed line-clamp-3 mb-4">
                {truncate(stripTags(msg.message), 120)}
              </p>

              {/* Contact number */}
              {msg.phone && (
                <div className="flex items-center gap-2 mb-3 px-3 py-2 rounded-lg bg-surface-50 border border-surface-100">
                  <Phone className="w-3.5 h-3.5 text-surface-400" />
                  <span className="text-xs font-medium text-surface-600">{stripTags(msg.phone)}</span>
                </div>
              )}

              {/* Footer */}
              <div className="flex items-center justify-between pt-3 border-t border-surface-100">
                <span className="text-[11px] text-surface-400">{formatDate(msg.created_at)}</span>
                <div className="flex items-center gap-0.5">
                  <button onClick={() => setSelectedMsg(msg)} title="View"
                    className="p-2 rounded-lg text-surface-400 hover:text-primary-600 hover:bg-primary-50 transition-colors">
                    <Eye className="w-4 h-4" />
                  </button>
                  <button onClick={() => setDeleteTarget(msg)} title="Delete"
                    className="p-2 rounded-lg text-surface-400 hover:text-rose-600 hover:bg-rose-50 transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {data.total_pages > 1 && (
        <div className="flex items-center justify-between">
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

      {/* Detail Modal */}
      <Modal isOpen={!!selectedMsg} onClose={() => setSelectedMsg(null)} title="Message Details" size="md">
        {selectedMsg && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center text-base font-bold text-white shadow-sm">
                {stripTags(selectedMsg.name)?.charAt(0)?.toUpperCase() || '?'}
              </div>
              <div>
                <p className="text-sm font-semibold text-surface-900">{stripTags(selectedMsg.name)}</p>
                <p className="text-xs text-surface-500">{stripTags(selectedMsg.email)}</p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-[11px] text-surface-400">
              <Calendar className="w-3 h-3" /><span>{formatDate(selectedMsg.created_at)}</span>
            </div>

            {selectedMsg.phone && (
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-surface-50 border border-surface-100">
                <Phone className="w-3.5 h-3.5 text-surface-400" />
                <span className="text-xs font-medium text-surface-600">{stripTags(selectedMsg.phone)}</span>
              </div>
            )}

            <div className="pt-3 border-t border-surface-100">
              <p className="text-[11px] font-semibold text-surface-500 mb-2 uppercase tracking-wider">Message</p>
              <div className="p-4 rounded-xl bg-surface-50 border border-surface-100">
                <p className="text-sm text-surface-700 leading-relaxed whitespace-pre-wrap">{stripTags(selectedMsg.message)}</p>
              </div>
            </div>

            <a href={`mailto:${selectedMsg.email}?subject=Re: Contact from ${selectedMsg.name}`}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary-50 text-primary-700 text-xs font-semibold hover:bg-primary-100 transition-colors">
              <Mail className="w-3.5 h-3.5" /> Reply via Email
            </a>
          </div>
        )}
      </Modal>

      <ConfirmDialog isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete}
        loading={deleting} title="Delete Message"
        message={`Delete message from "${deleteTarget?.name}"? This cannot be undone.`} />
    </div>
  );
}
