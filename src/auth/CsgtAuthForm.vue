<template>
    <form method="post" :action="action" @submit="submitting = true">
        <input type="hidden" name="_token" :value="csrf">
        <slot></slot>
        <button type="submit" class="btn btn-primary btn-lg w-100" :disabled="submitting">
            <span v-if="submitting" class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>{{ submitLabel }}
        </button>
    </form>
</template>

<script>
export default {
    name: "CsgtAuthForm",
    props: {
        action: { type: String, required: true },
        csrf: { type: String, default: "" },
        submitLabel: { type: String, required: true },
    },
    data() {
        return { submitting: false };
    },
};
</script>
