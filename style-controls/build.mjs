import {
  readFileSync as read,
  writeFileSync as write,
  mkdirSync,
} from "node:fs";
import { resolve, dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const dir = dirname(fileURLToPath(import.meta.url)),
  out = join(dir, "../docs/style-controls");
const root = resolve(process.argv[2]);
const { renderPage, reportLine } = await import(
  pathToFileURL(join(root, "plugins/visual-explainer/kit/render.mjs"))
);
const src = (name) => read(join(dir, name), "utf8");
const license = read(join(root, "LICENSE"), "utf8");
const sdk = "b3eb0c312a3a5e11fd36dc433296aad2098a0647";
const gh = "https://github.com/makeswift/";
const sdkBase = gh + "makeswift/blob/" + sdk + "/packages/";
const def = sdkBase + "controls/src/controls/style/v1/style.ts#L";
const runtime = sdkBase + "runtime/src/",
  css = runtime + "runtimes/react/controls/style.ts#L";
const test =
  runtime + "next/components/tests/controls/style-control/server.test.tsx#L";
const link = (href, title) => '<a href="' + href + '">' + title + "</a>";
const pages = [
  {
    id: "runtime",
    label: "Runtime",

    title: "When does Style generate a class?",
    lead: "With padding, borders and corners alone, the component controls every untouched edge. Follow a single border edit from the definition to the browser.",
    steps: [
      [
        "Register",
        "Style({ properties: [Style.Border] })",
        "The factory creates a version 2 definition. No default is configured, and the component already paints a solid border. The definition version and the saved data version are independent.",
        def + 459,
        "Style factory",
      ],
      [
        "Resolve",
        "hasStyles(…) → false\nclassName → undefined",
        "There are no saved sides or defaults. The resolver returns before defining a stylesheet rule. Adding Width or Margin changes this decision, even when no one edits the component.",
        def + 369,
        "Class decision",
      ],
      [
        "Edit",
        'border: [{ deviceId: "desktop", value: {\n  borderTop: { width: 6, style: "solid", color: null }\n} }]',
        "A width edit keeps the side’s style and leaves its color unset. The runtime now has a reason to create a class. The page still uses the style::v1 data marker.",
        def + 226,
        "Data conversion",
      ],
      [
        "Emit CSS",
        "border-top-width: 6px;\nborder-top-style: solid;",
        "Two longhands leave the native color live. Resize this example to change the color. Clearing the last edit removes the need for a class unless a default or another property still needs it.",
        runtime + "css/border.ts#L67",
        "Border CSS",
      ],
    ],
    caption:
      "Changing the top border width leaves its color and the other three edges under component control.",
    examples: [
      [
        "Padding follows the container",
        "Set top padding to 40px. Cross 420px and check the remaining three sides. Compare a tablet-only override with the desktop result.",
        "padding",
        test + 37,
        "Single-side server test",
      ],
      [
        "A width edit can preserve color",
        "Set the top border to 6px and narrow the card. The border changes from green to orange. A supplied color instead produces a shorthand.",
        "border",
        runtime + "css/border.ts#L67",
        "Border output",
      ],
      [
        "Corners have individual units",
        "Enable the 12% top-left default. Set that corner to zero, then reset. The default returns while the other corners still use pixels.",
        "radius",
        test + 57,
        "Defaults and zero test",
      ],
      [
        "Width and margin keep layout defaults",
        "Width still produces 100% width and max-width. Margin still supplies 0 auto. Style() and registrations limited to these layout properties stay on v1.",
        "width",
        css + 24,
        "Layout defaults",
      ],
      [
        "Text style has its own class check",
        "An empty text-only registration can skip the class. Set a font size, then reset. No measured typography or new text default is introduced.",
        "text",
        def + 388,
        "Text field check",
      ],
      [
        "Style.All still returns a string",
        "Select Start over, then Style.All, and inspect the CSS. Width and margin keep the class present. The three box properties can remain untouched.",
        "margin",
        sdkBase + "controls/src/controls/style/v1/style.test.types.ts#L27",
        "Type coverage",
      ],
    ],
    notes:
      "Existing serialized definitions keep their implicit resets. Re-registering with the new factory can change the appearance of an existing page. Make the class prop optional when appropriate and configure explicit zeros for any required resets. " +
      link(
        gh + "makeswift/blob/" + sdk + "/.changeset/style-property-defaults.md",
        "Migration example",
      ) +
      "<br><br>Pass the class to the component root for accurate first measurements. The editor can locate an inner target once it has the class. " +
      link(
        runtime + "state/modules/read-write/box-models.ts#L49",
        "Measurement code",
      ) +
      "<br><br>Default border swatches need to resolve even without page edits. Check nested groups and shapes as well as top-level controls. " +
      link(def + 357, "Swatch discovery") +
      " · " +
      link(css + 59, "Responsive inheritance"),
  },
  {
    id: "editor",
    label: "Editor",
    title: "Which values should an editor save?",
    lead: "A card can show four padding values even when you have edited only one. Resize the container, then change breakpoints to see where each number comes from.",
    steps: [
      [
        "Measure",
        "Card width  480px\nPadding     24px on every side\nSaved       No edits",
        "The card’s own CSS sets the padding. The editor can show that measurement without creating a class. The example starts with a padding-only registration.",
        test + 31,
        "Untouched styles",
      ],
      [
        "Edit",
        "Left        40px from the desktop edit\nOther sides 24px from the card",
        "Enter 40 in the left field. Only the left edge needs an override. Notice that the other three fields still say Measured.",
        runtime + "css/padding.ts#L35",
        "Padding declarations",
      ],
      [
        "Resize",
        "Card width  340px\nLeft        40px saved\nOther sides 16px measured",
        "Choose Narrow. The card crosses its 420px container threshold. The active breakpoint stays on Desktop, and the saved data stays the same.",
        runtime + "state/modules/read-write/box-models.ts#L49",
        "Browser measurements",
      ],
      [
        "Edit tablet",
        "Desktop     40px left\nTablet      12px right",
        "Switch to Tablet. Set the right side to 12. The left side still inherits 40 from Desktop. Reset on Tablet and check that the desktop edit survives.",
        css + 59,
        "Responsive inheritance",
      ],
    ],
    caption:
      "The container determines what the browser measures. The selected breakpoint determines where an edit is saved.",
    examples: [
      [
        "Pin a measured value",
        "Enter the current top padding again and resize the card. Compare that with focusing and leaving a field unchanged. Only the first action pins the value in this demo.",
        "padding",
        test + 37,
        "Single-side override",
      ],
      [
        "Follow the border color",
        "Set the top border to 6px and choose Narrow. The card changes the color on all four sides. Choose Blue on visible to see how an explicit color changes the output.",
        "border",
        runtime + "css/border.ts#L67",
        "Border declarations",
      ],
      [
        "Group the corners",
        "Choose Group all without entering a value. Check that no edits appear. Enter a number to set all four corners, then reset.",
        "radius",
        runtime + "css/border-radius.ts#L43",
        "Corner declarations",
      ],
      [
        "Keep a developer default",
        "Enable Developer default, set top padding to zero, then reset. The configured 32px returns. It generates CSS without adding an edit to page data.",
        "padding",
        test + 57,
        "Partial defaults and zero",
      ],
      [
        "Inspect layout defaults",
        "Select Style.All and set Width to 75%. Choose Margin to see how automatic side margins center the card. Resetting the margin keeps the layout class.",
        "width",
        css + 24,
        "Width and margin",
      ],
      [
        "Try text by itself",
        "Select One property and Text style. Set a font size, then reset it. Compare the class name with Style.All, which includes layout properties.",
        "text",
        def + 388,
        "Text style detection",
      ],
    ],
    notes:
      "The example uses a real container query and a simplified editor. Compare Current with Legacy v1 to see how existing definitions preserve their resets. " +
      link(
        gh + "makeswift/blob/" + sdk + "/.changeset/style-property-defaults.md",
        "Migration example",
      ) +
      "<br><br>For a component with a nested target, check which element receives the class. Before the class exists, measurements come from the component root.",
  },
];
const lab = src("lab.html") + "<script>" + src("lab.js") + "</script>";
const route = (p) =>
  '<a href="./' +
  p.id +
  '/"><small>' +
  p.label +
  "</small>" +
  p.title +
  " →<span>" +
  p.lead +
  "</span></a>";
const escape = (s) => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;");
function tour(p) {
  const steps = p.steps
    .map(
      ([title, code, copy, url, name], i) =>
        '<div class="scene" ' +
        (i ? "hidden" : "") +
        "><pre>" +
        escape(code) +
        "</pre><p>" +
        copy +
        "</p>" +
        link(url, name + " ↗") +
        "</div>",
    )
    .join("");
  return (
    '<section class="tour" id="tour"><figure><div class="trace"><div class="track">' +
    p.steps
      .map(
        ([t], i) =>
          '<button aria-pressed="' +
          !i +
          '"><span class="mini">Step ' +
          (i + 1) +
          "</span>" +
          t +
          "</button>",
      )
      .join("") +
    '</div><div aria-live="polite">' +
    steps +
    "</div></div><figcaption>" +
    p.caption +
    '</figcaption></figure><h2>What to verify</h2><div class="proof">' +
    p.examples
      .map(
        ([title, body, anchor, url, name]) =>
          "<article><h3>" +
          title +
          "</h3><p>" +
          body +
          "</p>" +
          link("#" + anchor, "Try it") +
          " · " +
          link(url, name + " ↗") +
          "</article>",
      )
      .join("") +
    '</div><div class="notes"><h3>Compatibility and rollout</h3><p>' +
    p.notes +
    '</p></div><h2>Try each Style property</h2></section><script>const steps=[...document.querySelectorAll(".track button")];steps.forEach((b,i)=>b.onclick=()=>{steps.forEach((s,j)=>s.setAttribute("aria-pressed",String(i===j)));document.querySelectorAll(".scene").forEach((s,j)=>s.hidden=i!==j)})</script>'
  );
}
mkdirSync(out, { recursive: true });
for (const p of [null, ...pages]) {
  const title = p?.title ?? "Which styles does the component still own?";
  const intro =
    p?.lead ??
    "Resize the card, edit a side and inspect the CSS. Padding, borders and corners now follow the component until overridden. Width, margin and text each have different rules.";
  const nav =
    (p ? link("../", "Overview") : "") +
    pages
      .filter((q) => q !== p)
      .map((q) => link((p ? "../" : "./") + q.id + "/", q.label))
      .join("") +
    (p
      ? link("#lab", "Try the demo")
      : link(gh + "makeswift/pull/1522", "PR #1522 ↗"));
  const extra = p ? tour(p) : "";
  const end = p
    ? "<p>Review snapshot · " +
      link(gh + "makeswift/pull/1522", "Makeswift #1522") +
      " · " +
      link(gh + "makeswift/commit/" + sdk, sdk.slice(0, 7)) +
      "</p>"
    : '<section class="tour"><h2>Follow the code</h2><div class="routes">' +
      pages.map(route).join("") +
      "</div></section>";
  const raw =
    '<!doctype html><html lang="en" data-register="blueprint"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>' +
    title +
    ' · Style</title><link rel="stylesheet" href="kit.css" data-ve-kit><style>' +
    src("site.css") +
    src("lab.css") +
    '</style></head><body><main><header><nav class="top"><strong>Makeswift / Style</strong>' +
    nav +
    "</nav><h1>" +
    title +
    "</h1><p>" +
    intro +
    "</p></header>" +
    extra +
    lab +
    end +
    "<footer><p>Illustrative Card with custom responsive border and radius rules. The demo simulates the controls with a limited range of example values. No page data is stored. " +
    link("https://github.com/nicobailon/visual-explainer", "Visual Explainer") +
    "</p></footer></main></body></html>";
  const r = renderPage(raw, { models: false });
  if (r.errors.length) throw Error(r.errors.join("\n"));
  const html = r.html
    .replace(/<link [^>]*fonts\.(googleapis|gstatic)\.com[^>]*>/g, "")
    .replace(/<script data-ve-kit[^>]*>[\s\S]*?<\/script>/, "")
    .replace("</head>", "<!--" + license + "-->\n</head>");
  const destination = join(out, p?.id ?? "");
  mkdirSync(destination, { recursive: true });
  write(join(destination, "index.html"), html + "\n");
  console.log(p?.id ?? "index", reportLine(r.report), r.warnings);
}
