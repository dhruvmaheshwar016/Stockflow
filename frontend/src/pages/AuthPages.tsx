import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { authApi, usersApi } from "../api";
import { useAuth } from "../auth/AuthContext";
import {
  AuthLayout,
  Field,
  InlineNotice,
  PrimaryButton,
} from "../components/AuthLayout";

type FieldErrors = Record<string, string>;

function validateEmail(email: string): string | undefined {
  if (!email.trim()) return "Enter your email address.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return "Enter a valid email address.";
  }
  return undefined;
}

function EmailField({
  email,
  setEmail,
  error,
}: {
  email: string;
  setEmail: (value: string) => void;
  error?: string;
}) {
  return (
    <Field
      id="email"
      label="Work email"
      type="email"
      value={email}
      onChange={setEmail}
      placeholder="you@company.com"
      autoComplete="email"
      error={error}
    />
  );
}

export function LoginPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as { from?: string; notice?: string } | null;
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [error, setError] = useState(state?.notice ?? "");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const validation: FieldErrors = {};
    const emailError = validateEmail(email);
    if (emailError) validation.email = emailError;
    if (!password) validation.password = "Enter your password.";
    setErrors(validation);
    setError("");
    if (Object.keys(validation).length) return;

    setLoading(true);
    try {
      await signIn(email, password);
      const destination = state?.from ?? "/profile";
      navigate(destination, { replace: true });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "We couldn't sign you in. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      eyebrow="WELCOME BACK"
      title="Good to see you."
      description="Sign in to pick up right where your business left off."
    >
      <form className="auth-form" onSubmit={submit} noValidate>
        {error && <InlineNotice>{error}</InlineNotice>}
        <EmailField email={email} setEmail={setEmail} error={errors.email} />
        <Field
          id="password"
          label="Password"
          type="password"
          value={password}
          onChange={setPassword}
          placeholder="Enter your password"
          autoComplete="current-password"
          error={errors.password}
        />
        <div className="form-options">
          <Link to="/forgot-password">Forgot password?</Link>
        </div>
        <PrimaryButton loading={loading}>Sign in</PrimaryButton>
      </form>
      <div className="form-switch">New to StockFlow? <Link to="/signup">Create an account <span aria-hidden="true">→</span></Link></div>
      <div className="security-note"><span aria-hidden="true">✳</span> Your workspace, protected with care.</div>
    </AuthLayout>
  );
}

