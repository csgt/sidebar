<template>
    <CsgtAuthCard :title="t.confirmPassword" :subtitle="t.confirmText" :status="status" :app-name="appName" :logo="logo" :tagline="tagline">
        <template v-if="$slots.aside" #aside><slot name="aside"></slot></template>
        <CsgtAuthForm :action="action" :csrf="csrf" :submit-label="t.confirmPassword">
            <CsgtAuthField v-model="password" name="password" type="password" :label="t.password" :error="error('password')" autocomplete="current-password" autofocus :show-label="t.show" :hide-label="t.hide" />
        </CsgtAuthForm>
        <template v-if="forgotUrl" #footer><a :href="forgotUrl">{{ t.forgotPassword }}</a></template>
    </CsgtAuthCard>
</template>

<script>
import CsgtAuthCard from "./CsgtAuthCard.vue";
import CsgtAuthForm from "./CsgtAuthForm.vue";
import CsgtAuthField from "./CsgtAuthField.vue";
import { authProps, mergeLabels, firstError } from "./auth.js";

export default {
    name: "CsgtConfirmPassword",
    components: { CsgtAuthCard, CsgtAuthForm, CsgtAuthField },
    props: { ...authProps, forgotUrl: { type: String, default: "" } },
    data() {
        return { password: "" };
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
