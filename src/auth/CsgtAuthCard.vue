<template>
    <div class="container w-100 py-4">
        <div class="row justify-content-center">
            <div class="col-12 col-sm-10 col-md-8 col-lg-6 col-xl-4">
                <div class="text-center mb-4">
                    <img v-if="brandLogo" :src="brandLogo" :alt="brandName" height="48" class="img-fluid">
                    <div v-else-if="brandName" class="h4 fw-semibold mb-0">{{ brandName }}</div>
                </div>
                <div class="card border-0 shadow-sm">
                    <div class="card-body p-4 p-md-5">
                        <h1 class="h4 text-center mb-1">{{ title }}</h1>
                        <p v-if="subtitle" class="text-body-secondary text-center small mb-4">{{ subtitle }}</p>
                        <div v-else class="mb-4"></div>
                        <div v-if="status" class="alert alert-success" role="status">{{ status }}</div>
                        <slot></slot>
                    </div>
                </div>
                <p v-if="$slots.footer" class="text-center text-body-secondary small mt-4 mb-0">
                    <slot name="footer"></slot>
                </p>
            </div>
        </div>
    </div>
</template>

<script>
export default {
    name: "CsgtAuthCard",
    props: {
        title: { type: String, required: true },
        subtitle: { type: String, default: "" },
        status: { type: String, default: "" },
        appName: { type: String, default: "" },
        logo: { type: String, default: "" },
    },
    inject: { csgtBrand: { default: null } },
    computed: {
        brandName() {
            return this.appName || (this.csgtBrand && this.csgtBrand.appName) || "";
        },
        brandLogo() {
            return this.logo || (this.csgtBrand && this.csgtBrand.logo) || "";
        },
    },
};
</script>
