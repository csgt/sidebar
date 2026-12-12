import { reactive } from "vue";

// Translations for the current locale: the same `lang/<locale>.json` Laravel uses, keyed by the
// English source string. A missing key returns the key itself, as Laravel's `__()` does.
const messages = reactive({});

export function setMessages(next) {
    Object.keys(messages).forEach((key) => delete messages[key]);
    Object.assign(messages, next || {});
}

export function t(key, replace = {}) {
    const found = messages[key];
    let text = typeof found === "string" && found ? found : key;
    Object.keys(replace).forEach((name) => {
        text = text.split(":" + name).join(replace[name]);
    });
    return text;
}

export function install(app, options = {}) {
    if (options.messages) {
        setMessages(options.messages);
    }
    app.config.globalProperties.$t = t;
}

export default { install, t, setMessages };
