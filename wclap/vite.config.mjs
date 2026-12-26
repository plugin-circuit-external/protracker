import {resolve} from "node:path"

// vite.wclap.config.ts with the packages pinned in commons/page/package-lock.json instead of the web app's
const here = import.meta.dirname, port = resolve(here, "..")
export default {
    root: resolve(here, "page"),
    base: "./",
    publicDir: false,
    resolve: {alias: {"@": resolve(port, "src")}},
    plugins: [{
        name: "pinned-packages",
        enforce: "pre",
        resolveId(source, importer) {
            if (!source.startsWith("@opendaw/") || !importer || importer.includes("node_modules")) {return null}
            return this.resolve(source, resolve(here, "commons/page/package.json"), {skipSelf: true})
        }
    }],
    build: {target: "esnext", emptyOutDir: true}
}
