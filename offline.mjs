import fs from "node:fs";
import { build } from "vite";
// Create a self-contained offline copy without changing the deployable dist folder.
const result = await build({
  build: {
    write: false,
    rolldownOptions: { output: { codeSplitting: false } },
  },
});
const output = (Array.isArray(result) ? result[0] : result).output;
const data = (f, type) =>
  "data:" + type + ";base64," + fs.readFileSync(f).toString("base64");
const asset = (name) => output.find((a) => a.fileName.endsWith(name));
let css = asset(".css").source.replace(
  /(?:\.\/)?[\w-]+\.woff2?/g,
  (s) =>
    "data:font/" +
    s.split(".").pop() +
    ";base64," +
    Buffer.from(asset(s.split("/").pop()).source).toString("base64"),
);
let js = asset(".js").code.replaceAll("</script", "<\\/script");
let html = asset("index.html")
  .source.replace(
    /<link rel="stylesheet"[^>]*>/,
    () => "<style>" + css + "</style>",
  )
  .replace(
    /<script type="module"[^>]*><\/script>/,
    () => '<script type="module">' + js + "</script>",
  );
for (const [file, type] of [
  ["favicon.svg", "image/svg+xml"],
  ...fs
    .readdirSync("public/screenshots")
    .map((name) => [
      "screenshots/" + name,
      name.endsWith(".png") ? "image/png" : "image/jpeg",
    ]),
  ["resume.pdf", "application/pdf"],
])
  html = html.replaceAll("./" + file, data("public/" + file, type));
fs.writeFileSync("Portfolio.html", html);
