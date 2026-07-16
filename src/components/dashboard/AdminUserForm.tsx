"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Database, Link2, LoaderCircle, Save, Trash2, UserCog } from "lucide-react";
import { PasswordForm } from "./PasswordForm";

type UserData = { id?: string; name: string; email: string; phone: string; role: string; status?: string; driverProfile?: string };
type DriverOption = { id: string; employeeId: string; name: string; email: string; phone: string; available: boolean; linkedUserId?: string };

export function AdminUserForm({ initial, canCreate = false, canDelete = false, drivers = [] }: {
  initial?: UserData; canCreate?: boolean; canDelete?: boolean; drivers?: DriverOption[];
}) {
  const router = useRouter();
  const editing = Boolean(initial?.id);
  const [values, setValues] = useState<UserData>(initial || { name: "", email: "", phone: "", role: "agent", status: "active", driverProfile: "" });
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const availableDrivers = drivers.filter((driver) => driver.available);
  const selectedDriver = drivers.find((driver) => driver.id === values.driverProfile);

  function selectDriver(driverId: string) {
    const driver = drivers.find((item) => item.id === driverId);
    setValues((current) => ({
      ...current,
      driverProfile: driverId,
      name: driver?.name || current.name,
      email: editing ? current.email : driver?.email || "",
      phone: driver?.phone || current.phone,
    }));
    setError("");
  }

  function changeRole(role: string) {
    setValues((current) => ({ ...current, role, driverProfile: role === "driver" ? current.driverProfile || "" : "" }));
    setError("");
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (values.role === "driver" && !values.driverProfile) {
      setError("Select an available driver record before creating a driver login."); return;
    }
    setSaving(true); setError("");
    const payload = editing
      ? { name: values.name, phone: values.phone, role: values.role, status: values.status, driverProfile: values.role === "driver" ? values.driverProfile : null }
      : { ...values, password, driverProfile: values.role === "driver" ? values.driverProfile : undefined };
    const response = await fetch(editing ? `/api/users/${initial!.id}` : "/api/users", {
      method: editing ? "PATCH" : "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload),
    });
    const data = await response.json();
    if (!response.ok) { setError(data.error || "Unable to save account"); setSaving(false); return; }
    router.push("/users"); router.refresh();
  }

  async function remove() {
    if (!initial?.id || !confirm(`Permanently delete ${values.name}'s account?`)) return;
    const response = await fetch(`/api/users/${initial.id}`, { method: "DELETE" });
    const data = await response.json();
    if (!response.ok) { setError(data.error); return; }
    router.push("/users"); router.refresh();
  }

  if (!editing && !canCreate) return <div className="dash-card permission-panel"><AlertTriangle/><h2>Super administrator permission required</h2><p>Only a super administrator can issue staff credentials and assign platform roles.</p></div>;

  return <div className="user-form-layout">
    <form className="dash-card entity-form system-user-form" onSubmit={submit}>
      <header><div><span>{editing ? "ACCOUNT CONTROL" : "SECURE ACCOUNT ISSUANCE"}</span><h2>{editing ? "User identity and access" : "Create staff account"}</h2><p>{editing ? "Link the correct database profile, then manage access." : "Driver accounts are created from verified driver records in MongoDB."}</p></div><UserCog/></header>
      <div className="entity-fields">
        <label><span>Access role</span><select value={values.role} onChange={(event) => changeRole(event.target.value)}>{["passenger","agent","driver","manager","admin","super_admin"].map((role) => <option key={role} value={role}>{role.replace("_", " ")}</option>)}</select></label>

        {values.role === "driver" && <label className="entity-wide driver-profile-select"><span><Database/> Available driver record</span><select value={values.driverProfile || ""} onChange={(event) => selectDriver(event.target.value)} required><option value="">Select an active, unlinked driver</option>{availableDrivers.map((driver) => <option value={driver.id} key={driver.id}>{driver.employeeId} · {driver.name} · {driver.phone}</option>)}</select><small>{availableDrivers.length ? `${availableDrivers.length} driver record${availableDrivers.length === 1 ? "" : "s"} available from MongoDB` : "No unlinked active drivers are available."}</small></label>}

        {selectedDriver && values.role === "driver" && <div className="entity-wide selected-driver-profile"><i><Link2/></i><span><small>DATABASE PROFILE LINK</small><b>{selectedDriver.name} · {selectedDriver.employeeId}</b><em>{selectedDriver.email || "Add an email to this driver record"} · {selectedDriver.phone}</em></span></div>}

        {values.role === "driver" && !availableDrivers.length && !selectedDriver && <div className="entity-wide no-driver-profiles"><AlertTriangle/><span><b>No available driver records</b><small>Add a driver first, or edit an existing driver user to repair its link.</small></span><Link href="/drivers/new">Add driver</Link></div>}

        <label><span>Full name</span><input value={values.name} readOnly={values.role === "driver" && Boolean(selectedDriver)} onChange={(event) => setValues((current) => ({ ...current, name: event.target.value }))} required/></label>
        <label><span>Login email</span><input type="email" value={values.email} disabled={editing} readOnly={!editing && values.role === "driver" && Boolean(selectedDriver)} onChange={(event) => setValues((current) => ({ ...current, email: event.target.value }))} required/></label>
        <label><span>Phone</span><input value={values.phone} readOnly={values.role === "driver" && Boolean(selectedDriver)} onChange={(event) => setValues((current) => ({ ...current, phone: event.target.value }))} placeholder="+256772123456" required/></label>
        {!editing && <label><span>Temporary password</span><input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Upper/lowercase and number" minLength={8} required/></label>}
        {editing && <label><span>Account status</span><select value={values.status} onChange={(event) => setValues((current) => ({ ...current, status: event.target.value }))}><option value="active">Active</option><option value="suspended">Suspended</option><option value="disabled">Disabled</option></select></label>}
      </div>
      {error && <p className="entity-error">{error}</p>}
      <footer>{editing && canDelete && <button type="button" className="button delete-button" onClick={remove}><Trash2/> Delete account</button>}<button className="button primary" disabled={saving || (values.role === "driver" && !values.driverProfile)}>{saving ? <LoaderCircle className="spin"/> : <Save/>}{editing ? "Save account" : "Create account"}</button></footer>
    </form>
    {editing && initial?.id && <PasswordForm userId={initial.id} adminReset/>}
  </div>;
}
