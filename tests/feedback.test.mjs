import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";

// Render the real components in Node without publishing a demo route.
// Node needs help with the project's @ alias, TSX and CSS modules.
const source = new URL("../src/", import.meta.url);
const hooks = registerHooks({
  resolve(name, context, next) {
    if (name.startsWith("@/")) {
      const path = name.slice(2);
      const url = new URL(path.endsWith(".css") ? path : path + ".tsx", source);
      return { url: url.href, shortCircuit: true };
    }
    return next(name === "next/link" ? "next/link.js" : name, context);
  },
  load(url, context, next) {
    if (url.endsWith(".module.css")) {
      return { format: "module", source: "export default {}", shortCircuit: true };
    }
    if (!url.endsWith(".tsx")) return next(url, context);
    const code = ts.transpileModule(readFileSync(new URL(url), "utf8"), {
      compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
    });
    return { format: "module", source: code.outputText, shortCircuit: true };
  },
});

const { default: Loading } = await import("../src/app/(market)/loading.tsx");
const { default: MarketError } = await import("../src/app/(market)/error.tsx");
const { EmptyState } = await import("../src/components/feedback/EmptyState.tsx");
hooks.deregister();

test("loading announces progress and hides decorative placeholders", () => {
  const html = renderToStaticMarkup(createElement(Loading));
  assert.match(html, /role="status">Loading page…/);
  assert.match(html, /aria-hidden="true"/);
});

test("empty content announces a helpful next step", () => {
  const html = renderToStaticMarkup(createElement(EmptyState, {
    title: "No matches",
    message: "Try another keyword.",
    action: createElement("button", null, "Clear filters"),
  }));
  assert.match(html, /role="status".*No matches.*Try another keyword/);
  assert.match(html, /Clear filters/);
});

test("failure hides internal errors and calls the supplied retry handler", () => {
  let attempts = 0;
  const view = MarketError({ error: new Error("private details"), retry: () => attempts++ });
  const html = renderToStaticMarkup(view);
  assert.match(html, /role="alert"/);
  assert.match(html, /Try again/);
  assert.doesNotMatch(html, /private details/);
  assert.equal(attempts, 0);
  const button = view.props.children.find(child => child.type === "button");
  button.props.onClick();
  assert.equal(attempts, 1);
});
