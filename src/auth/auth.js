import { t } from "../i18n.js";

// Shared props, labels and helpers for the auth screens.
export const authProps = {
    action: { type: String, required: true },
    csrf: { type: String, default: "" },
    errors: { type: Object, default: () => ({}) },
    old: { type: Object, default: () => ({}) },
    status: { type: String, default: "" },
    labels: { type: Object, default: () => ({}) },
    appName: { type: String, default: "" },
    logo: { type: String, default: "" },
    tagline: { type: String, default: "" },
};

// Laravel-style translation keys (English source strings, translated in `lang/<locale>.json`).
const labelKeys = {
    email: "Email Address",
    usernameOrEmail: "Username or Email Address",
    password: "Password",
    passwordConfirmation: "Confirm Password",
    name: "Name",
    show: "Show",
    hide: "Hide",
    login: "Login",
    loginSubtitle: "Enter your credentials to continue.",
    or: "Or",
    remember: "Remember Me",
    forgotPassword: "Forgot Your Password?",
    noAccount: "Don't have an account?",
    register: "Register",
    registerSubtitle: "Create your account.",
    haveAccount: "Already have an account?",
    resetPassword: "Reset Password",
    resetSubtitle: "Enter your email and we will send you a link to reset your password.",
    sendLink: "Send Password Reset Link",
    backToLogin: "Back to login",
    confirmPassword: "Confirm Password",
    confirmText: "Please confirm your password before continuing.",
    verifyTitle: "Verify Your Email Address",
    verifyText: "Before proceeding, please check your email for a verification link.",
    resend: "Resend verification email",
};

// Each text comes from the `labels` prop when given, otherwise from the app's translations (`t()`).
export function mergeLabels(labels) {
    const merged = {};
    Object.keys(labelKeys).forEach((name) => {
        merged[name] = labels && labels[name] != null ? labels[name] : t(labelKeys[name]);
    });
    return merged;
}

export function firstError(errors, key) {
    const error = errors ? errors[key] : "";
    return Array.isArray(error) ? error[0] || "" : error || "";
}
