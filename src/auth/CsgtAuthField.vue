<template>
    <div class="mb-3">
        <div :class="{ 'input-group has-validation': isPassword }">
            <div class="form-floating" :class="{ 'flex-grow-1': isPassword }">
                <input
                    :id="id"
                    :name="name"
                    :type="isPassword && visible ? 'text' : type"
                    class="form-control"
                    :class="{ 'is-invalid': error }"
                    :value="modelValue"
                    :placeholder="label"
                    :autocomplete="autocomplete"
                    :autofocus="autofocus"
                    :required="required"
                    @input="$emit('update:modelValue', $event.target.value)"
                >
                <label :for="id">{{ label }}</label>
            </div>
            <button
                v-if="isPassword"
                type="button"
                class="btn btn-light border rounded-end-3"
                :aria-label="visible ? hideText : showText"
                :title="visible ? hideText : showText"
                :aria-pressed="String(visible)"
                :aria-controls="id"
                @click="visible = !visible"
            ><!-- keyed span: Font Awesome swaps <i> for <svg>, so Vue must own (and replace) the wrapper --><span :key="visible" aria-hidden="true"><i class="fas" :class="visible ? 'fa-eye-slash' : 'fa-eye'"></i></span></button>
        </div>
        <div v-if="error" class="invalid-feedback d-block">{{ error }}</div>
    </div>
</template>

<script>
import { t } from "../i18n.js";

export default {
    name: "CsgtAuthField",
    props: {
        name: { type: String, required: true },
        label: { type: String, required: true },
        type: { type: String, default: "text" },
        modelValue: { type: String, default: "" },
        error: { type: String, default: "" },
        autocomplete: { type: String, default: "off" },
        autofocus: { type: Boolean, default: false },
        required: { type: Boolean, default: true },
        showLabel: { type: String, default: "" },
        hideLabel: { type: String, default: "" },
    },
    emits: ["update:modelValue"],
    data() {
        return { visible: false };
    },
    computed: {
        showText() {
            return this.showLabel || t("Show");
        },
        hideText() {
            return this.hideLabel || t("Hide");
        },
        id() {
            return "auth-" + this.name;
        },
        isPassword() {
            return this.type === "password";
        },
    },
};
</script>
