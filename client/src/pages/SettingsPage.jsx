import { useEffect, useState } from "react";
import { LogOut, Moon, ShieldCheck, UserRound } from "lucide-react";
import { Button } from "../components/ui/button.jsx";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../components/ui/card.jsx";
import PageIntro from "../components/common/PageIntro.jsx";

export default function SettingsPage({
  darkMode,
  setDarkMode,
  user,
  onSaveProfile,
  onLogout,
  onDeleteAccount,
}) {
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [showDeleteForm, setShowDeleteForm] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteConfirmation, setDeleteConfirmation] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setName(user.name);
    setEmail(user.email);
  }, [user.name, user.email]);

  async function submitProfile(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await onSaveProfile({ name, email, currentPassword, newPassword });
      setCurrentPassword("");
      setNewPassword("");
      setNotice("Your profile has been updated.");
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  }

  async function signOut() {
    setError("");
    try {
      await onLogout();
    } catch (logoutError) {
      setError(logoutError.message);
    }
  }

  async function deleteAccount(event) {
    event.preventDefault();
    setDeleteError("");
    setDeleting(true);
    try {
      await onDeleteAccount({ password: deletePassword, confirmation: deleteConfirmation });
    } catch (deleteRequestError) {
      setDeleteError(deleteRequestError.message);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <PageIntro
        eyebrow="YOUR ACCOUNT"
        title="Profile & settings"
        description="Manage your account details and appearance."
      />
      <div className="settings-layout">
        <Card className="settings-card">
          <CardHeader>
            <div>
              <CardTitle>Account details</CardTitle>
              <CardDescription>Update your profile and sign-in information.</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <form className="profile-form" onSubmit={submitProfile}>
              <label className="auth-field">
                <span>Name</span>
                <input
                  required
                  maxLength="60"
                  autoComplete="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                />
              </label>
              <label className="auth-field">
                <span>Email address</span>
                <input
                  required
                  type="email"
                  maxLength="254"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
              </label>
              <div className="profile-password-heading">
                <ShieldCheck size={16} />
                <span>
                  Change password{" "}
                  <small>Leave both fields empty to keep your current password.</small>
                </span>
              </div>
              <label className="auth-field">
                <span>Current password</span>
                <input
                  type="password"
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(event) => setCurrentPassword(event.target.value)}
                />
              </label>
              <label className="auth-field">
                <span>New password</span>
                <input
                  type="password"
                  autoComplete="new-password"
                  minLength="8"
                  maxLength="72"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                />
              </label>
              {error && (
                <div className="alert alert-error" role="alert">
                  {error}
                </div>
              )}
              {notice && (
                <div className="profile-success" role="status">
                  {notice}
                </div>
              )}
              <div className="profile-actions">
                <Button type="submit" disabled={saving}>
                  {saving ? "Saving…" : "Save changes"}
                </Button>
                <Button type="button" variant="outline" onClick={signOut}>
                  <LogOut size={15} /> Sign out
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
        <Card className="settings-card">
          <CardHeader>
            <div>
              <CardTitle>Appearance</CardTitle>
              <CardDescription>Choose how Pennywise looks on this device.</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <div className="settings-row">
              <span className="settings-icon">
                <Moon size={17} />
              </span>
              <span>
                <strong>Dark mode</strong>
                <small>Use a darker palette in low-light spaces.</small>
              </span>
              <button
                className={darkMode ? "toggle-switch on" : "toggle-switch"}
                role="switch"
                aria-checked={darkMode}
                aria-label="Toggle dark mode"
                onClick={() => setDarkMode(!darkMode)}
              >
                <span />
              </button>
            </div>
          </CardContent>
        </Card>
        <Card className="settings-card account-summary">
          <CardContent>
            <div className="settings-row">
              <span className="settings-icon">
                <UserRound size={17} />
              </span>
              <span>
                <strong>{user.name}</strong>
                <small>{user.email}</small>
              </span>
              <span className="private-account-badge">Private account</span>
            </div>
          </CardContent>
        </Card>
        <Card className="settings-card danger-zone-card">
          <CardHeader>
            <div>
              <CardTitle>Delete account</CardTitle>
              <CardDescription>
                This permanently removes your account and its expense data.
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            {!showDeleteForm ? (
              <div className="danger-zone">
                <p>
                  Your groups, members, expenses, and settlements will be deleted. This cannot be
                  undone.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  className="danger-action"
                  onClick={() => setShowDeleteForm(true)}
                >
                  Delete account
                </Button>
              </div>
            ) : (
              <form className="delete-account-form" onSubmit={deleteAccount}>
                <p>
                  To continue, enter your password and type <strong>DELETE</strong>.
                </p>
                <label className="auth-field">
                  <span>Password</span>
                  <input
                    required
                    type="password"
                    autoComplete="current-password"
                    value={deletePassword}
                    onChange={(event) => setDeletePassword(event.target.value)}
                  />
                </label>
                <label className="auth-field">
                  <span>Confirmation</span>
                  <input
                    required
                    maxLength="6"
                    value={deleteConfirmation}
                    onChange={(event) => setDeleteConfirmation(event.target.value)}
                    placeholder="DELETE"
                  />
                </label>
                {deleteError && (
                  <div className="alert alert-error" role="alert">
                    {deleteError}
                  </div>
                )}
                <div className="profile-actions">
                  <Button
                    type="submit"
                    className="danger-submit"
                    disabled={deleting || deleteConfirmation !== "DELETE"}
                  >
                    {deleting ? "Deleting…" : "Permanently delete account"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={deleting}
                    onClick={() => {
                      setShowDeleteForm(false);
                      setDeletePassword("");
                      setDeleteConfirmation("");
                      setDeleteError("");
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
