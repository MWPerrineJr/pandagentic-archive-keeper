import { test } from "node:test";
import assert from "node:assert/strict";
import { previewIntakeHost, resolvePreviewIntake } from "../lib/preview-intake";
import { previewIntakeUrl } from "../lib/intake-retry-preview";

const on = { enabled: "true", key: "public-key", siteKey: "site-key" };

test("preview intake is on only for the one exact approved hostname", () => {
  assert.equal(previewIntakeHost, "id-preview--d5965623-a88c-4688-bf34-431959c88df5.lovable.app");
  assert.deepEqual(resolvePreviewIntake(on, previewIntakeHost), {
    url: previewIntakeUrl,
    key: "public-key",
    siteKey: "site-key",
  });
  for (const host of [
    "d5965623-a88c-4688-bf34-431959c88df5.lovableproject.com",
    "pandagentic.ai",
    "www.pandagentic.ai",
    "pandagentic-archive-keeper.lovable.app",
    "localhost",
    `evil.${previewIntakeHost}`,
    `${previewIntakeHost}.evil.invalid`,
    `${previewIntakeHost}.`,
    previewIntakeHost.toUpperCase(),
    "",
  ]) {
    assert.equal(resolvePreviewIntake(on, host), null, host);
  }
});

test("preview intake stays off unless the switch is exactly true and both keys are set", () => {
  for (const settings of [
    {},
    { ...on, enabled: undefined },
    { ...on, enabled: "" },
    { ...on, enabled: "TRUE" },
    { ...on, enabled: "false" },
    { ...on, key: undefined },
    { ...on, key: "  " },
    { ...on, siteKey: undefined },
    { ...on, siteKey: "" },
  ]) {
    assert.equal(resolvePreviewIntake(settings, previewIntakeHost), null);
  }
});
