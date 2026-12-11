import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import SNAPSHOT from "../data/cmsSnapshot.json";
import { normalizeWhatsAppNumber } from "./api";
import { SITE } from "../data/siteData";
import { isHiddenIn } from "./visibility";
import {
  DEFAULT_LISTS,
  SLOT_MANIFEST,
  TEXT_MANIFEST,
} from "./cmsManifest";
import {
  clearAllMediaBlobs,
  dataUrlToBlob,
  deleteMediaBlob,
  exportAllMediaAsDataUrls,
  loadAllMediaUrls,
  saveMediaBlob,
} from "./mediaStore";

const STATE_KEY = "zeakus_cms_state_v1";
const ADMIN_ACCOUNT_KEY = "zeakus_cms_admin_v1";
const SESSION_KEY = "zeakus_cms_session_v1";
const ACCESS_TOKEN_KEY = "zeakus_access_token";
const REFRESH_TOKEN_KEY = "zeakus_refresh_token";
const SYNC_EVENT = "zeakus_cms_updated";

const API_BASE = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

const EMPTY_STATE = {
  texts: {},
  slots: {},
  lists: {},
};

const TEXT_DEFAULTS_MAP = TEXT_MANIFEST.reduce((acc, entry) => {
  acc[entry.key] = entry.text;
  return acc;
}, {});

const SLOT_DEFAULTS_MAP = SLOT_MANIFEST.reduce((acc, entry) => {
  acc[entry.key] = entry;
  return acc;
}, {});

export function hasBackendApi() {
  return Boolean(API_BASE);
}

function readJsonStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJsonStorage(key, value) {
  window.localStorage.setItem(key, JSON.stringify(value));
}

function getAccessToken() {
  try {
    return window.localStorage.getItem(ACCESS_TOKEN_KEY) || "";
  } catch {
    return "";
  }
}

function getRefreshToken() {
  try {
    return window.localStorage.getItem(REFRESH_TOKEN_KEY) || "";
  } catch {
    return "";
  }
}

let authEpoch = 0;

function setAuthTokens({ access, refresh }) {
  authEpoch += 1;
  try {
    if (access) window.localStorage.setItem(ACCESS_TOKEN_KEY, access);
    if (refresh) window.localStorage.setItem(REFRESH_TOKEN_KEY, refresh);
    window.sessionStorage.setItem(SESSION_KEY, "1");
  } catch {
    // ignore storage quota errors
  }
}

function clearAuthTokens() {
  authEpoch += 1;
  refreshPromise = null;
  try {
    window.localStorage.removeItem(ACCESS_TOKEN_KEY);
    window.localStorage.removeItem(REFRESH_TOKEN_KEY);
    window.sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore
  }
}

function loadLocalCmsState() {
  const parsed = readJsonStorage(STATE_KEY, null);
  if (!parsed || typeof parsed !== "object") {
    return { texts: {}, slots: {}, lists: {} };
  }
  return {
    texts: parsed.texts && typeof parsed.texts === "object" ? parsed.texts : {},
    slots: parsed.slots && typeof parsed.slots === "object" ? parsed.slots : {},
    lists: parsed.lists && typeof parsed.lists === "object" ? parsed.lists : {},
  };
}

function saveLocalCmsState(nextState) {
  writeJsonStorage(STATE_KEY, nextState);
  window.dispatchEvent(new CustomEvent(SYNC_EVENT));
}

