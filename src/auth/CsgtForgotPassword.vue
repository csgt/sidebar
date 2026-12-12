<template>
    <CsgtAuthCard :title="t.resetPassword" :subtitle="t.resetSubtitle" :status="status" :app-name="appName" :logo="logo" :tagline="tagline">
        <template v-if="$slots.aside" #aside><slot name="aside"></slot></template>
        <CsgtAuthForm :action="action" :csrf="csrf" :submit-label="t.sendLink">
            <CsgtAuthField v-model="email" name="email" type="email" :label="t.email" :error="error('email')" autocomplete="email" autofocus />
        </CsgtAuthForm>
        <template v-if="loginUrl" #footer><a :href="loginUrl">{{ t.backToLogin }}</a></template>
    </CsgtAuthCard>
</template>

<script>
import CsgtAuthCard from "./CsgtAuthCard.vue";
import CsgtAuthForm from "./CsgtAuthForm.vue";
import CsgtAuthField from "./CsgtAuthField.vue";
import { authProps, mergeLabels, firstError } from "./auth.js";

export default {
    name: "CsgtForgotPassword",
    components: { CsgtAuthCard, CsgtAuthForm, CsgtAuthField },
    props: { ...authProps, loginUrl: { type: String, default: "" } },
    data() {
        return { email: this.old.email || "" };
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
