<template>
    <CsgtAuthCard :title="t.resetPassword" :status="status" :app-name="appName" :logo="logo" :tagline="tagline">
        <template v-if="$slots.aside" #aside><slot name="aside"></slot></template>
        <CsgtAuthForm :action="action" :csrf="csrf" :submit-label="t.resetPassword">
            <input type="hidden" name="token" :value="token">
            <CsgtAuthField v-model="emailValue" name="email" type="email" :label="t.email" :error="error('email')" autocomplete="email" autofocus />
            <CsgtAuthField v-model="password" name="password" type="password" :label="t.password" :error="error('password')" autocomplete="new-password" :show-label="t.show" :hide-label="t.hide" />
            <CsgtAuthField v-model="confirmation" name="password_confirmation" type="password" :label="t.passwordConfirmation" :error="error('password_confirmation')" autocomplete="new-password" :show-label="t.show" :hide-label="t.hide" />
        </CsgtAuthForm>
    </CsgtAuthCard>
</template>

<script>
import CsgtAuthCard from "./CsgtAuthCard.vue";
import CsgtAuthForm from "./CsgtAuthForm.vue";
import CsgtAuthField from "./CsgtAuthField.vue";
import { authProps, mergeLabels, firstError } from "./auth.js";

export default {
    name: "CsgtResetPassword",
    components: { CsgtAuthCard, CsgtAuthForm, CsgtAuthField },
    props: { ...authProps, token: { type: String, default: "" }, email: { type: String, default: "" } },
    data() {
        return { emailValue: this.old.email || this.email, password: "", confirmation: "" };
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
