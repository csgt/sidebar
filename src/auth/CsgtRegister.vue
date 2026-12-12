<template>
    <CsgtAuthCard :title="t.register" :subtitle="t.registerSubtitle" :status="status" :app-name="appName" :logo="logo" :tagline="tagline">
        <template v-if="$slots.aside" #aside><slot name="aside"></slot></template>
        <CsgtAuthForm :action="action" :csrf="csrf" :submit-label="t.register">
            <CsgtAuthField v-model="name" name="name" :label="t.name" :error="error('name')" autocomplete="name" autofocus />
            <CsgtAuthField v-model="email" name="email" type="email" :label="t.email" :error="error('email')" autocomplete="email" />
            <CsgtAuthField v-model="password" name="password" type="password" :label="t.password" :error="error('password')" autocomplete="new-password" :show-label="t.show" :hide-label="t.hide" />
            <CsgtAuthField v-model="confirmation" name="password_confirmation" type="password" :label="t.passwordConfirmation" :error="error('password_confirmation')" autocomplete="new-password" :show-label="t.show" :hide-label="t.hide" />
        </CsgtAuthForm>
        <template v-if="loginUrl" #footer>{{ t.haveAccount }} <a :href="loginUrl">{{ t.login }}</a></template>
    </CsgtAuthCard>
</template>

<script>
import CsgtAuthCard from "./CsgtAuthCard.vue";
import CsgtAuthForm from "./CsgtAuthForm.vue";
import CsgtAuthField from "./CsgtAuthField.vue";
import { authProps, mergeLabels, firstError } from "./auth.js";

export default {
    name: "CsgtRegister",
    components: { CsgtAuthCard, CsgtAuthForm, CsgtAuthField },
    props: { ...authProps, loginUrl: { type: String, default: "" } },
    data() {
        return { name: this.old.name || "", email: this.old.email || "", password: "", confirmation: "" };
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
