const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { test } = require("node:test");
const webpack = require("webpack");
const webpackDevMiddleware = require("webpack-dev-middleware");

test("drop icon index includes new sprite icons and preserves missing-icon fallback", async () => {
    const outputPath = fs.mkdtempSync(path.join(os.tmpdir(), "mwi-drop-icons-"));
    try {
        const config = require("../webpack.config.js")();
        const compiler = webpack({
            mode: "development",
            entry: "data:text/javascript,export default DROP_ITEM_ICON_NAMES",
            output: { path: outputPath, filename: "icons.cjs", library: { type: "commonjs2" } },
            plugins: config.plugins.filter((plugin) => plugin instanceof webpack.DefinePlugin),
        });

        await new Promise((resolve, reject) => {
            compiler.run((error, stats) => {
                compiler.close((closeError) => {
                    if (error || closeError || !stats || stats.hasErrors()) {
                        reject(error || closeError || new Error(stats?.toString({ all: false, errors: true })));
                    } else {
                        resolve();
                    }
                });
            });
        });

        const icons = new Set(require(path.join(outputPath, "icons.cjs")).default);
        for (const id of ["dragon_key_fragment", "dragon_hide", "dragon_scale", "elder_eye", "chaos_rune", "coin"]) {
            assert.ok(icons.has(id), `${id} should use the sprite`);
        }
        assert.ok(!icons.has("not_an_icon"), "unknown icons should use the fallback");
    } finally {
        fs.rmSync(outputPath, { recursive: true, force: true });
    }
});

test("development server serves the current bundle and item sprite from memory", async () => {
    const outputPath = fs.mkdtempSync(path.join(os.tmpdir(), "mwi-dev-assets-"));
    const config = require("../webpack.config.js")();
    config.output.path = outputPath;
    const compiler = webpack(config);
    const middleware = webpackDevMiddleware(compiler, {
        ...config.devServer.devMiddleware,
        stats: "none",
    });
    try {
        const stats = await new Promise((resolve) => middleware.waitUntilValid(resolve));
        assert.ok(!stats.hasErrors(), stats.toString({ all: false, errors: true }));
        const bundlePath = middleware.getFilenameFromUrl("/bundle.js");
        const spritePath = middleware.getFilenameFromUrl("/assets/game-items.svg");
        assert.ok(bundlePath, "bundle should be available from the development middleware");
        assert.ok(spritePath, "item sprite should be available from the development middleware");
        const bundle = compiler.outputFileSystem.readFileSync(bundlePath, "utf8");
        const sprite = compiler.outputFileSystem.readFileSync(spritePath, "utf8");
        assert.match(bundle, /assets\/game-items\.svg/);
        assert.match(sprite, /id="dragon_key_fragment"/);
    } finally {
        await new Promise((resolve, reject) => middleware.close((error) => error ? reject(error) : resolve()));
        fs.rmSync(outputPath, { recursive: true, force: true });
    }
});
