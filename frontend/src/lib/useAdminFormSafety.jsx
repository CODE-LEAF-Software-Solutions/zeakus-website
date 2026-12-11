import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

const AdminUnsavedContext = createContext({
  hasUnsavedChanges: false,
  setEditorDirty: () => {},
  guardNavigation: (action) => action?.(),
  confirmDialog: null,
  requestConfirm: () => {},
  closeConfirm: () => {},
});

export function useAdminUnsaved() {
  return useContext(AdminUnsavedContext);
}

/**
 * Provides app-wide unsaved-changes tracking across all /admin sections, tabs,
 * forms, and browser unload, plus a single in-app confirmation modal.
 */
export function AdminUnsavedProvider({ children }) {
  const dirtyIdsRef = useRef(new Set());
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState(null);

  const setEditorDirty = useCallback((id, dirty) => {
    const set = dirtyIdsRef.current;
    const prevSize = set.size;
    if (dirty) {
      set.add(id);
    } else {
      set.delete(id);
    }
    if (set.size !== prevSize) {
      setHasUnsavedChanges(set.size > 0);
    }
  }, []);

  useEffect(() => {
    if (!hasUnsavedChanges || typeof window === "undefined") return undefined;
    const onBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [hasUnsavedChanges]);

  const closeConfirm = useCallback(() => setConfirmDialog(null), []);

  const requestConfirm = useCallback((config) => {
    setConfirmDialog(config);
  }, []);

  const guardNavigation = useCallback(
    (onProceed, options = {}) => {
      if (dirtyIdsRef.current.size === 0) {
        onProceed?.();
        return;
      }
      setConfirmDialog({
        title: options.title || "Unsaved changes",
        message:
          options.message ||
          "You have unsaved changes in this editor. Leaving now will discard them without modifying the website.",
        confirmLabel: options.confirmLabel || "Discard changes",
        cancelLabel: options.cancelLabel || "Keep editing",
        tone: "warning",
        onConfirm: () => {
          dirtyIdsRef.current.clear();
          setHasUnsavedChanges(false);
          setConfirmDialog(null);
          onProceed?.();
        },
      });
    },
    []
  );

  const value = useMemo(
    () => ({
      hasUnsavedChanges,
      setEditorDirty,
      guardNavigation,
      confirmDialog,
      requestConfirm,
      closeConfirm,
    }),
    [
      hasUnsavedChanges,
      setEditorDirty,
      guardNavigation,
      confirmDialog,
      requestConfirm,
      closeConfirm,
    ]
  );

  return (
    <AdminUnsavedContext.Provider value={value}>
      {children}
      {confirmDialog && (
        <div
          className="zca-modal-backdrop"
          role="presentation"
          onClick={closeConfirm}
        >
          <div
            className="zca-modal"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="zca-confirm-title"
            aria-describedby="zca-confirm-desc"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="zca-confirm-title">{confirmDialog.title}</h3>
            <p id="zca-confirm-desc">{confirmDialog.message}</p>
            <div className="zca-modal-actions">
              <button
                type="button"
                className="zca-btn ghost"
                onClick={closeConfirm}
              >
                {confirmDialog.cancelLabel || "Cancel"}
              </button>
              <button
                type="button"
                className={`zca-btn ${
                  confirmDialog.tone === "warning" ? "danger" : "primary"
                }`}
                onClick={() => {
                  const fn = confirmDialog.onConfirm;
                  closeConfirm();
                  fn?.();
                }}
              >
                {confirmDialog.confirmLabel || "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminUnsavedContext.Provider>
  );
}

/**
 * Registers an editor instance's dirty state with the parent AdminUnsavedProvider.
 */
export function useRegisterUnsaved(editorId, isDirty) {
  const { setEditorDirty } = useAdminUnsaved();

  useEffect(() => {
    setEditorDirty(editorId, Boolean(isDirty));
    return () => setEditorDirty(editorId, false);
  }, [editorId, isDirty, setEditorDirty]);
}

export function cloneFormSnapshot(snapshot) {
  return {
    values: { ...(snapshot?.values || {}) },
    files: { ...(snapshot?.files || {}) },
    urlInputs: { ...(snapshot?.urlInputs || {}) },
    cleared: { ...(snapshot?.cleared || {}) },
  };
}

export function snapshotsDiffer(a, b) {
  const keysA = new Set([
    ...Object.keys(a?.values || {}),
    ...Object.keys(b?.values || {}),
  ]);
  for (const k of keysA) {
    if ((a?.values?.[k] ?? "") !== (b?.values?.[k] ?? "")) return true;
  }

  const mediaKeys = new Set([
    ...Object.keys(a?.files || {}),
    ...Object.keys(b?.files || {}),
    ...Object.keys(a?.urlInputs || {}),
    ...Object.keys(b?.urlInputs || {}),
    ...Object.keys(a?.cleared || {}),
    ...Object.keys(b?.cleared || {}),
  ]);
  for (const k of mediaKeys) {
    if ((a?.files?.[k] || null) !== (b?.files?.[k] || null)) return true;
    if ((a?.urlInputs?.[k] ?? "") !== (b?.urlInputs?.[k] ?? "")) return true;
    if (Boolean(a?.cleared?.[k]) !== Boolean(b?.cleared?.[k])) return true;
  }
  return false;
}

/**
 * Shared Undo / Redo / Save-lock hook for CMS record & media forms.
 * Keeps no sensitive values in localStorage.
 */
export function useUndoResetForm({
  editorId,
  buildSnapshot,
  itemKey,
}) {
  const { guardNavigation } = useAdminUnsaved();
  const [baseline, setBaseline] = useState(() =>
    cloneFormSnapshot(buildSnapshot())
  );
  const [history, setHistory] = useState(() => ({
    past: [],
    present: cloneFormSnapshot(baseline),
    future: [],
  }));
  const [fileResetKey, setFileResetKey] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const prevItemKeyRef = useRef(itemKey);
  const lastBatchRef = useRef({ key: null, ts: 0 });

  // Re-baseline cleanly only when switching to a different record
  useEffect(() => {
    if (prevItemKeyRef.current !== itemKey) {
      prevItemKeyRef.current = itemKey;
      const fresh = cloneFormSnapshot(buildSnapshot());
      setBaseline(fresh);
      setHistory({
        past: [],
        present: cloneFormSnapshot(fresh),
        future: [],
      });
      lastBatchRef.current = { key: null, ts: 0 };
      setFileResetKey((n) => n + 1);
      setError("");
      setNotice("");
    }
  }, [itemKey, buildSnapshot]);

  const state = history.present;
  const hasChanges = useMemo(
    () => snapshotsDiffer(state, baseline),
    [state, baseline]
  );
  const canUndo = history.past.length > 0;
  const canRedo = history.future.length > 0;

  useRegisterUnsaved(editorId, hasChanges);

  const commitChange = useCallback((computeNext, batchKey = null) => {
    const now = Date.now();
    const coalesce =
      batchKey !== null &&
      lastBatchRef.current.key === batchKey &&
      now - lastBatchRef.current.ts < 650;
    lastBatchRef.current = { key: batchKey, ts: now };

    setHistory((prev) => {
      const next = cloneFormSnapshot(computeNext(prev.present));
      if (!snapshotsDiffer(next, prev.present)) return prev;
      if (coalesce && prev.past.length > 0) {
        return {
          past: prev.past,
          present: next,
          future: [],
        };
      }
      return {
        past: [...prev.past.slice(-39), cloneFormSnapshot(prev.present)],
        present: next,
        future: [],
      };
    });
    setNotice("");
  }, []);

  const updateValue = useCallback(
    (name, value) => {
      commitChange(
        (prev) => ({
          ...prev,
          values: { ...prev.values, [name]: value },
        }),
        `val:${name}`
      );
    },
    [commitChange]
  );

  const pickFile = useCallback(
    (name, file) => {
      commitChange((prev) => ({
        ...prev,
        files: { ...prev.files, [name]: file },
        cleared: { ...prev.cleared, [name]: false },
        urlInputs: { ...prev.urlInputs, [name]: "" },
      }));
    },
    [commitChange]
  );

  const changeUrl = useCallback(
    (name, val) => {
      commitChange(
        (prev) => ({
          ...prev,
          urlInputs: { ...prev.urlInputs, [name]: val },
          files: { ...prev.files, [name]: null },
          cleared: { ...prev.cleared, [name]: false },
        }),
        `url:${name}`
      );
    },
    [commitChange]
  );

  const clearMedia = useCallback(
    (name) => {
      commitChange((prev) => ({
        ...prev,
        files: { ...prev.files, [name]: null },
        urlInputs: { ...prev.urlInputs, [name]: "" },
        cleared: { ...prev.cleared, [name]: true },
      }));
      setFileResetKey((n) => n + 1);
    },
    [commitChange]
  );

  const undoChanges = useCallback(() => {
    if (!canUndo || saving) return;
    lastBatchRef.current = { key: null, ts: 0 };
    setHistory((prev) => {
      if (prev.past.length === 0) return prev;
      const previous = prev.past[prev.past.length - 1];
      return {
        past: prev.past.slice(0, -1),
        present: previous,
        future: [cloneFormSnapshot(prev.present), ...prev.future.slice(0, 39)],
      };
    });
    setFileResetKey((n) => n + 1);
    setError("");
    setNotice("Undid last change.");
  }, [canUndo, saving]);

  const redoChanges = useCallback(() => {
    if (!canRedo || saving) return;
    lastBatchRef.current = { key: null, ts: 0 };
    setHistory((prev) => {
      if (prev.future.length === 0) return prev;
      const next = prev.future[0];
      return {
        past: [...prev.past.slice(-39), cloneFormSnapshot(prev.present)],
        present: next,
        future: prev.future.slice(1),
      };
    });
    setFileResetKey((n) => n + 1);
    setError("");
    setNotice("Re-applied change.");
  }, [canRedo, saving]);

  const guardClose = useCallback(
    (onClose) => {
      if (!hasChanges) {
        onClose?.();
        return;
      }
      guardNavigation(onClose, {
        title: "Discard unsaved changes?",
        message:
          "You have unsaved edits in this form. Closing now will discard your changes without updating the website.",
      });
    },
    [guardNavigation, hasChanges]
  );

  return {
    values: state.values,
    files: state.files,
    urlInputs: state.urlInputs,
    cleared: state.cleared,
    fileResetKey,
    hasChanges,
    canUndo,
    canRedo,
    saving,
    setSaving,
    error,
    setError,
    notice,
    setNotice,
    updateValue,
    pickFile,
    changeUrl,
    clearMedia,
    undoChanges,
    redoChanges,
    guardClose,
    markSaved: (savedSnapshot) => {
      const next = cloneFormSnapshot(savedSnapshot || state);
      setBaseline(next);
      setHistory({
        past: [],
        present: cloneFormSnapshot(next),
        future: [],
      });
      lastBatchRef.current = { key: null, ts: 0 };
      setFileResetKey((n) => n + 1);
    },
  };
}

/**
 * Shared step-by-step Undo / Redo draft hook for dictionary-backed panels (e.g. TextPanel).
 */
export function useUndoRedoDraft(scopeKey = "default") {
  const [history, setHistory] = useState({ past: [], present: {}, future: [] });
  const prevScopeRef = useRef(scopeKey);
  const lastBatchRef = useRef({ key: null, ts: 0 });

  useEffect(() => {
    if (prevScopeRef.current !== scopeKey) {
      prevScopeRef.current = scopeKey;
      setHistory({ past: [], present: {}, future: [] });
      lastBatchRef.current = { key: null, ts: 0 };
    }
  }, [scopeKey]);

  const setField = useCallback((key, value) => {
    const now = Date.now();
    const coalesce =
      lastBatchRef.current.key === key && now - lastBatchRef.current.ts < 650;
    lastBatchRef.current = { key, ts: now };

    setHistory((prev) => {
      if (prev.present[key] === value) return prev;
      const next = { ...prev.present, [key]: value };
      if (coalesce && prev.past.length > 0) {
        return { past: prev.past, present: next, future: [] };
      }
      return {
        past: [...prev.past.slice(-39), { ...prev.present }],
        present: next,
        future: [],
      };
    });
  }, []);

  const canUndo = history.past.length > 0;
  const canRedo = history.future.length > 0;

  const undo = useCallback(() => {
    lastBatchRef.current = { key: null, ts: 0 };
    setHistory((prev) => {
      if (!prev.past.length) return prev;
      const previous = prev.past[prev.past.length - 1];
      return {
        past: prev.past.slice(0, -1),
        present: previous,
        future: [{ ...prev.present }, ...prev.future.slice(0, 39)],
      };
    });
  }, []);

  const redo = useCallback(() => {
    lastBatchRef.current = { key: null, ts: 0 };
    setHistory((prev) => {
      if (!prev.future.length) return prev;
      const next = prev.future[0];
      return {
        past: [...prev.past.slice(-39), { ...prev.present }],
        present: next,
        future: prev.future.slice(1),
      };
    });
  }, []);

  const clear = useCallback(() => {
    lastBatchRef.current = { key: null, ts: 0 };
    setHistory({ past: [], present: {}, future: [] });
  }, []);

  return {
    draft: history.present,
    canUndo,
    canRedo,
    setField,
    undo,
    redo,
    clear,
  };
}
