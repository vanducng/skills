#!/usr/bin/env python3
"""Runs the generated share script in node against a fake share page. Run: python3 test_rpass.py"""
import json, subprocess, unittest

import rpass

HARNESS = """
const [js, rows] = JSON.parse(require('fs').readFileSync(0, 'utf8'));
const clicks = [];
const loc = name => ({
  locator: s => loc(`${name} ${s}`), getByTestId: s => loc(`${name} ${s}`), filter: () => loc(name), first: () => loc(name),
  nth: i => loc(`row${i}`), count: async () => 1, click: async () => { clicks.push(name); }, fill: async () => {}, type: async () => {},
});
globalThis.document = {
  querySelector: () => null, body: { innerText: 'Sharing settings updated' },
  querySelectorAll: () => rows.map(innerText => ({ innerText })),
};
const page = { ...loc('page'), getByText: loc, getByPlaceholder: loc, getByRole: loc, evaluate: async f => f(), url: () => 'x/vault/v/folder/item/i' };
const run = Object.getPrototypeOf(async () => {}).constructor('page', 'openTab', 'sleep', 'console', js);
run(page, async () => {}, async () => {}, { log: () => {} }).then(() => 'ok', e => e.message)
  .then(end => process.stdout.write(JSON.stringify([end, clicks.filter(c => /^row|remove|combobox|share-button/.test(c))])));
"""


def share(rows, add=(), remove=(), change=(), level=""):
    js = rpass.JS_SHARE % {k: json.dumps(v) for k, v in dict(
        ext="e", name="note", add=list(add), remove=list(remove), change=list(change), level=level).items()}
    p = subprocess.run(["node", "-e", HARNESS], input=json.dumps([js, rows]), capture_output=True, text=True, check=True)
    end, clicks = json.loads(p.stdout)
    return end, clicks


SAVE = "page share-modal-share-button"


class ShareRows(unittest.TestCase):
    def test_exact_name_wins_over_an_earlier_longer_one(self):
        rows = ["Name\tAccess", "Jane Doe-Smith\nEngineer\tManage", "Jane Doe\nEngineer\tManage"]
        self.assertEqual(share(rows, remove=["Jane Doe"]), ("ok", ["row2 remove-recipient-icon", SAVE]))

    def test_group_row_shown_by_full_path_or_last_part(self):
        for shown in ("Teams → Org > Platform Team", "Platform Team"):
            rows = ["Data Platform Team\tManage", f"{shown}\tManage"]
            end, clicks = share(rows, change=["Teams > Org > Platform Team"], level="Manage")
            self.assertEqual((end, clicks[0], clicks[-1]), ("ok", "row1 [role=combobox]", SAVE))

    def test_no_exact_row_or_several_abort_before_saving(self):
        for rows in (["Jane Doe-Smith\tManage"], ["Jane Doe\tManage", "Jane Doe\tUse and view"], ["Teams → Other > Jane Doe\tManage"]):
            self.assertEqual(share(rows, remove=["Jane Doe"]), ("ambiguous row", []))

    def test_a_department_is_not_the_name_of_its_row(self):
        person = "Jane Doe\nEngineering\tManage"
        self.assertEqual(share([person], remove=["Engineering"]), ("ambiguous row", []))
        self.assertEqual(share([person, "Engineering\tManage"], remove=["Engineering"]), ("ok", ["row1 remove-recipient-icon", SAVE]))

    def test_picker_adding_a_longer_name_aborts_before_saving(self):
        end, clicks = share(["Jane Doe-Smith\tUse and view"], add=["Jane Doe"], level="Manage")
        self.assertEqual((end, SAVE in clicks), ("ambiguous row", False))


if __name__ == "__main__":
    unittest.main()
