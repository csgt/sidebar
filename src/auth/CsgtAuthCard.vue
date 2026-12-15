<template>
    <!-- Inside the guest layout: split screen (brand panel + form). Elsewhere (e.g. the verify page inside the app): centered card. -->
    <div v-if="split" class="row g-0 w-100 min-vh-100">
        <div class="col-lg-6 d-none d-lg-flex flex-column justify-content-between position-relative overflow-hidden bg-primary bg-gradient text-white p-5">
            <div class="position-absolute top-0 end-0 w-50 ratio ratio-1x1 rounded-circle bg-white opacity-25 translate-middle-y" aria-hidden="true"></div>
            <div class="position-absolute bottom-0 start-0 w-75 ratio ratio-1x1 rounded-circle bg-white opacity-25 translate-middle-x" aria-hidden="true"></div>
            <div class="position-relative">
                <img v-if="brandLogo" :src="brandLogo" :alt="brandName" height="56" class="img-fluid">
                <div v-else-if="brandName" class="display-6 fw-bold">{{ brandName }}</div>
            </div>
            <div class="position-relative">
                <p v-if="tagline" class="display-5 fw-semibold mb-3">{{ tagline }}</p>
                <slot name="aside"></slot>
            </div>
        </div>
        <div class="col-12 col-lg-6 d-flex align-items-center justify-content-center bg-body p-4 p-md-5">
            <div class="w-100 col-sm-9 col-md-7 col-lg-10 col-xl-8 col-xxl-7">
                <div class="d-lg-none mb-5 text-center">
                    <img v-if="brandLogo" :src="brandLogo" :alt="brandName" height="48" class="img-fluid">
                    <div v-else-if="brandName" class="h3 fw-bold mb-0">{{ brandName }}</div>
                </div>
                <h1 class="display-6 fw-bold mb-2">{{ title }}</h1>
                <p v-if="subtitle" class="text-body-secondary mb-4">{{ subtitle }}</p>
                <div v-else class="mb-4"></div>
                <div v-if="status" class="alert alert-success" role="status">{{ status }}</div>
                <slot name="error"></slot>
                <slot></slot>
                <p v-if="$slots.footer" class="text-center text-body-secondary mt-4 mb-0">
                    <slot name="footer"></slot>
                </p>
            </div>
        </div>
    </div>
    <div v-else class="container w-100 py-4">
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
                        <slot name="error"></slot>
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
        tagline: { type: String, default: "" },
    },
    inject: { csgtBrand: { default: null } },
    computed: {
        split() {
            return !!(this.csgtBrand && this.csgtBrand.guest);
        },
        brandName() {
            return this.appName || (this.csgtBrand && this.csgtBrand.appName) || "";
        },
        brandLogo() {
            return this.logo || (this.csgtBrand && this.csgtBrand.logo) || "";
        },
    },
};
</script>
