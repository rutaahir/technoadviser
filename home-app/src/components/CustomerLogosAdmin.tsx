import React, { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Lock, LogOut, Plus, Trash2, Upload } from "lucide-react";
import { fetchCustomerLogos } from "../api/homeApi";

interface CustomerLogo {
  name: string;
  logo: string;
}

interface CustomerLogosAdminProps {
  onClose: () => void;
  onUpdated: (items: CustomerLogo[]) => void;
}

const TOKEN_KEYS = ["ta_admin_token", "token", "adminToken", "authToken"];

function readStoredToken(): string {
  for (const k of TOKEN_KEYS) {
    const v = localStorage.getItem(k);
    if (v) return v;
  }
  return "";
}

export const CustomerLogosAdmin: React.FC<CustomerLogosAdminProps> = ({
  onClose,
  onUpdated,
}) => {
  const [token, setToken] = useState<string>(() => readStoredToken());
  const [userEmail, setUserEmail] = useState<string>("");
  const [authChecking, setAuthChecking] = useState(true);

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [items, setItems] = useState<CustomerLogo[]>([]);
  const [name, setName] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const loadLogos = async () => {
    try {
      const data = await fetchCustomerLogos();
      setItems(data.items || []);
      onUpdated(data.items || []);
    } catch {
      // keep existing
    }
  };

  useEffect(() => {
    let active = true;
    const headers: Record<string, string> = {};
    if (token) headers.Authorization = `Bearer ${token}`;
    fetch("/api/auth/me", { headers, credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active) return;
        const user = data?.user || data;
        if (user?.email) {
          setUserEmail(user.email);
        } else {
          setUserEmail("");
        }
      })
      .catch(() => {
        if (active) setUserEmail("");
      })
      .finally(() => {
        if (active) setAuthChecking(false);
      });
    loadLogos();
    return () => {
      active = false;
    };
  }, [token]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setLoggingIn(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email: loginEmail.trim(), password: loginPassword }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.message || "Invalid credentials");
      }
      const nextToken = data?.token || "";
      if (nextToken) {
        localStorage.setItem("ta_admin_token", nextToken);
        setToken(nextToken);
      }
      setUserEmail(data?.user?.email || loginEmail.trim());
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setStatusMsg("Please enter a brand name.");
      return;
    }
    if (!file && !logoUrl.trim()) {
      setStatusMsg("Please upload a logo image or provide an image URL.");
      return;
    }
    setBusy(true);
    setStatusMsg(null);
    try {
      const form = new FormData();
      form.append("name", name.trim());
      if (file) form.append("image", file);
      else form.append("logo", logoUrl.trim());

      const headers: Record<string, string> = {};
      if (token) headers.Authorization = `Bearer ${token}`;
      const res = await fetch("/api/settings/customer-logos", {
        method: "POST",
        headers,
        credentials: "include",
        body: form,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || "Failed to add logo");

      setItems(data.items || []);
      onUpdated(data.items || []);
      setName("");
      setLogoUrl("");
      setFile(null);
      setStatusMsg("Logo added and synced to database.");
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (idx: number) => {
    setBusy(true);
    setStatusMsg(null);
    try {
      const headers: Record<string, string> = {};
      if (token) headers.Authorization = `Bearer ${token}`;
      const res = await fetch(`/api/settings/customer-logos/${idx}`, {
        method: "DELETE",
        headers,
        credentials: "include",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || "Failed to remove logo");
      setItems(data.items || []);
      onUpdated(data.items || []);
      setStatusMsg("Logo removed from database.");
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setBusy(false);
    }
  };

  const handleMove = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    setBusy(true);
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) headers.Authorization = `Bearer ${token}`;
      const res = await fetch("/api/settings/customer-logos", {
        method: "PUT",
        headers,
        credentials: "include",
        body: JSON.stringify({ items: copy }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || "Reorder failed");
      setItems(data.items || copy);
      onUpdated(data.items || copy);
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : "Reorder failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1000,
        background: "rgba(15, 27, 77, 0.58)",
        backdropFilter: "blur(6px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 880,
          maxHeight: "90vh",
          overflowY: "auto",
          background: "#FFFFFF",
          borderRadius: 24,
          padding: 28,
          fontFamily: "var(--font-sans)",
          boxShadow: "0 30px 70px -15px rgba(15, 27, 77, 0.45)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            borderBottom: "1px solid #E2E8F0",
            paddingBottom: 14,
            marginBottom: 20,
          }}
        >
          <div>
            <h3 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: "#0F1B4D" }}>
              Customer Logos Manager (Database Synced)
            </h3>
            <p style={{ margin: "4px 0 0", fontSize: 13, color: "#64748B" }}>
              Add, reorder, or remove client logos displayed on /home.
            </p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {userEmail && (
              <button
                type="button"
                onClick={() => {
                  TOKEN_KEYS.forEach((k) => localStorage.removeItem(k));
                  setToken("");
                  setUserEmail("");
                }}
                style={{
                  border: "1px solid #E2E8F0",
                  background: "#F8FAFC",
                  color: "#475569",
                  borderRadius: 999,
                  padding: "6px 12px",
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <LogOut className="w-3.5 h-3.5" /> Sign Out
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              style={{
                border: "none",
                background: "#0F1B4D",
                color: "#FFFFFF",
                borderRadius: 999,
                padding: "8px 16px",
                fontSize: 13,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Close
            </button>
          </div>
        </div>

        {authChecking ? (
          <div style={{ padding: 30, textAlign: "center", color: "#64748B" }}>
            Verifying Superadmin session...
          </div>
        ) : !userEmail ? (
          <form onSubmit={handleLogin} style={{ maxWidth: 400, margin: "20px auto", display: "grid", gap: 12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#0F1B4D", fontWeight: 700 }}>
              <Lock className="w-4 h-4 text-[#F26A1B]" /> Superadmin Sign In Required
            </div>
            <input
              type="email"
              required
              placeholder="Admin Email"
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              style={{ padding: "10px 14px", borderRadius: 12, border: "1px solid #CBD5E1", fontSize: 14 }}
            />
            <input
              type="password"
              required
              placeholder="Password"
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              style={{ padding: "10px 14px", borderRadius: 12, border: "1px solid #CBD5E1", fontSize: 14 }}
            />
            {authError && <div style={{ color: "#DC2626", fontSize: 13 }}>{authError}</div>}
            <button
              type="submit"
              disabled={loggingIn}
              style={{
                background: "linear-gradient(135deg,#F26A1B,#FF8A3D)",
                color: "#FFF",
                border: "none",
                borderRadius: 999,
                padding: "11px 18px",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              {loggingIn ? "Signing in..." : "Sign In"}
            </button>
          </form>
        ) : (
          <>
            <form
              onSubmit={handleAdd}
              style={{
                display: "grid",
                gridTemplateColumns: "1.2fr 1.2fr 1fr auto",
                gap: 10,
                alignItems: "center",
                background: "#FFF9F4",
                padding: 14,
                borderRadius: 16,
                border: "1px solid rgba(242,106,27,0.2)",
                marginBottom: 18,
              }}
            >
              <input
                type="text"
                placeholder="Client / Brand Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={{ padding: "9px 12px", borderRadius: 10, border: "1px solid #CBD5E1", fontSize: 13 }}
              />
              <input
                type="text"
                placeholder="Or paste Image URL"
                value={logoUrl}
                onChange={(e) => setLogoUrl(e.target.value)}
                disabled={!!file}
                style={{ padding: "9px 12px", borderRadius: 10, border: "1px solid #CBD5E1", fontSize: 13 }}
              />
              <label
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                  padding: "9px 12px",
                  borderRadius: 10,
                  border: "1px dashed #F26A1B",
                  background: "#FFF",
                  color: "#F26A1B",
                  fontSize: 12.5,
                  fontWeight: 700,
                  cursor: "pointer",
                  overflow: "hidden",
                  whiteSpace: "nowrap",
                  textOverflow: "ellipsis",
                }}
              >
                <Upload className="w-3.5 h-3.5" />
                {file ? file.name : "Upload Logo"}
                <input
                  type="file"
                  accept="image/*"
                  style={{ display: "none" }}
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                />
              </label>
              <button
                type="submit"
                disabled={busy}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  background: "linear-gradient(135deg,#F26A1B,#FF8A3D)",
                  color: "#FFF",
                  border: "none",
                  borderRadius: 10,
                  padding: "10px 16px",
                  fontWeight: 700,
                  fontSize: 13,
                  cursor: "pointer",
                }}
              >
                <Plus className="w-4 h-4" /> Add
              </button>
            </form>

            {statusMsg && (
              <div style={{ marginBottom: 14, fontSize: 13, fontWeight: 600, color: "#0F1B4D" }}>
                {statusMsg}
              </div>
            )}

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(165px, 1fr))",
                gap: 12,
              }}
            >
              {items.map((item, idx) => (
                <div
                  key={`${item.name}-${idx}`}
                  style={{
                    border: "1px solid #E2E8F0",
                    borderRadius: 14,
                    padding: 12,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 8,
                    background: "#FFF",
                  }}
                >
                  <div
                    style={{
                      width: "100%",
                      height: 64,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <img
                      src={item.logo}
                      alt={item.name}
                      style={{ maxWidth: "100%", maxHeight: 58, objectFit: "contain" }}
                    />
                  </div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: "#0F1B4D", textAlign: "center" }}>
                    {item.name}
                  </div>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button
                      type="button"
                      disabled={busy || idx === 0}
                      onClick={() => handleMove(idx, -1)}
                      title="Move Left"
                      style={{
                        border: "1px solid #E2E8F0",
                        background: "#F8FAFC",
                        borderRadius: 8,
                        padding: "4px 7px",
                        cursor: "pointer",
                      }}
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={busy || idx === items.length - 1}
                      onClick={() => handleMove(idx, 1)}
                      title="Move Right"
                      style={{
                        border: "1px solid #E2E8F0",
                        background: "#F8FAFC",
                        borderRadius: 8,
                        padding: "4px 7px",
                        cursor: "pointer",
                      }}
                    >
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleDelete(idx)}
                      title="Remove Logo"
                      style={{
                        border: "1px solid #FECACA",
                        background: "#FEF2F2",
                        color: "#DC2626",
                        borderRadius: 8,
                        padding: "4px 7px",
                        cursor: "pointer",
                      }}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