export function SignupPage() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const validation: FieldErrors = {};
    if (!fullName.trim()) validation.full_name = "Enter your full name.";
    else if (fullName.trim().length > 120) validation.full_name = "Use 120 characters or fewer.";
    const emailError = validateEmail(email);
    if (emailError) validation.email = emailError;
    if (password.length < 8) validation.password = "Use at least 8 characters.";
    setErrors(validation);
    setError("");
    if (Object.keys(validation).length) return;

    setLoading(true);
    try {
      await signUp(fullName, email, password);
      navigate("/profile", { replace: true });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "We couldn't create your account. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      eyebrow="YOUR NEXT CHAPTER"
      title="Start in good flow."
      description="Create your account and bring a little more clarity to your inventory."
    >
      <form className="auth-form" onSubmit={submit} noValidate>
        {error && <InlineNotice>{error}</InlineNotice>}
        <Field
          id="full_name"
          label="Full name"
          value={fullName}
          onChange={setFullName}
          placeholder="Alex Morgan"
          autoComplete="name"
          error={errors.full_name}
        />
        <EmailField email={email} setEmail={setEmail} error={errors.email} />
        <Field
          id="password"
          label="Create a password"
          type="password"
          value={password}
          onChange={setPassword}
          placeholder="At least 8 characters"
          autoComplete="new-password"
          error={errors.password}
        />
        <p className="field-hint">Use 8 or more characters. A mix of words is easier to remember.</p>
        <PrimaryButton loading={loading}>Create account</PrimaryButton>
      </form>
      <div className="form-switch">Already have an account? <Link to="/login">Sign in <span aria-hidden="true">→</span></Link></div>
      <div className="security-note"><span aria-hidden="true">✳</span> No credit card needed to get started.</div>
    </AuthLayout>
  );
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const validation = validateEmail(email);
    setFieldError(validation ?? "");
    setError("");
    if (validation) return;

    setLoading(true);
    try {
      await authApi.forgotPassword(email.trim().toLowerCase());
      setSent(true);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "We couldn't send the email. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      eyebrow="ACCOUNT RECOVERY"
      title={sent ? "Check your inbox." : "Forgot your password?"}
      description={sent
        ? `If an account exists for ${email.trim()}, we'll send a reset link shortly.`
        : "It happens. Share your email and we'll send you a secure link to get back in."}
    >
      {sent ? (
        <div className="success-panel">
          <div className="success-icon">✓</div>
          <h3>You're one step away</h3>
          <p>For your security, the message is only sent when an account matches. Check your spam folder too.</p>
          <Link className="button-primary link-button" to="/login">Back to sign in <span aria-hidden="true">↗</span></Link>
        </div>
      ) : (
        <form className="auth-form" onSubmit={submit} noValidate>
          {error && <InlineNotice>{error}</InlineNotice>}
          <EmailField email={email} setEmail={setEmail} error={fieldError} />
          <PrimaryButton loading={loading}>Send reset link</PrimaryButton>
          <Link className="back-link" to="/login"><span aria-hidden="true">←</span> Back to sign in</Link>
        </form>
      )}
    </AuthLayout>
  );
}

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const validation: FieldErrors = {};
    if (!token) validation.token = "This reset link is missing its token. Request a new link.";
    if (password.length < 8) validation.password = "Use at least 8 characters.";
    if (password !== confirmation) validation.confirmation = "Your passwords don't match.";
    setErrors(validation);
    setError("");
    if (Object.keys(validation).length) return;

    setLoading(true);
    try {
      await authApi.resetPassword({ token, new_password: password });
      setDone(true);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "This link may have expired. Request a new one.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      eyebrow="A FRESH START"
      title={done ? "Password updated." : "Choose a new password."}
      description={done
        ? "Your new password is ready. Sign in to get back to your workspace."
        : "Make it strong and memorable. You'll use it the next time you sign in."}
    >
      {done ? (
        <div className="success-panel">
          <div className="success-icon">✓</div>
          <h3>All set</h3>
          <p>Your password has been changed successfully.</p>
          <button className="button-primary" type="button" onClick={() => navigate("/login", { replace: true })}>Go to sign in <span aria-hidden="true">↗</span></button>
        </div>
      ) : (
        <form className="auth-form" onSubmit={submit} noValidate>
          {error && <InlineNotice>{error}</InlineNotice>}
          {errors.token && <InlineNotice>{errors.token}</InlineNotice>}
          <Field
            id="password"
            label="New password"
            type="password"
            value={password}
            onChange={setPassword}
            placeholder="At least 8 characters"
            autoComplete="new-password"
            error={errors.password}
          />
          <Field
            id="confirmation"
            label="Confirm new password"
            type="password"
            value={confirmation}
            onChange={setConfirmation}
            placeholder="Enter it one more time"
            autoComplete="new-password"
            error={errors.confirmation}
          />
          <PrimaryButton loading={loading}>Update password</PrimaryButton>
          <Link className="back-link" to="/forgot-password"><span aria-hidden="true">←</span> Request another link</Link>
        </form>
      )}
    </AuthLayout>
  );
}

