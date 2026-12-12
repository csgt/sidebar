<template>
    <CsgtAuthCard :title="t.verifyTitle" :subtitle="t.verifyText" :status="status" :app-name="appName" :logo="logo" :tagline="tagline">
        <template v-if="$slots.aside" #aside><slot name="aside"></slot></template>
        <CsgtAuthForm :action="action" :csrf="csrf" :submit-label="t.resend" />
    </CsgtAuthCard>
</template>

<script>
import CsgtAuthCard from "./CsgtAuthCard.vue";
import CsgtAuthForm from "./CsgtAuthForm.vue";
import { authProps, mergeLabels } from "./auth.js";

export default {
    name: "CsgtVerifyEmail",
    components: { CsgtAuthCard, CsgtAuthForm },
    props: authProps,
    computed: {
        t() {
            return mergeLabels(this.labels);
        },
    },
};
</script>