async function sha256Hex(value) {
  if (typeof window !== "undefined" && window.crypto?.subtle) {
    const buf = new TextEncoder().encode(value);
    const hash = await window.crypto.subtle.digest("SHA-256", buf);
    return Array.from(new Uint8Array(hash))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  let h = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `fallback-${(h >>> 0).toString(16)}`;
}

/* ----------------------------- Auth helpers ----------------------------- */

export function hasLocalAdminAccount() {
  if (hasBackendApi()) return true;
  const account = readJsonStorage(ADMIN_ACCOUNT_KEY, null);
  return Boolean(account?.username && account?.passwordHash);
}

export function isAdminAuthenticated() {
  if (hasBackendApi()) {
    return Boolean(getAccessToken() || getRefreshToken());
  }
  try {
    return window.sessionStorage.getItem(SESSION_KEY) === "1" && hasLocalAdminAccount();
  } catch {
    return false;
  }
}

function normalizeCredentials(usernameOrObj, passwordArg) {
  if (usernameOrObj && typeof usernameOrObj === "object") {
    return {
      username: usernameOrObj.username,
      password: usernameOrObj.password,
    };
  }
  return { username: usernameOrObj, password: passwordArg };
}

export async function createLocalAdminAccount(usernameOrObj, passwordArg) {
  const { username, password } = normalizeCredentials(usernameOrObj, passwordArg);
  const cleanUser = String(username || "").trim();
  if (cleanUser.length < 3) {
    throw new Error("Username must be at least 3 characters.");
  }
  if (!password || String(password).length < 6) {
    throw new Error("Password must be at least 6 characters.");
  }
  const salt = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  const passwordHash = await sha256Hex(`${salt}:${password}`);
  writeJsonStorage(ADMIN_ACCOUNT_KEY, {
    username: cleanUser,
    salt,
    passwordHash,
    updatedAt: new Date().toISOString(),
  });
  window.sessionStorage.setItem(SESSION_KEY, "1");
  return { username: cleanUser, mode: "local" };
}

async function extractErrorMessage(response) {
  try {
    const data = await response.json();
    if (typeof data?.detail === "string") return data.detail;
    if (typeof data?.error === "string") return data.error;
    if (typeof data === "object" && data !== null) {
      const firstVal = Object.values(data).find(Boolean);
      if (Array.isArray(firstVal) && firstVal[0]) return String(firstVal[0]);
      if (typeof firstVal === "string") return firstVal;
    }
  } catch {
    // ignore non-json error response
  }
  return `Request failed (${response.status})`;
}

let refreshPromise = null;

async function refreshAccessToken() {
  const refresh = getRefreshToken();
  if (!refresh || !API_BASE) return { ok: false, expired: true };

  if (!refreshPromise) {
    const startEpoch = authEpoch;
    refreshPromise = (async () => {
      try {
        const res = await fetch(`${API_BASE}/api/auth/token/refresh/`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refresh }),
        });
        if (authEpoch !== startEpoch) {
          return { ok: false, expired: false };
        }
        if (res.status === 400 || res.status === 401) {
          return { ok: false, expired: true };
        }
        if (!res.ok) {
          return { ok: false, expired: false };
        }
        const data = await res.json();
        if (authEpoch !== startEpoch) {
          return { ok: false, expired: false };
        }
        if (!data?.access) {
          return { ok: false, expired: true };
        }
        setAuthTokens({ access: data.access, refresh: data.refresh || refresh });
        return { ok: true, expired: false };
      } catch {
        return { ok: false, expired: false };
      } finally {
        refreshPromise = null;
      }
    })();
  }
  return refreshPromise;
}

export async function adminApiRequest(path, options = {}) {
  if (!API_BASE) {
    throw new Error("Backend API is not configured (VITE_API_URL is unset).");
  }
  const clean = String(path || "").replace(/^\/+|\/+$/g, "");
  const query = options.query || "";
  const url = `${API_BASE}/api/${clean}/${query}`;

  const doFetch = async (token) => {
    const headers = new Headers(options.headers || {});
    if (token) headers.set("Authorization", `Bearer ${token}`);
    if (!(options.body instanceof FormData) && options.body !== undefined && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }
    return fetch(url, {
      method: options.method || "GET",
      headers,
      body: options.body,
    });
  };

  let res = await doFetch(getAccessToken());
  if (res.status === 401) {
    const refreshed = await refreshAccessToken();
    if (refreshed.ok) {
      res = await doFetch(getAccessToken());
    } else if (!refreshed.expired) {
      throw new Error("Server is waking up or temporarily unreachable. Please try saving again in a moment.");
    }
  }
  if (res.status === 401) {
    clearAuthTokens();
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("zeakus_auth_expired"));
    }
    throw new Error("Session expired. Please sign in again.");
  }
  if (!res.ok) {
    throw new Error(await extractErrorMessage(res));
  }
  if (res.status === 204) return {};
  const text = await res.text();
  return text ? JSON.parse(text) : {};
}

