import CsgtLayout from "./CsgtLayout.vue";
import CsgtMenu from "./CsgtMenu.vue";
import CsgtAccountMenu from "./CsgtAccountMenu.vue";
import SidebarSearch from "./SidebarSearch.vue";
import CsgtAuthCard from "./auth/CsgtAuthCard.vue";
import CsgtAuthField from "./auth/CsgtAuthField.vue";
import CsgtAuthForm from "./auth/CsgtAuthForm.vue";
import CsgtLogin from "./auth/CsgtLogin.vue";
import CsgtRegister from "./auth/CsgtRegister.vue";
import CsgtForgotPassword from "./auth/CsgtForgotPassword.vue";
import CsgtResetPassword from "./auth/CsgtResetPassword.vue";
import CsgtConfirmPassword from "./auth/CsgtConfirmPassword.vue";
import CsgtVerifyEmail from "./auth/CsgtVerifyEmail.vue";
import { install as installI18n, t, setMessages } from "./i18n.js";

export {
    CsgtLayout, CsgtMenu, CsgtAccountMenu, SidebarSearch,
    CsgtAuthCard, CsgtAuthField, CsgtAuthForm,
    t, setMessages,
    CsgtLogin, CsgtRegister, CsgtForgotPassword, CsgtResetPassword, CsgtConfirmPassword, CsgtVerifyEmail,
};

export function install(app, options = {}) {
    installI18n(app, options);
    app.component("csgt-layout", CsgtLayout);
    app.component("csgt-menu", CsgtMenu);
    app.component("csgt-account-menu", CsgtAccountMenu);
    app.component("sidebar-search", SidebarSearch);
    app.component("csgt-auth-card", CsgtAuthCard);
    app.component("csgt-auth-field", CsgtAuthField);
    app.component("csgt-login", CsgtLogin);
    app.component("csgt-register", CsgtRegister);
    app.component("csgt-forgot-password", CsgtForgotPassword);
    app.component("csgt-reset-password", CsgtResetPassword);
    app.component("csgt-confirm-password", CsgtConfirmPassword);
    app.component("csgt-verify-email", CsgtVerifyEmail);
}

export default { install };
