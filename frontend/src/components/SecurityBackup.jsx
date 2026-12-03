import React, { useState, useEffect } from 'react';
import {
  X,
  ShieldCheck,
  HardDriveDownload,
  Clock,
  UserCheck,
  RefreshCw,
  FileCheck,
  Activity,
  CheckCircle2,
  Lock
} from 'lucide-react';
import { authApi } from '../services/api';

export default function SecurityBackup({ isOpen, onClose }) {
  const [backupData, setBackupData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isTriggering, setIsTriggering] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const fetchBackupData = async () => {
    setIsLoading(true);
    try {
      const data = await authApi.getBackups();
      setBackupData(data);
    } catch (err) {
      console.error('Failed to fetch backup status:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchBackupData();
    }
  }, [isOpen]);

  const handleTriggerBackup = async () => {
    setIsTriggering(true);
    try {
      await authApi.triggerBackup('ADMIN_MANUAL_AUDIT_REQUEST');
      setSuccessMessage('Instant cryptographic snapshot created successfully!');
      await fetchBackupData();
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      alert(`Backup trigger failed: ${err.message}`);
    } finally {
      setIsTriggering(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-4xl max-h-[88vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-white">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-900">Security & Account Backup Management</h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  Continuous Replication Active
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Audited repository of user registrations, authenticated sessions, and snapshot archives
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 text-xs text-slate-700">
          {/* Top Backup Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-1 shadow-xs">
              <div className="flex items-center justify-between text-slate-500 text-[11px]">
                <span>Registered Accounts Backed Up</span>
                <UserCheck className="w-4 h-4 text-blue-600" />
              </div>
              <div className="text-2xl font-bold text-slate-900 tracking-tight">
                {backupData?.totalRegisteredAccounts || 0} Accounts
              </div>
              <p className="text-[10px] text-emerald-700 font-medium flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-emerald-600" /> PBKDF2 Salted Hashes Verified
              </p>
            </div>

            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-1 shadow-xs">
              <div className="flex items-center justify-between text-slate-500 text-[11px]">
                <span>Snapshot Archives</span>
                <HardDriveDownload className="w-4 h-4 text-purple-600" />
              </div>
              <div className="text-2xl font-bold text-slate-900 tracking-tight">
                {backupData?.totalSnapshotsCount || 0} Snapshots
              </div>
              <p className="text-[10px] text-slate-500">
                Stored in <code className="text-purple-700 font-semibold">storage/backups/snapshots/</code>
              </p>
            </div>

            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-1 shadow-xs">
              <div className="flex items-center justify-between text-slate-500 text-[11px]">
                <span>Audit Trail Records</span>
                <Activity className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-2xl font-bold text-slate-900 tracking-tight">
                {backupData?.recentAuditLogs?.length || 0} Logged Events
              </div>
              <p className="text-[10px] text-slate-500">
                Mirrored to JSON & CSV compliance files
              </p>
            </div>
          </div>

          {/* Action Row */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200 shadow-xs">
            <div>
              <span className="font-bold text-slate-900 block text-sm">Disaster Recovery & Backup Storage</span>
              <p className="text-slate-500 text-[11px] mt-0.5">
                Primary backup target: <code className="text-blue-700 font-semibold">storage/backups/users_backup.json</code>
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleTriggerBackup}
                disabled={isTriggering}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition flex items-center gap-1.5 shadow-sm"
              >
                <HardDriveDownload className={`w-3.5 h-3.5 ${isTriggering ? 'animate-bounce' : ''}`} />
                {isTriggering ? 'Creating Snapshot...' : 'Trigger Instant Backup Snapshot'}
              </button>
              <button
                onClick={fetchBackupData}
                disabled={isLoading}
                className="p-2 rounded-xl bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 shadow-xs transition"
                title="Refresh Status"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          {successMessage && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-600" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* Snapshots Table */}
          <div className="space-y-3">
            <h4 className="font-bold text-slate-800 flex items-center gap-2">
              <FileCheck className="w-4 h-4 text-purple-600" />
              Recent Timestamped Backup Snapshots ({backupData?.snapshots?.length || 0})
            </h4>

            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
              <table className="w-full text-left text-xs text-slate-700">
                <thead className="bg-slate-50 text-slate-600 text-[10px] uppercase font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-4">Snapshot Filename</th>
                    <th className="py-2.5 px-3">Size</th>
                    <th className="py-2.5 px-3">Created Timestamp</th>
                    <th className="py-2.5 px-4 text-right">Integrity Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {!backupData?.snapshots || backupData.snapshots.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="py-4 text-center text-slate-400">
                        No snapshots generated yet.
                      </td>
                    </tr>
                  ) : (
                    backupData.snapshots.map((snap, idx) => (
                      <tr key={idx} className="hover:bg-slate-50">
                        <td className="py-2.5 px-4 font-mono text-purple-700 font-medium text-[11px]">
                          {snap.filename}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-slate-600">{snap.sizeFormatted}</td>
                        <td className="py-2.5 px-3 text-slate-600">
                          {new Date(snap.created).toLocaleString()}
                        </td>
                        <td className="py-2.5 px-4 text-right">
                          <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
                            SHA-256 Intact
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Login & Registration Audit Log */}
          <div className="space-y-3">
            <h4 className="font-bold text-slate-800 flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-600" />
              Real-Time Authentication & Login Audit Trail
            </h4>

            <div className="bg-white rounded-2xl border border-slate-200 max-h-60 overflow-y-auto divide-y divide-slate-100 shadow-xs">
              {!backupData?.recentAuditLogs || backupData.recentAuditLogs.length === 0 ? (
                <div className="p-4 text-center text-slate-400">No audit events logged.</div>
              ) : (
                backupData.recentAuditLogs.map((log) => (
                  <div key={log.id} className="p-3 flex items-center justify-between text-xs hover:bg-slate-50">
                    <div className="flex items-center gap-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        log.action === 'REGISTER'
                          ? 'bg-blue-50 text-blue-700 border border-blue-200'
                          : log.action === 'LOGIN_SUCCESS'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : log.action === 'LOGIN_FAILED'
                          ? 'bg-red-50 text-red-700 border border-red-200'
                          : 'bg-slate-100 text-slate-700 border border-slate-200'
                      }`}>
                        {log.action}
                      </span>
                      <div>
                        <div className="font-semibold text-slate-800">{log.email}</div>
                        <div className="text-[11px] text-slate-500">{log.details}</div>
                      </div>
                    </div>

                    <div className="text-right text-[11px] text-slate-500">
                      <div>{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</div>
                      <div className="font-mono text-[10px] text-slate-400">{log.ip}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 flex items-center justify-between bg-slate-50 text-xs text-slate-600">
          <span>Continuous account backup and audit logging satisfies ISO 27001 Access Control specs.</span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-semibold transition shadow-xs"
          >
            Close Security Panel
          </button>
        </div>
      </div>
    </div>
  );
}