export async function loginAdmin(usernameOrObj, passwordArg) {
  const { username, password } = normalizeCredentials(usernameOrObj, passwordArg);
  const cleanUser = String(username || "").trim();
  if (!cleanUser || !password) {
    throw new Error("Enter both username and password.");
  }

  if (hasBackendApi()) {
    const res = await fetch(`${API_BASE}/api/auth/token/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: cleanUser, password }),
    });
    if (!res.ok) {
      throw new Error(await extractErrorMessage(res));
    }
    const tokens = await res.json();
    setAuthTokens(tokens);

    try {
      const me = await adminApiRequest("auth/me");
      if (!me?.is_staff) {
        clearAuthTokens();
        throw new Error("This user does not have staff CMS permissions.");
      }
      return { username: me.username || cleanUser, mode: "remote" };
    } catch (err) {
      clearAuthTokens();
      throw err;
    }
  }

  const account = readJsonStorage(ADMIN_ACCOUNT_KEY, null);
  if (!account) {
    throw new Error("No local admin account exists yet.");
  }
  const candidate = await sha256Hex(`${account.salt}:${password}`);
  if (cleanUser !== account.username || candidate !== account.passwordHash) {
    throw new Error("Invalid username or password.");
  }
  window.sessionStorage.setItem(SESSION_KEY, "1");
  return { username: account.username, mode: "local" };
}

export function logoutAdmin() {
  clearAuthTokens();
}

export async function verifyAdminSession() {
  if (!hasBackendApi() || !isAdminAuthenticated()) return true;
  try {
    const me = await adminApiRequest("auth/me");
    if (!me?.is_staff) {
      clearAuthTokens();
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("zeakus_auth_expired"));
      }
      return false;
    }
    return true;
  } catch {
    // Transient wakeup/network errors keep tokens intact; 401 already dispatches zeakus_auth_expired
    return isAdminAuthenticated();
  }
}

/* ----------------------------- Context / State ----------------------------- */

const CmsContext = createContext(null);

const MEDIA_FIELDS = ["img", "image", "cardImage", "homeImg", "thumb", "videoSrc", "src", "poster", "video"];

function normalizeUrl(raw) {
  if (!raw || typeof raw !== "string") return "";
  if (raw.startsWith("/media/") && API_BASE) {
    return `${API_BASE}${raw}`;
  }
  return raw;
}

const CACHE_KEY = "zeakus_cms_public_cache_v1";

function readCmsCache() {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(CACHE_KEY) || "null");
    if (parsed && parsed.texts && parsed.slots && parsed.lists) return parsed;
  } catch {
    // ignore unreadable cache
  }
  return null;
}

export function CmsProvider({ children }) {
  const [rawState, setRawState] = useState(() =>
    hasBackendApi() ? readCmsCache() || SNAPSHOT : loadLocalCmsState()
  );
  const [mediaUrls, setMediaUrls] = useState({});

  const resolveMedia = useCallback(
    (value, fallback = "") => {
      if (!value) return fallback || "";
      const str = String(value);
      if (str.startsWith("idb:")) {
        return mediaUrls[str.slice(4)] || fallback || "";
      }
      return normalizeUrl(str) || fallback || "";
    },
    [mediaUrls]
  );

  const applyRemoteBundle = useCallback((data) => {
    setRawState({
      texts: data?.texts && typeof data.texts === "object" ? data.texts : {},
      slots: data?.slots && typeof data.slots === "object" ? data.slots : {},
      lists: data?.lists && typeof data.lists === "object" ? data.lists : {},
    });
  }, []);

  const reloadRemoteCms = useCallback(async () => {
    if (!hasBackendApi()) return;
    try {
      // Public CMS fetch must never attach an Authorization header so stale/expired admin JWTs never cause 401s.
      const res = await fetch(`${API_BASE}/api/public/cms/`);
      if (!res.ok) return;
      const data = await res.json();
      applyRemoteBundle(data);
      try {
        window.localStorage.setItem(
          CACHE_KEY,
          JSON.stringify({ texts: data?.texts || {}, slots: data?.slots || {}, lists: data?.lists || {} })
        );
      } catch {
        // storage full or blocked: skip caching
      }
    } catch {
      // Keep default/static fallback content if backend is unreachable
    }
  }, [applyRemoteBundle]);

  const reloadAdminCms = useCallback(async () => {
    if (!hasBackendApi()) return null;
    try {
      const data = await adminApiRequest("public/cms");
      applyRemoteBundle(data);
      return data;
    } catch {
      return null;
    }
  }, [applyRemoteBundle]);

  useEffect(() => {
    if (hasBackendApi()) {
      reloadRemoteCms();
      return undefined;
    }

    let cancelled = false;
    loadAllMediaUrls().then((urls) => {
      if (!cancelled) setMediaUrls(urls);
    });

    const handleSync = () => {
      setRawState(loadLocalCmsState());
      loadAllMediaUrls().then((urls) => {
        if (!cancelled) setMediaUrls(urls);
      });
    };

    window.addEventListener("storage", handleSync);
    window.addEventListener(SYNC_EVENT, handleSync);
    return () => {
      cancelled = true;
      window.removeEventListener("storage", handleSync);
      window.removeEventListener(SYNC_EVENT, handleSync);
    };
  }, [reloadRemoteCms]);

  const getText = useCallback(
    (key, fallback) => {
      const override = rawState.texts?.[key];
      if (override !== undefined && override !== null && override !== "") {
        return String(override);
      }
      if (fallback !== undefined && fallback !== null) {
        return String(fallback);
      }
      return TEXT_DEFAULTS_MAP[key] ?? "";
    },
    [rawState.texts]
  );

  const isSectionHidden = useCallback(
    (page, section) => isHiddenIn(rawState.texts, page, section),
    [rawState.texts]
  );
  const isPageHidden = useCallback(
    (page) => isHiddenIn(rawState.texts, page, "__page"),
    [rawState.texts]
  );

  const getSlot = useCallback(
    (slotKey, fallbackDefault) => {
      const manifest = SLOT_DEFAULTS_MAP[slotKey];
      const defaultImg = fallbackDefault ?? manifest?.defaultImage ?? "";
      const slot = rawState.slots?.[slotKey];
      if (!slot) {
        return {
          key: slotKey,
          src: defaultImg,
          title: "",
          eyebrow: "",
          body: "",
          isCustom: false,
        };
      }
      const rawSrc =
        slot.media || slot.resolved_url || slot.src || slot.media_url || "";
      const src = resolveMedia(rawSrc, defaultImg);
      const hasCustomMedia = Boolean(rawSrc);
      const hasCaption = Boolean(slot.title || slot.eyebrow || slot.body);
      return {
        key: slotKey,
        src,
        title: slot.title || "",
        eyebrow: slot.eyebrow || "",
        body: slot.body || "",
        isCustom: hasCustomMedia || hasCaption,
      };
    },
    [rawState.slots, resolveMedia]
  );

  const getList = useCallback(
    (listKey, includeUnpublished = false) => {
      const source = Array.isArray(rawState.lists?.[listKey])
        ? rawState.lists[listKey]
        : DEFAULT_LISTS[listKey] || [];

      const resolved = source.map((item, idx) => {
        const next = { ...item, order: item.order ?? idx };
        MEDIA_FIELDS.forEach((field) => {
          if (typeof next[field] === "string" && next[field]) {
            next[field] = resolveMedia(next[field], next[field]);
          }
        });
        return next;
      });

      const filtered = includeUnpublished
        ? resolved
        : resolved.filter((item) => item.is_published !== false);

      return filtered.sort((a, b) => Number(a.order ?? 0) - Number(b.order ?? 0));
    },
    [rawState.lists, resolveMedia]
  );

  const siteInfo = useMemo(() => {
    const phone1 = getText("site.contact.phone1", SITE.phone1);
    const phone2 = getText("site.contact.phone2", SITE.phone2);
    const rawWhatsapp = getText("site.contact.whatsapp", SITE.whatsapp);
    const whatsapp = normalizeWhatsAppNumber(
      rawWhatsapp,
      normalizeWhatsAppNumber(phone1, SITE.whatsapp)
    );
    const whatsappAdmissions = normalizeWhatsAppNumber(phone1, whatsapp);
    const email = getText("site.contact.email", SITE.email);
    const address = getText("site.contact.address", SITE.address);
    const instagram = getText("site.contact.instagram", SITE.instagram);
    const brandShort = getText("site.brand.short", SITE.brandShort);
    const brandUpper = getText("site.brand.upper", "ZEAKUS");
    const brandLower = getText("site.brand.lower", "INSTITUTION");
    return {
      ...SITE,
      brandShort,
      brandUpper,
      brandLower,
      phone1,
      phone2,
      whatsapp,
      whatsappAdmissions,
      email,
      address,
      instagram,
    };
  }, [getText]);

  /* -------------------------- Mutations -------------------------- */

  const updateTexts = useCallback(
    async (patch) => {
      if (hasBackendApi()) {
        await adminApiRequest("cms/site-texts/bulk", {
          method: "POST",
          body: JSON.stringify({ values: patch }),
        });
        await reloadAdminCms();
        return;
      }

      const current = loadLocalCmsState();
      const nextTexts = { ...current.texts };
      Object.entries(patch || {}).forEach(([k, val]) => {
        if (val === null || val === undefined || val === TEXT_DEFAULTS_MAP[k]) {
          delete nextTexts[k];
        } else {
          nextTexts[k] = String(val);
        }
      });
      const next = { ...current, texts: nextTexts };
      setRawState(next);
      saveLocalCmsState(next);
    },
    [reloadAdminCms]
  );

  const saveSlot = useCallback(
    async (slotKey, payload = {}) => {
      const { file, clearMedia, mediaUrlInput, title, eyebrow, body } = payload;

      if (hasBackendApi()) {
        const form = new FormData();
        form.append("key", slotKey);
        form.append("title", title ?? "");
        form.append("eyebrow", eyebrow ?? "");
        form.append("body", body ?? "");
        form.append("clear_media", clearMedia ? "1" : "0");
        if (!clearMedia && mediaUrlInput) {
          form.append("media_url", mediaUrlInput);
        }
        if (file) {
          const field = file.type?.startsWith("video/") ? "video" : "image";
          form.append(field, file);
        }
        await adminApiRequest("cms/slots", {
          method: "POST",
          body: form,
        });
        await reloadAdminCms();
        return;
      }

      const current = loadLocalCmsState();
      const prevSlot = current.slots?.[slotKey] || {};
      const nextSlots = { ...current.slots };
      const mediaId = `slot_${slotKey.replace(/[^a-zA-Z0-9_-]/g, "_")}`;

      let nextSrc = prevSlot.src || "";
      if (file) {
        await saveMediaBlob(mediaId, file);
        nextSrc = `idb:${mediaId}`;
      } else if (clearMedia) {
        await deleteMediaBlob(mediaId);
        nextSrc = "";
      } else if (typeof mediaUrlInput === "string") {
        const trimmed = mediaUrlInput.trim();
        if (trimmed && !trimmed.startsWith("idb:")) {
          nextSrc = trimmed;
        } else if (!trimmed && prevSlot.src && !String(prevSlot.src).startsWith("idb:")) {
          nextSrc = "";
        }
      }

      const nextSlot = {
        src: nextSrc,
        title: title ?? prevSlot.title ?? "",
        eyebrow: eyebrow ?? prevSlot.eyebrow ?? "",
        body: body ?? prevSlot.body ?? "",
      };

      if (!nextSlot.src && !nextSlot.title && !nextSlot.eyebrow && !nextSlot.body) {
        delete nextSlots[slotKey];
      } else {
        nextSlots[slotKey] = nextSlot;
      }

      const urls = await loadAllMediaUrls();
      setMediaUrls(urls);
      const next = { ...current, slots: nextSlots };
      setRawState(next);
      saveLocalCmsState(next);
    },
    [reloadAdminCms]
  );

  const resetSlot = useCallback(
    async (slotKey) => {
      if (hasBackendApi()) {
        await adminApiRequest(`cms/slots/${encodeURIComponent(slotKey)}`, {
          method: "DELETE",
        });
        await reloadAdminCms();
        return;
      }

      const current = loadLocalCmsState();
      const nextSlots = { ...current.slots };
      delete nextSlots[slotKey];
      await deleteMediaBlob(`slot_${slotKey.replace(/[^a-zA-Z0-9_-]/g, "_")}`);
      const urls = await loadAllMediaUrls();
      setMediaUrls(urls);
      const next = { ...current, slots: nextSlots };
      setRawState(next);
      saveLocalCmsState(next);
    },
    [reloadAdminCms]
  );

  const ensureRemoteListSynced = useCallback(
    async (listKey) => {
      if (Array.isArray(rawState.lists?.[listKey]) && rawState.lists[listKey].length > 0) {
        return rawState.lists[listKey];
      }
      const seed = DEFAULT_LISTS[listKey] || [];
      const res = await adminApiRequest("cms/items/sync-list", {
        method: "POST",
        body: JSON.stringify({ list_key: listKey, items: seed }),
      });
      await reloadAdminCms();
      return res?.items || [];
    },
    [rawState.lists, reloadAdminCms]
  );

  const saveListItem = useCallback(
    async (listKey, record, mediaUpdates = {}) => {
      if (hasBackendApi()) {
        let syncedItems = Array.isArray(rawState.lists?.[listKey])
          ? rawState.lists[listKey]
          : null;

        if (!syncedItems && (DEFAULT_LISTS[listKey] || []).length > 0) {
          syncedItems = await ensureRemoteListSynced(listKey);
        }

        const itemId =
          record.id ||
          `${listKey}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
        const existing = (syncedItems || []).find((x) => x.id === itemId);
        const dbId = record.db_id || existing?.db_id;

        const cleanPayload = { ...record };
        delete cleanPayload.db_id;
        delete cleanPayload.id;
        delete cleanPayload.order;
        delete cleanPayload.is_published;

        // Avoid sending temporary blob URLs or raw host-prefixed URLs back if unchanged
        MEDIA_FIELDS.forEach((f) => {
          if (typeof cleanPayload[f] === "string" && cleanPayload[f].startsWith("blob:")) {
            delete cleanPayload[f];
          }
        });

        let pickedImageField = existing?.image_field_name || "";
        let pickedImageFile = null;
        let pickedVideoFile = null;
        let clearedImage = false;
        let clearedVideo = false;

        Object.entries(mediaUpdates || {}).forEach(([fieldName, info]) => {
          const isVideoField =
            fieldName === "videoSrc" || fieldName === "video" || fieldName === "src";
          if (info?.cleared) {
            cleanPayload[fieldName] = "";
            if (isVideoField) clearedVideo = true;
            else clearedImage = true;
          } else if (info?.file) {
            if (info.file.type?.startsWith("video/") || isVideoField) {
              pickedVideoFile = info.file;
            } else {
              pickedImageFile = info.file;
              pickedImageField = fieldName;
            }
          }
        });

        const form = new FormData();
        form.append("list_key", listKey);
        form.append("item_id", itemId);
        form.append(
          "image_field_name",
          pickedImageField ||
            (listKey === "courses"
              ? "cardImage"
              : listKey === "alumni" || listKey === "testimonials"
                ? "image"
                : listKey === "videos"
                  ? "thumb"
                  : "img")
        );
        form.append(
          "order",
          String(
            record.order ??
              existing?.order ??
              (syncedItems ? syncedItems.length : 0)
          )
        );
        form.append("is_published", record.is_published === false ? "false" : "true");
        form.append("payload", JSON.stringify(cleanPayload));

        if (pickedImageFile) form.append("image", pickedImageFile);
        if (pickedVideoFile) form.append("video", pickedVideoFile);
        if (clearedImage) form.append("clear_image", "1");
        if (clearedVideo) form.append("clear_video", "1");

        if (dbId) {
          await adminApiRequest(`cms/items/${dbId}`, {
            method: "PATCH",
            body: form,
          });
        } else {
          await adminApiRequest("cms/items", {
            method: "POST",
            body: form,
          });
        }
        await reloadAdminCms();
        return;
      }

      const current = loadLocalCmsState();
      const baseList = Array.isArray(current.lists?.[listKey])
        ? [...current.lists[listKey]]
        : [...(DEFAULT_LISTS[listKey] || [])];

      const itemId =
        record.id ||
        `${listKey}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      const nextRecord = {
        ...record,
        id: itemId,
        is_published: record.is_published !== false,
      };

      for (const [fieldName, info] of Object.entries(mediaUpdates || {})) {
        const mediaId = `item_${listKey}_${itemId}_${fieldName}`.replace(/[^a-zA-Z0-9_-]/g, "_");
        if (info?.file) {
          await saveMediaBlob(mediaId, info.file);
          nextRecord[fieldName] = `idb:${mediaId}`;
        } else if (info?.cleared) {
          await deleteMediaBlob(mediaId);
          nextRecord[fieldName] = "";
        }
      }

      const idx = baseList.findIndex((x) => x.id === itemId);
      if (idx >= 0) {
        baseList[idx] = nextRecord;
      } else {
        nextRecord.order = nextRecord.order ?? baseList.length;
        baseList.push(nextRecord);
      }

      const urls = await loadAllMediaUrls();
      setMediaUrls(urls);
      const next = {
        ...current,
        lists: { ...current.lists, [listKey]: baseList },
      };
      setRawState(next);
      saveLocalCmsState(next);
    },
    [ensureRemoteListSynced, rawState.lists, reloadAdminCms]
  );

  const deleteListItem = useCallback(
    async (listKey, itemId) => {
      if (hasBackendApi()) {
        let syncedItems = Array.isArray(rawState.lists?.[listKey])
          ? rawState.lists[listKey]
          : null;
        if (!syncedItems && (DEFAULT_LISTS[listKey] || []).length > 0) {
          syncedItems = await ensureRemoteListSynced(listKey);
        }
        const target = (syncedItems || []).find((x) => x.id === itemId);
        if (target?.db_id) {
          await adminApiRequest(`cms/items/${target.db_id}`, {
            method: "DELETE",
          });
          await reloadAdminCms();
        }
        return;
      }

      const current = loadLocalCmsState();
      const baseList = Array.isArray(current.lists?.[listKey])
        ? [...current.lists[listKey]]
        : [...(DEFAULT_LISTS[listKey] || [])];
      const nextList = baseList.filter((item) => item.id !== itemId);
      const next = {
        ...current,
        lists: { ...current.lists, [listKey]: nextList },
      };
      setRawState(next);
      saveLocalCmsState(next);
    },
    [ensureRemoteListSynced, rawState.lists, reloadAdminCms]
  );

  const resetList = useCallback(
    async (listKey) => {
      if (hasBackendApi()) {
        await adminApiRequest("cms/items/reset-list", {
          method: "DELETE",
          query: `?list_key=${encodeURIComponent(listKey)}`,
        });
        await reloadAdminCms();
        return;
      }

      const current = loadLocalCmsState();
      const nextLists = { ...current.lists };
      delete nextLists[listKey];
      const next = { ...current, lists: nextLists };
      setRawState(next);
      saveLocalCmsState(next);
    },
    [reloadAdminCms]
  );

  const exportConfig = useCallback(async () => {
    if (hasBackendApi()) {
      return {
        version: 1,
        mode: "remote",
        exportedAt: new Date().toISOString(),
        texts: rawState.texts || {},
        slots: rawState.slots || {},
        lists: rawState.lists || {},
      };
    }

    const current = loadLocalCmsState();
    const media = await exportAllMediaAsDataUrls();
    return {
      version: 1,
      mode: "local",
      exportedAt: new Date().toISOString(),
      texts: current.texts || {},
      slots: current.slots || {},
      lists: current.lists || {},
      media,
    };
  }, [rawState]);

  const importConfig = useCallback(
    async (bundle) => {
      if (!bundle || typeof bundle !== "object") {
        throw new Error("Invalid CMS backup file.");
      }

      if (hasBackendApi()) {
        await adminApiRequest("cms/import", {
          method: "POST",
          body: JSON.stringify({
            texts: bundle.texts || {},
            slots: bundle.slots || {},
            lists: bundle.lists || {},
          }),
        });
        await reloadAdminCms();
        return;
      }

      await clearAllMediaBlobs();
      if (bundle.media && typeof bundle.media === "object") {
        for (const [id, entry] of Object.entries(bundle.media)) {
          if (entry?.dataUrl) {
            const blob = await dataUrlToBlob(entry.dataUrl);
            await saveMediaBlob(
              id,
              new File([blob], entry.name || "asset", {
                type: entry.mime || blob.type || "application/octet-stream",
              })
            );
          }
        }
      }
      const next = {
        texts: bundle.texts && typeof bundle.texts === "object" ? bundle.texts : {},
        slots: bundle.slots && typeof bundle.slots === "object" ? bundle.slots : {},
        lists: bundle.lists && typeof bundle.lists === "object" ? bundle.lists : {},
      };
      const urls = await loadAllMediaUrls();
      setMediaUrls(urls);
      setRawState(next);
      saveLocalCmsState(next);
    },
    [reloadAdminCms]
  );

  const resetAllCms = useCallback(async () => {
    if (hasBackendApi()) {
      await adminApiRequest("cms/reset-all", { method: "POST" });
      await reloadAdminCms();
      return;
    }

    await clearAllMediaBlobs();
    setMediaUrls({});
    window.localStorage.removeItem(STATE_KEY);
    setRawState(EMPTY_STATE);
    window.dispatchEvent(new CustomEvent(SYNC_EVENT));
  }, [reloadAdminCms]);

  const state = useMemo(() => {
    const resolvedLists = {};
    Object.keys(DEFAULT_LISTS).forEach((k) => {
      resolvedLists[k] = getList(k, false);
    });
    return {
      texts: rawState.texts,
      slots: rawState.slots,
      lists: resolvedLists,
    };
  }, [getList, rawState.slots, rawState.texts]);

  const value = useMemo(
    () => ({
      state,
      rawState,
      siteInfo,
      getText,
      isSectionHidden,
      isPageHidden,
      getSlot,
      getList,
      resolveMedia,
      reloadRemoteCms,
      reloadAdminCms,
      updateTexts,
      saveSlot,
      resetSlot,
      saveListItem,
      deleteListItem,
      resetList,
      exportConfig,
      importConfig,
      resetAllCms,
    }),
    [
      state,
      rawState,
      siteInfo,
      getText,
      isSectionHidden,
      isPageHidden,
      getSlot,
      getList,
      resolveMedia,
      reloadRemoteCms,
      reloadAdminCms,
      updateTexts,
      saveSlot,
      resetSlot,
      saveListItem,
      deleteListItem,
      resetList,
      exportConfig,
      importConfig,
      resetAllCms,
    ]
  );

  return <CmsContext.Provider value={value}>{children}</CmsContext.Provider>;
}

export function useCms() {
  const ctx = useContext(CmsContext);
  if (!ctx) {
    throw new Error("useCms must be used inside <CmsProvider>");
  }
  return ctx;
}

export function useSlotImage(slotKey, fallbackDefault) {
  const { getSlot } = useCms();
  return getSlot(slotKey, fallbackDefault).src;
}
