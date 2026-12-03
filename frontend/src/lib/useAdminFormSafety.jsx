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
 * Shared Undo / Reset / Save-lock hook for CMS record & media forms.
 * Keeps no sensitive values in localStorage.
 */
export function useUndoResetForm({
  editorId,
  buildSnapshot,
  itemKey,
  onReloadSaved,
}) {
  const { requestConfirm, guardNavigation } = useAdminUnsaved();
  const [baseline, setBaseline] = useState(() =>
    cloneFormSnapshot(buildSnapshot())
  );
  const [state, setState] = useState(() => cloneFormSnapshot(baseline));
  const [fileResetKey, setFileResetKey] = useState(0);
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const prevItemKeyRef = useRef(itemKey);

  // Re-baseline cleanly only when switching to a different record
  useEffect(() => {
    if (prevItemKeyRef.current !== itemKey) {
      prevItemKeyRef.current = itemKey;
      const fresh = cloneFormSnapshot(buildSnapshot());
      setBaseline(fresh);
      setState(cloneFormSnapshot(fresh));
      setFileResetKey((n) => n + 1);
      setError("");
      setNotice("");
    }
  }, [itemKey, buildSnapshot]);

  const hasChanges = useMemo(
    () => snapshotsDiffer(state, baseline),
    [state, baseline]
  );

  useRegisterUnsaved(editorId, hasChanges);

  const updateValue = useCallback((name, value) => {
    setState((prev) => ({
      ...prev,
      values: { ...prev.values, [name]: value },
    }));
    setNotice("");
  }, []);

  const pickFile = useCallback((name, file) => {
    setState((prev) => ({
      ...prev,
      files: { ...prev.files, [name]: file },
      cleared: { ...prev.cleared, [name]: false },
      urlInputs: { ...prev.urlInputs, [name]: "" },
    }));
    setNotice("");
  }, []);

  const changeUrl = useCallback((name, val) => {
    setState((prev) => ({
      ...prev,
      urlInputs: { ...prev.urlInputs, [name]: val },
      files: { ...prev.files, [name]: null },
      cleared: { ...prev.cleared, [name]: false },
    }));
    setNotice("");
  }, []);

  const clearMedia = useCallback((name) => {
    setState((prev) => ({
      ...prev,
      files: { ...prev.files, [name]: null },
      urlInputs: { ...prev.urlInputs, [name]: "" },
      cleared: { ...prev.cleared, [name]: true },
    }));
    setFileResetKey((n) => n + 1);
    setNotice("");
  }, []);

  // Local-only Undo: reverts to baseline when editor opened, zero API calls
  const undoChanges = useCallback(() => {
    if (!hasChanges || saving || resetting) return;
    setState(cloneFormSnapshot(baseline));
    setFileResetKey((n) => n + 1);
    setError("");
    setNotice("Discarded unsaved edits and restored form values.");
  }, [baseline, hasChanges, resetting, saving]);

  // Confirmed Reset: restores last saved server version without deleting the record
  const confirmResetToSaved = useCallback(
    ({ noun = "item", onAfterReload } = {}) => {
      if (saving || resetting) return;
      requestConfirm({
        title: `Reset ${noun} to saved version?`,
        message:
          "This will discard all unsaved text, list, and media changes in this form and restore the last saved version from the server. Your saved record and published website will not be deleted.",
        confirmLabel: "Reset to saved version",
        cancelLabel: "Keep editing",
        tone: "warning",
        onConfirm: async () => {
          setResetting(true);
          setError("");
          try {
            const freshRecord = onReloadSaved ? await onReloadSaved() : null;
            const rebuilt = cloneFormSnapshot(
              onAfterReload ? onAfterReload(freshRecord) : buildSnapshot(freshRecord)
            );
            setBaseline(rebuilt);
            setState(cloneFormSnapshot(rebuilt));
            setFileResetKey((n) => n + 1);
            setNotice("Restored the last saved version.");
          } catch (err) {
            setError(
              err?.message || "Could not reload the saved version from server."
            );
          } finally {
            setResetting(false);
          }
        },
      });
    },
    [buildSnapshot, onReloadSaved, requestConfirm, resetting, saving]
  );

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
    saving,
    setSaving,
    resetting,
    error,
    setError,
    notice,
    setNotice,
    updateValue,
    pickFile,
    changeUrl,
    clearMedia,
    undoChanges,
    confirmResetToSaved,
    guardClose,
    markSaved: (savedSnapshot) => {
      const next = cloneFormSnapshot(savedSnapshot || state);
      setBaseline(next);
      setState(cloneFormSnapshot(next));
      setFileResetKey((n) => n + 1);
    },
  };
}
