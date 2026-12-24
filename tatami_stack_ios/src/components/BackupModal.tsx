import React, { useState, useRef } from 'react';
import { motion } from 'motion/react';
import { Download, Upload, X, Check, AlertCircle } from 'lucide-react';
import {
  downloadBackupFile,
  mergeBackupData,
  parseAndValidateBackup,
  ProgressBundle,
} from '../utils/backup';

interface BackupModalProps {
  bundle: ProgressBundle;
  onApplyBundle: (next: ProgressBundle) => void;
  onClose: () => void;
}

export default function BackupModal({ bundle, onApplyBundle, onClose }: BackupModalProps) {
  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );
  const fileInputRef = useRef<HTMLInputElement>(null);

  const masteredCount = Object.values(bundle.mastery).filter((s) => s === 'mastered').length;
  const learningCount = Object.values(bundle.mastery).filter((s) => s === 'learning').length;
  const notesCount = Object.keys(bundle.notes ?? {}).length;
  const customDecksCount = (bundle.customDecks ?? []).length;

  const handleDownload = () => {
    const filename = downloadBackupFile(bundle);
    setFeedback({
      type: 'success',
      message: `Saved ${filename} (${masteredCount} mastered, ${bundle.starred.length} starred, ${customDecksCount} custom decks).`,
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const parsed = parseAndValidateBackup(text);
      if (!parsed.ok) {
        setFeedback({
          type: 'error',
          message: 'error' in parsed ? parsed.error : 'Invalid backup file.',
        });
        return;
      }

      if (!('data' in parsed)) return;
      const nextBundle = mergeBackupData(bundle, parsed.data, importMode);
      onApplyBundle(nextBundle);

      const nextMastered = Object.values(nextBundle.mastery).filter(
        (s) => s === 'mastered'
      ).length;
      const nextDecks = (nextBundle.customDecks ?? []).length;
      setFeedback({
        type: 'success',
        message:
          importMode === 'merge'
            ? `Progress merged — now ${nextMastered} mastered, ${nextBundle.starred.length} starred, and ${nextDecks} custom decks.`
            : `Backup restored — ${nextMastered} mastered, ${nextBundle.starred.length} starred, and ${nextDecks} custom decks.`,
      });
    } catch {
      setFeedback({
        type: 'error',
        message: 'Could not read that file. Please try again with a valid JSON backup.',
      });
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="backup-dialog-title"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.16 }}
        className="w-full max-w-md bg-[#131417] border border-[#2A2B31] rounded-3xl p-6 shadow-2xl space-y-5"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="backup-dialog-title" className="text-xl font-extrabold text-[#E2DFD8]">
              Backup &amp; Restore Progress
            </h2>
            <p className="text-xs text-[#9A948F] mt-1 tabular-nums">
              Current data: {masteredCount} mastered · {learningCount} learning ·{' '}
              {bundle.starred.length} starred · {notesCount} notes · {customDecksCount} decks
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close backup dialog"
            className="w-9 h-9 rounded-xl border border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8] hover:border-[#6482FF] flex items-center justify-center transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Download Section */}
        <div className="space-y-2">
          <div className="text-xs font-bold text-[#E2DFD8]">Save a copy</div>
          <button
            type="button"
            onClick={handleDownload}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#2D1B8F] text-white font-bold text-sm hover:bg-[#432ED4] transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Download Progress (.json)</span>
          </button>
        </div>

        <div className="h-px bg-[#2A2B31]" />

        {/* Upload Section */}
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#E2DFD8]">Restore from file</span>
            <div
              className="inline-flex p-0.5 bg-[#1D1918] rounded-lg border border-[#2A2B31]"
              role="group"
              aria-label="Import mode"
            >
              <button
                type="button"
                onClick={() => setImportMode('merge')}
                aria-pressed={importMode === 'merge'}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                  importMode === 'merge'
                    ? 'bg-[#2A2B31] text-[#E2DFD8]'
                    : 'text-[#9A948F] hover:text-[#E2DFD8]'
                }`}
              >
                Merge
              </button>
              <button
                type="button"
                onClick={() => setImportMode('replace')}
                aria-pressed={importMode === 'replace'}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                  importMode === 'replace'
                    ? 'bg-[#FF3366] text-white'
                    : 'text-[#9A948F] hover:text-[#E2DFD8]'
                }`}
              >
                Replace
              </button>
            </div>
          </div>

          <p className="text-xs text-[#9A948F] leading-relaxed">
            {importMode === 'merge'
              ? 'Merge combines your backup with current progress and keeps the highest mastery level for each character.'
              : 'Replace overwrites your current local mastery, starred deck, streak, and study settings.'}
          </p>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            aria-label="Upload progress backup JSON"
            onChange={handleFileChange}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#1A1C21] border border-[#2A2B31] text-[#E2DFD8] font-bold text-sm hover:border-[#6482FF] hover:bg-[#22252D] transition-colors"
          >
            <Upload className="w-4 h-4 text-[#6482FF]" />
            <span>Upload Backup File (.json)</span>
          </button>
        </div>

        {/* Inline Status Feedback */}
        {feedback && (
          <div
            role="status"
            data-testid="backup-feedback"
            className={`flex items-start gap-2 p-3 rounded-xl border text-xs font-medium ${
              feedback.type === 'success'
                ? 'bg-[#0B291F] border-[#009966]/60 text-[#2CE09B]'
                : 'bg-[#2B121B] border-[#FF3366]/60 text-[#FF6B91]'
            }`}
          >
            {feedback.type === 'success' ? (
              <Check className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            )}
            <span>{feedback.message}</span>
          </div>
        )}
      </motion.div>
    </div>
  );
}