export function ProfilePage() {
  const { user, updateUser, signOut } = useAuth();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState(user?.full_name ?? "");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [fieldError, setFieldError] = useState("");

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!fullName.trim()) {
      setFieldError("Your name can't be empty.");
      return;
    }
    if (fullName.trim().length > 120) {
      setFieldError("Use 120 characters or fewer.");
      return;
    }
    setFieldError("");
    setError("");
    setNotice("");
    setLoading(true);
    try {
      const updated = await usersApi.updateMe({ full_name: fullName.trim() });
      updateUser(updated);
      setFullName(updated.full_name);
      setNotice("Your profile has been updated.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "We couldn't save your profile.");
    } finally {
      setLoading(false);
    }
  }

  async function logout() {
    setLoggingOut(true);
    try {
      await signOut();
      navigate("/login", { replace: true });
    } catch {
      navigate("/login", {
        replace: true,
        state: {
          notice:
            "You are signed out on this device, but the server could not confirm the session was revoked.",
        },
      });
    }
  }

  if (!user) return null;
  const initials = user.full_name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase();

  return (
    <main className="profile-page">
      <header className="app-header">
        <div className="app-header-inner">
          <a className="brand brand-dark" href="/profile" aria-label="StockFlow profile">
            <span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none"><path d="M5 10.5 16 4l11 6.5v11L16 28 5 21.5v-11Z" /><path d="m5.5 10.7 10.5 6.1 10.5-6.1M16 17v10.3M10.5 7.3l11 6.4" /></svg></span>
            <span>stockflow</span>
          </a>
          <div className="app-header-actions">
            <span className="workspace-chip"><span className="workspace-dot" /> My workspace</span>
            <button className="avatar-button" type="button" aria-label={`Account for ${user.full_name}`}>{initials}</button>
            <button className="logout-button" type="button" onClick={logout} disabled={loggingOut}>{loggingOut ? "Signing out…" : "Sign out"}</button>
          </div>
        </div>
      </header>
      <div className="profile-content">
        <div className="profile-breadcrumb"><span>WORKSPACE</span><b>/</b><span>MY PROFILE</span></div>
        <div className="profile-title-row">
          <div><span className="eyebrow">ACCOUNT SETTINGS</span><h1>Your profile</h1><p>Manage your personal details and account preferences.</p></div>
          <div className="profile-status"><span className="status-dot" /> Account active</div>
        </div>
        <div className="profile-grid">
          <section className="profile-card identity-card">
            <div className="card-heading"><div><h2>Personal information</h2><p>Details associated with your StockFlow identity.</p></div><span className="card-number">01</span></div>
            <div className="identity-summary">
              <div className="profile-avatar">{initials}</div>
              <div><strong>{user.full_name}</strong><span>{user.email}</span></div>
            </div>
            <form className="profile-form" onSubmit={save} noValidate>
              {error && <InlineNotice>{error}</InlineNotice>}
              {notice && <InlineNotice kind="success">{notice}</InlineNotice>}
              <Field id="profile-name" label="Full name" value={fullName} onChange={setFullName} autoComplete="name" error={fieldError} />
              <Field id="profile-email" label="Email address" type="email" value={user.email} onChange={() => undefined} autoComplete="email" disabled suffix={<span className="verified-label">{user.email_verified_at ? "VERIFIED" : "ON FILE"}</span>} />
              <div className="profile-form-footer"><span>Only your name can be changed here.</span><button className="button-primary save-button" type="submit" disabled={loading}>{loading ? <><span className="spinner" /> Saving…</> : <>Save changes <span aria-hidden="true">↗</span></>}</button></div>
            </form>
          </section>
          <aside className="profile-side">
            <section className="profile-card account-card">
              <div className="card-heading"><div><h2>Account</h2><p>Your account at a glance.</p></div><span className="card-number">02</span></div>
              <div className="account-row"><span>Account status</span><strong><i className="status-dot" /> Active</strong></div>
              <div className="account-row"><span>Email verification</span><strong>{user.email_verified_at ? "Verified" : "Pending"}</strong></div>
              <div className="account-row"><span>Member since</span><strong>{new Date(user.created_at).toLocaleDateString(undefined, { month: "short", year: "numeric" })}</strong></div>
            </section>
            <section className="help-card">
              <span className="help-icon">✳</span><h3>Need a hand?</h3><p>We're here to help you get the most out of StockFlow.</p><a href="mailto:support@stockflow.example">Talk to our team <span aria-hidden="true">↗</span></a>
            </section>
          </aside>
        </div>
        <footer className="profile-footer"><span>© 2025 StockFlow</span><span>Made for businesses in motion <i>✳</i></span></footer>
      </div>
    </main>
  );
}

export function LoadingPage() {
  return <main className="loading-page"><span className="brand-mark"><svg viewBox="0 0 32 32" fill="none"><path d="M5 10.5 16 4l11 6.5v11L16 28 5 21.5v-11Z" /><path d="m5.5 10.7 10.5 6.1 10.5-6.1M16 17v10.3M10.5 7.3l11 6.4" /></svg></span><span>Getting things ready…</span></main>;
}
