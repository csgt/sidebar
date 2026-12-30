<template>
    <CsgtAuthCard :title="t.login" :subtitle="t.loginSubtitle" :status="status" :app-name="appName" :logo="logo" :tagline="tagline">
        <template v-if="$slots.aside" #aside><slot name="aside"></slot></template>
        <template v-if="$slots.error" #error><slot name="error"></slot></template>
        <CsgtAuthForm :action="action" :csrf="csrf" :submit-label="t.login">
            <CsgtAuthField v-model="email" name="email" :type="allowUsername ? 'text' : 'email'" :label="allowUsername ? t.usernameOrEmail : t.email" :error="error('email')" :autocomplete="allowUsername ? 'username' : 'email'" autofocus />
            <CsgtAuthField v-model="password" name="password" type="password" :label="t.password" :error="error('password')" autocomplete="current-password" :show-label="t.show" :hide-label="t.hide" />
            <div class="d-flex justify-content-between align-items-center mb-4">
                <div class="form-check form-switch">
                    <input id="auth-remember" v-model="remember" class="form-check-input" type="checkbox" role="switch" name="remember" value="1">
                    <label class="form-check-label" for="auth-remember">{{ t.remember }}</label>
                </div>
                <a v-if="forgotUrl" :href="forgotUrl" class="small">{{ t.forgotPassword }}</a>
            </div>
        </CsgtAuthForm>
        <template v-if="$slots.providers">
            <div class="d-flex align-items-center text-body small my-4">
                <div class="flex-grow-1 border-top"></div><span class="px-3">{{ t.or }}</span><div class="flex-grow-1 border-top"></div>
            </div>
            <div class="d-grid gap-2"><slot name="providers"></slot></div>
        </template>
        <template v-if="registerUrl" #footer>{{ t.noAccount }} <a :href="registerUrl">{{ t.register }}</a></template>
    </CsgtAuthCard>
</template>

<script>
import CsgtAuthCard from "./CsgtAuthCard.vue";
import CsgtAuthForm from "./CsgtAuthForm.vue";
import CsgtAuthField from "./CsgtAuthField.vue";
import { authProps, mergeLabels, firstError } from "./auth.js";

export default {
    name: "CsgtLogin",
    components: { CsgtAuthCard, CsgtAuthForm, CsgtAuthField },
    props: {
        ...authProps,
        allowUsername: Boolean,
        forgotUrl: { type: String, default: "" },
        registerUrl: { type: String, default: "" },
    },
    data() {
        return { email: this.old.email || "", password: "", remember: this.old.remember === undefined ? true : !!this.old.remember };
    },
    computed: {
        t() {
            return mergeLabels(this.labels);
        },
    },
    methods: {
        error(key) {
            return firstError(this.errors, key);
        },
    },
};
</script>
