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

// Spanish defaults. Apps translate by passing `labels` (the csgt/ui stub builds it with __()).
export const defaultLabels = {
    email: "Correo electrónico",
    password: "Contraseña",
    passwordConfirmation: "Confirmar contraseña",
    name: "Nombre",
    show: "Mostrar",
    hide: "Ocultar",
    login: "Iniciar sesión",
    loginSubtitle: "Ingresa tus credenciales para continuar.",
    remember: "Recuérdame",
    forgotPassword: "¿Olvidaste tu contraseña?",
    noAccount: "¿No tienes una cuenta?",
    register: "Registro",
    registerSubtitle: "Crea tu cuenta.",
    haveAccount: "¿Ya tienes una cuenta?",
    resetPassword: "Reiniciar contraseña",
    resetSubtitle: "Ingresa tu correo y te enviaremos un enlace para reiniciar tu contraseña.",
    sendLink: "Enviar enlace de reinicio",
    backToLogin: "Volver a iniciar sesión",
    confirmPassword: "Confirmar contraseña",
    confirmText: "Por favor confirma tu contraseña antes de continuar.",
    verifyTitle: "Verifica tu correo electrónico",
    verifyText: "Antes de continuar, revisa tu correo para encontrar el enlace de verificación.",
    resend: "Reenviar correo de verificación",
};

export function mergeLabels(labels) {
    return { ...defaultLabels, ...labels };
}

export function firstError(errors, key) {
    const error = errors ? errors[key] : "";
    return Array.isArray(error) ? error[0] || "" : error || "";
}
