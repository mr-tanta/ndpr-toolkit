import React, { useState, useEffect } from 'react';
import { ROPAManager } from '../components/ropa/ROPAManager';
import type { ROPAManagerClassNames } from '../components/ropa/ROPAManager';
import type { RecordOfProcessingActivities, ProcessingRecord } from '../types/ropa';
import type { StorageAdapter } from '../adapters/types';
import { saveToAdapter } from './save-to-adapter';

const DEFAULT_ROPA: RecordOfProcessingActivities = {
  id: 'ndpr-ropa-default',
  organizationName: 'Your Organisation',
  organizationContact: '',
  organizationAddress: '',
  records: [],
  lastUpdated: Date.now(),
  version: '1.0',
};

/**
 * UX copy overrides for the NDPRROPA preset. Pass any subset to
 * replace the default text without dropping to the lower-level
 * `<ROPAManager>` API.
 */
export interface NDPRROPACopy {
  /** Manager heading. Default: "Record of Processing Activities (ROPA)" */
  title?: string;
  /** Body paragraph under the heading. */
  description?: string;
}

export interface NDPRROPAProps {
  initialData?: RecordOfProcessingActivities;
  adapter?: StorageAdapter<RecordOfProcessingActivities>;
  /**
   * Called when `adapter.save()` throws or rejects. The change is still on
   * screen but not stored, so tell the user or retry. Logged when omitted.
   */
  onSaveError?: (ctx: { error: unknown }) => void;
  classNames?: ROPAManagerClassNames;
  unstyled?: boolean;

  /**
   * UX copy overrides — see {@link NDPRROPACopy}.
   */
  copy?: NDPRROPACopy;
}

export const NDPRROPA: React.FC<NDPRROPAProps> = ({
  initialData,
  adapter,
  onSaveError,
  classNames,
  unstyled,
  copy,
}) => {
  const [ropa, setRopa] = useState<RecordOfProcessingActivities>(initialData ?? DEFAULT_ROPA);

  useEffect(() => {
    if (!adapter) return;
    let cancelled = false;
    const doLoad = async () => {
      try {
        const saved = await adapter.load();
        if (!cancelled && saved) setRopa(saved);
      } catch {
        // Adapter failure shouldn't break the UI — keep the in-memory state.
      }
    };
    void doLoad();
    return () => { cancelled = true; };
  }, [adapter]);

  const persist = (updated: RecordOfProcessingActivities) => {
    if (!adapter) return;
    void saveToAdapter(
      'NDPRROPA', adapter, updated,
      onSaveError && ((error) => onSaveError({ error })),
    );
  };

  const handleAddRecord = (record: ProcessingRecord) => {
    const updated: RecordOfProcessingActivities = {
      ...ropa,
      records: [...ropa.records, record],
      lastUpdated: Date.now(),
    };
    setRopa(updated);
    persist(updated);
  };

  const handleUpdateRecord = (id: string, updates: Partial<ProcessingRecord>) => {
    const updated: RecordOfProcessingActivities = {
      ...ropa,
      records: ropa.records.map(r =>
        r.id === id ? { ...r, ...updates, updatedAt: Date.now() } : r
      ),
      lastUpdated: Date.now(),
    };
    setRopa(updated);
    persist(updated);
  };

  const handleArchiveRecord = (id: string) => {
    const updated: RecordOfProcessingActivities = {
      ...ropa,
      records: ropa.records.map(r =>
        r.id === id ? { ...r, status: 'archived' as const, updatedAt: Date.now() } : r
      ),
      lastUpdated: Date.now(),
    };
    setRopa(updated);
    persist(updated);
  };

  return (
    <ROPAManager
      ropa={ropa}
      onAdd={handleAddRecord}
      onUpdate={handleUpdateRecord}
      onArchive={handleArchiveRecord}
      classNames={classNames}
      unstyled={unstyled}
      title={copy?.title}
      description={copy?.description}
    />
  );
};
