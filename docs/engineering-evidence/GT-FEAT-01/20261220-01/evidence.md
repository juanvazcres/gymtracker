# GT-FEAT-01 / 20261220-01 — Manual save recovery

## G0 and G1

Baseline `6cff7dab05fe57939f33aeb33400b6396d95e356`, clean worktree and index. Branch `fix/gt-feat-01-save-errors` created from that baseline after the managed filesystem authorized the Git write. The initial read-only denial was resolved by escalation.

The PO approved the proposed scope, paths, agents, checks and one correction per new blocker on 2026-12-20. G2–G5 may proceed autonomously. G6 precedes any separate commit authorization. The manual slice addresses AUD-06 and is related to AC-004 and RNF-005. The broader draft requirements and product decisions remain open.

Acceptance covers Spanish feedback, retained exercises/sets/values and open session on rejected persistence, manual retry, a distinct post-write recovery that invokes only the callback, and the existing concurrent write/identity protection. SAVE-04 is intentionally revised before RED with PO approval. Other existing guarantees remain. Store, schema, dependencies, App, PWA, AEK, autosave, drafts and sync are outside the change.

Production owner: /root, `src/components/workout-session.tsx`. Coordinator /root also owns this record and append-only updates to `docs/ENGINEERING_BACKLOG.md` and `docs/TESTING_STRATEGY.md`. Native TDD Guide exclusively owns `tests/components/workout-session.save-errors.test.tsx` and `tests/components/workout-session.save-in-flight.test.tsx` until RED handoff. Code Reviewer is static and read-only on a frozen snapshot. The local engineering-tdd-workflow skill from AEK 0.1.0 applies. No extra architect or security agent is indicated: no change to architecture, durable identity, schema or trust boundaries.

Authorized controls: targeted RED and GREEN via `npm --offline --cache /tmp/gt-feat-01-save-errors-20261220-01-npm --update-notifier=false test -- tests/components/workout-session.save-errors.test.tsx tests/components/workout-session.save-in-flight.test.tsx`, one final full suite with the same npm options and no filter, and `npm run typecheck:tests` with the same npm options. Run serially from GymTracker with installed dependencies. Vitest may write ignored cache files under node_modules/.cache/vitest. Npm cache is run-specific. Tests use jsdom, synthetic fixtures and a fresh fake IndexedDB factory per case. Typecheck uses no emit/no incremental. Browser, build and lint are excluded. Historical manifests/results are preserved and HIST-COMPARE is not retried.

## RED assignment

Native role `engineering_tdd_guide` verified in the dispatch schema and actual profile read. Participant ID pending dispatch. /root holds production at baseline and owns control execution. The agent owns only the two test files listed above and delivers test-only changes, then releases ownership. No runtime or Git mutations assigned to agent. Establish red from observable missing behavior before production, and freeze the resulting tests and suite inputs.

## G2 — RED accepted

Native TDD Guide `/root/save_errors_red` delivered the two authorized test changes and released ownership. The coordinator inspected the exact SAVE-04 delta. All other in-flight cases were preserved. /root ran the approved targeted command in the repository with Node 22.13.0, npm 10.9.2 and Vitest 5.1.2. Exit 1, 3 failed and 5 passed. Failures establish both missing alerts and the missing callback-only retry control. The alert assertions see undefined because the baseline renders no alert. Persistence failure retention and existing protections remain covered. No setup error occurred. Production was kept at baseline. The recovery tests use a simulated rejection followed by real store operations on fake IndexedDB, and a confirmed write followed by rejected callback and serial callback-only retries.

Frozen original inputs below include the tests and fixtures, current production baseline, pnpm/npm manifests, and runner/type configuration. GREEN may change only the assigned component. /root accepts production ownership with test files frozen.

```text
93d6865f09ac110db632b7e662e60937f65e0ed976f1bd572c3c791d28206459  package-lock.json
472db066ce661c204526f36d2f908698d00eac696e6b3706ff1cf2761f9668b1  package.json
2bdde1741a827673b7e6f7eb585a89ab3391cf4d7571e51e27d6070c1462c984  pnpm-lock.yaml
8cd5b5138d478ab38a05c000cba33a9015edeed926e4597f8161d4adadd5a151  src/App.tsx
bc19f1f9b3c7376ec5a36edff04ccc11a7b4261c4219ef0fa3ce53802f0613f9  src/components/exercise-logger.tsx
6593ec3f1f0e85a51d5bd043796ec264160f7c49c967869d7a2241c9e573adad  src/components/progress-charts.tsx
db58d34b5ef67074fdda9c0cabaa3182894bd0e72056ca22660318ef49d73786  src/components/routine-editor.tsx
dbda28a669afe484706ce7251c5cc7ba10909f8bc73dcbcfbcf2371c602b282f  src/components/theme-provider.tsx
47d94f8cdc7da50a2571a5af6063e711e8992637bb978a98a788cf4463529053  src/components/ui/accordion.tsx
b4288c227f4449acb65517560d01baccb84d1ec0746069d2c8c6933a0027e34c  src/components/ui/alert-dialog.tsx
dce4f80f612a79389688cc8f765cccde46d5af4881ea899cc694187ac386757a  src/components/ui/alert.tsx
1d123493b33d2cafb481b0fea05910ecfe4848a12e5ddb5cd6852aa8f2114303  src/components/ui/aspect-ratio.tsx
77dd7d3f9a04eff7937f520e8bd38eae4907718581930fd66548fa9344dbf658  src/components/ui/avatar.tsx
92dfe1cb7278ffac5c23656e33d0827da93b067724f377923f618c248204fa67  src/components/ui/badge.tsx
801c5fac01248e8e4692b58a6ee5c6a50a3cddb9b095e0bb2e04aff201313b6c  src/components/ui/breadcrumb.tsx
07203100cedafa78bd03b8ffe71559d29c35bfe7ea034449ed21d1008907cc0e  src/components/ui/button-group.tsx
7cb96ee534dedef7eb138952dc02fda0cb2caf2e02f2d3c08afab7f978d58dc3  src/components/ui/button.tsx
7050e528d8e0e762fca1e86af862a69db1ae3f24e2b182a8f53defda793fa34e  src/components/ui/calendar.tsx
541ffffc9e6533063116770ae651e359b41de8546c52a29a3b560074878a37db  src/components/ui/card.tsx
17b68774d3424c04c30cbe390548c7d72f8d976b1b4ac6b47aa0cedee4c47995  src/components/ui/carousel.tsx
1fac9685b4fb49915d8d450c7716886438a11717770521157f75fabb2a77debb  src/components/ui/chart.tsx
cb422938c68b096fccaaa4401bfcf9e3d85149aa9bfe2719852d1220996be90f  src/components/ui/checkbox.tsx
2c696453567d1203bbc733e77bd6eec6d7b16a7a7d954b8d433f9ce37caff925  src/components/ui/collapsible.tsx
59161a2132b89423e16c77ae77715deaec5aeda0dba3d6a4d9cba15cdbbf0f4b  src/components/ui/command.tsx
c94fd552b1bda7910e7d8619df7f55376677863fde12a2fdf8b1b7aa4f4ac2f7  src/components/ui/context-menu.tsx
9705c7f97c285f30596dde77ecc774223472265dc8c7086326662fd700f1a309  src/components/ui/dialog.tsx
a431340b19511fff95716b3b9045cb46060835e7c5d993220378104f54778431  src/components/ui/drawer.tsx
67eeb4d18eec8d2542886e0b2f5996364bd42155ac5a8c8abefe1b7c290cce40  src/components/ui/dropdown-menu.tsx
c9828acce9044690059524bee2e67dec68710baed7bfa1f6c787ca86413112d6  src/components/ui/empty.tsx
c51e1c8907a41eb056dc83610e5beee7ec987635e15f417e0d520e680acd971c  src/components/ui/field.tsx
53c13e889ab7be9a541fccaa5a347913a459876bfa5dc1996c59cb2290c4184a  src/components/ui/form.tsx
b68751bc45a4befdce2057146f69b115f0cd3ea9670bc64e2b28fbbafac7c216  src/components/ui/hover-card.tsx
03a8f28a2e4a3fc0113f9b09d5cc6d2e104d6c3d72c9bb26cc0f59941acc1ef3  src/components/ui/input-group.tsx
e6de489af7a803bff1f6745b9c6e09a35dd1646d05a6076f23095678b52aeb2e  src/components/ui/input-otp.tsx
b67dea8a8d35c004c6d94c22aacbbf2340b0e536c614e4c87a69d8814a7b4502  src/components/ui/input.tsx
c4f50ecab61ee02224a432f2e5e7cafc1941913640134abade00e3db82512baf  src/components/ui/item.tsx
3e346d9b84a0e2cbafb6311589d4dfcf0df6c1c8f94fca26ff4c34dfa4170823  src/components/ui/kbd.tsx
a0ff5c847ed04f87788aea9c63bcf15a3d02150466264c79f5aa5171a73bccbd  src/components/ui/label.tsx
a7a53ebadaff84832fee6dc710dc94337d68074db69f310aed7f8c122b92fe37  src/components/ui/menubar.tsx
c0f759689e24aaa36d62d2de868ddab35b12c5e4a8c8c035582c46a963e4b56f  src/components/ui/navigation-menu.tsx
c0306e3325a10c7377794b1b75fffb57179be1f19a3b3b3b0e0d79dde53b4ecf  src/components/ui/pagination.tsx
8b2152c35452dabfce39cc968e9195e49754dd8277ef1dba632234f497be63d1  src/components/ui/popover.tsx
09dbc4ebbf9a19d21d1e351f936f8751c3a50d56fb3fc64140128e73da7b93a5  src/components/ui/progress.tsx
8bac015d87d4e6a39c274999ff55c9b51f77adcacc9b424e4300387838f5608b  src/components/ui/radio-group.tsx
5cb5e7d698f795c0fb92a01f6092a8315b176604c2b4ae7624c2b7a1cd6b481a  src/components/ui/resizable.tsx
9eec37351e2a82d8d5658c0cb231b6713603e19ca6866a9297ceb8f7ad532913  src/components/ui/scroll-area.tsx
7d0f0da3cecf64bdc4fae2270589638ebd3d2befae0814816160b0422c78535b  src/components/ui/select.tsx
fe7429d03a94039b4990e1b3b748d4b156ca879ea83ca14a4c8dd548d3b4449c  src/components/ui/separator.tsx
61ebe6eef4cb670c949a872075fd2bd4ccb156c383681b1a7deaa0cd75f9bf09  src/components/ui/sheet.tsx
3c73b1eeda790a1dd19cf251574ef83bc36448284e8ed55e6fa496602f9b71c7  src/components/ui/sidebar.tsx
c3005a6a39bd1aaecf3c0c9c61860db480ec5cbd16381556e381bdc3a59b6ac6  src/components/ui/skeleton.tsx
e2b397217730dc4088a69f2d2fe1f87872d43468342a6a9ff7eda2187c76eaa8  src/components/ui/slider.tsx
5b28de17b6491e245db39abd362d55f67692184904a35eb9307bfe506cb18874  src/components/ui/sonner.tsx
006b673fb9c6922aae885173748176c0daec31d8b396a04335143808a5ec89c4  src/components/ui/spinner.tsx
8fe3dd83f282eae4ad3adf84b6260ed74cb3ba3cf038032e3f278c9fca5cb962  src/components/ui/switch.tsx
04c9c22da36daf75bdc6ab709ef6a5e6be9ffcf9ec6c03f54b2a062f80916960  src/components/ui/table.tsx
fb0d05c6a206224ffc1f53594d8df16622ff8cf3b6b4f6ab25cd94d1c9f7c9b8  src/components/ui/tabs.tsx
cf31ce99f03ac69f9821b4463a366c66698ae8e7eba5c06d2ede63d5cf7309bd  src/components/ui/textarea.tsx
1a15376ecbaafa69873204982725e73d736d3bf3721ac46a94881a65286c68ff  src/components/ui/toast.tsx
be94a5137fd490eced452284a2f59fb5c587410d51ef197d6b0dd89f73d3c700  src/components/ui/toaster.tsx
6a3509a6120719e6e31cb1d4332ba6b4905dad24937ea3ae506814a75cb958a1  src/components/ui/toggle-group.tsx
7a56525708641a516bc1ad954e0687ad7d2cf5622cf00f1f8a713762d7931343  src/components/ui/toggle.tsx
5b8ed78ae4f77f274e80bf12572c1ff42b2d67e33fa3569d0f785bd94de27f7c  src/components/ui/tooltip.tsx
1b43441b273aa21c1e74fefa774d5a7cb50068e5d4c192a8f63b9c95c5580431  src/components/ui/use-mobile.tsx
c0f8d02077292f025f3aeddc2822831d30d9c4186806233e2dc7b4e60b72a82a  src/components/ui/use-toast.ts
2ac010904f9bb8365a5a84db0bc7b8baf0b15cbe7d9975afd121a9f2ba4b3c22  src/components/workout-day-card.tsx
9fe50c9e74ef8219c523ed20fb573d7c039147eb21aba25cbb023d57eab4526e  src/components/workout-history.tsx
c4838cc5f0f70deeb00e506af46d5dfc6f30b210db7c904a16aedcab18af0406  src/components/workout-session.tsx
1b43441b273aa21c1e74fefa774d5a7cb50068e5d4c192a8f63b9c95c5580431  src/hooks/use-mobile.ts
c0f8d02077292f025f3aeddc2822831d30d9c4186806233e2dc7b4e60b72a82a  src/hooks/use-toast.ts
e98f6d1c2df9d39035a0cf6dcdbf1af0233e01aff3b1c02a3b5efba5fb79cbf1  src/index.css
828040d839e8f790bb517018e33dfa7bf19dbe6c789d1ac3719cb6e515c2ebd0  src/lib/gym-backup.ts
fef545daba770b1262e3aac1399c3aa62d54720f690dab0a81c841011ba459d5  src/lib/gym-store.ts
0838d81a677e4b9e3e9b4da67f4774e0dbe07c4846950a8945df82cd16b89f05  src/lib/gym-types.ts
e46429536f43f5910f5b2b0c50bb2769b510a4558bb4b5d20a3b0a9091dbf7c3  src/lib/utils.ts
68b2eb15045461a7ff0d2ecf76dcab3c552372c316a21a35b8ff874445e2f1cf  src/main.tsx
63402eb45931ed925cec4f2a9bc8bda714753d3fb9aef48bb09ea05493fe8fa8  src/vite-env.d.ts
3306119c029f629c851610a01b4f9df2fc19f0a72996affd314d78ba069b5523  tests/components/workout-session.aud-01.test.tsx
3c01bb3d0e2b1c94eb52b58b9bc0e6c012caaac22d918195144234bb241cc4bd  tests/components/workout-session.characterization.test.tsx
cacfa0c26bcab012166d12f84ed15f1d3b9dff66d0c66775c37a8ad187a0ffea  tests/components/workout-session.historical-integrity.test.tsx
f448ae1a2e36e7e8306b0146ded0c1fadf35b6ae27a4ca716383afa94bb7d14e  tests/components/workout-session.save-errors.test.tsx
65a77fd439c6891cfe508b317ec3a7bed765755f3ef4891a4d2bf7d1b916cd47  tests/components/workout-session.save-in-flight.test.tsx
521bc183b0f0cec6c1bd7f4ad19a5c4d35c76400564dc462d8c24be60e4df114  tests/fixtures/backup.ts
58cccc3f1adccc6da09c8d9c08b2bef76a3b56308f672b992cce190462a67375  tests/fixtures/workouts.ts
402b42b99e9910ce9430c7867c15d82f8ca2bdf485db795b11ffc75f63fa03db  tests/helpers/backup-database.ts
b02d8ac42e35070e44fa78aedb9d8d95600f28551e27c1e04cb44bf464fb6627  tests/helpers/indexeddb.ts
8f832c65b5ba453ba01a935146587fd4c01d5c82353c0ba373d929b6a983a7a5  tests/integration/gym-backup.test.ts
2346d4474fa843c11f5cecb5c63fb84ae6637dba6e39355c393df20b506b12c8  tests/integration/gym-store.test.ts
3d418bfa1942514aadaa1292c270585a69d3d05a8baa5eba76e64578d10086c8  tests/manual/backup-recovery.browser.ts
b98713fbc2a2064e14f4289615ffaa21705439d5b83682829a05ebe70e6ef92c  tests/manual/backup-recovery.html
ff395827e278f9c8e7a336b711e8a1ee548fdf069efdd8d27df50308aa33ab43  tests/setup.ts
7b0798c12d18b9923405146df07627bac352ebb1c6180115bcd98fc42595facc  tests/smoke.test.tsx
1f2a6b32f544f9494b5c18620260cb4203200dc3e27e62284b553371588d2d06  tsconfig.json
0ff1a59b89025007e80afc61e7035d03a56e855fa46f03519a5642190a22692f  tsconfig.test.json
0aa36494c24614b54d42655ff29954cd7dfa44fee771e3718e935b22ddd9334a  vite.config.ts
0f5b9cf189a6827b35243dde1abf6549252d038a057f248c1fb1aa1280bdbf2e  vitest.config.ts
```

## G3 — GREEN and review assignment

/root ran the identical targeted command in GymTracker, exit 0, 8/8 cases in two files. Input reconciliation against G2 found only the authorized component changed. Its review SHA-256 is `62a9b4cb59ca686120c98398b01688d3edaa24937ea72f22f477e389c4a11e88`. Test inputs stayed frozen. No refactor needed.

Assign one native `engineering_code_reviewer` to inspect the baseline-to-current component and both test paths, including stale callback outcomes, data integrity, Spanish messages and existing in-flight guarantees. Read-only context includes App, store and the current record. The actual native profile was read and its dispatch name verified. Participant ID pending dispatch. No writable paths, controls, mutable resources or subdelegation. Writers suspended during review.

## G4 feedback — edit during save

Native reviewer `/root/save_errors_review` independently reported one MEDIUM finding, zero other findings. Edits after the persisted snapshot could be trapped by switching to refresh-only recovery, and then lost when App closed on callback success. The finding blocks G4. One correction is authorized and is now in progress. Keep edit controls inactive during the latest pending write or history update, re-enable editing after a persistence failure, and preserve SAVE-05's separate write guard. Return the new test path to the same TDD Guide for a single additive RED. Existing G2 cases and original record remain intact.

The same TDD Guide added one case and released ownership. /root ran the same approved targeted npm script filtered to `workout-session.save-errors.test.tsx -t 'pauses editing'`. Exit 1, one attributable failure with two assertions: inputs were enabled during the pending write and original refresh. The case also verified restored editing after a rejected write. Frozen G2 inputs plus the G3 production hash remain the second RED baseline except for the additive test delta. Freeze the new test file at `8e56fb971cd233f5efc3837ffaba3070b7cc0fd90b71fb04dfcc623905976191`. /root accepts the handoff for the one correction.

## G3 correction — GREEN and delta review

The single correction pauses the editor while a write or its follow-up is pending. A write rejection restores editing and keeps the session open. The earlier callback still does not extend the initial write lock. Same targeted command against the two files, exit 0, 9/9. Second RED input comparison shows only production changed, now SHA-256 `f2c01a6de0ac70789aa1df5015ae82668895d1488fff66ebc2061843cd217c1a`. Tests stayed frozen. Reassign the same independent reviewer for the correction delta only, with writers suspended.

## G4 and G5 — verified. G6 pending

The same independent native reviewer inspected only the correction delta and confirmed the MEDIUM resolved, with zero new findings. Both participants finished and released ownership. Writers stayed suspended over each reviewed snapshot. No additional refactor. The single correction was consumed for the resolved edit-loss finding. No retry of HIST-COMPARE or change to AEK.

REAL final regression, approved offline npm invocation from the repository, exit 0, 8/8 files and 88/88 cases. REAL typecheck:tests with the same npm options, exit 0, no diagnostics. Parent contrasted all 96 frozen final executable inputs after the controls and documentary updates. All match the final reviewed snapshot and the frozen tests from the two RED cycles. Git diff --check exit 0. Parent read the new test and record and reviewed the component, prior-test delta and documentation. Git shows exactly six authorized changed paths, empty index and original HEAD on `fix/gt-feat-01-save-errors`. No commit.

| Acceptance | Evidence |
| --- | --- |
| Spanish persistence error, stays open and retains values | Save-errors test with synthetic rejection, no callback or close, both exercises and complete persisted values after retry |
| Confirmed write with failed follow-up has separate message and retry | SAVE-04 and asynchronous save-errors case verify callback-only retry and one persisted log |
| No concurrent writes or overlapping refresh retries | SAVE-01/02/03/05 and asynchronous save-errors case |
| No edits trapped by refresh-only recovery | Additive focused RED then GREEN and independent delta review |
| Existing identity and application regression | Full 88-case suite and strict source/test typecheck |

The controls used synthetic data in jsdom with fresh fake IndexedDB. Real browser reload, PWA offline and quota exhaustion remain outside the verification. Changes to App navigation across unmounted sessions, cross-tab handling, store, schema and broader autosave remain outside this slice. G4 and G5 are satisfied. Explicit human G6 is the next decision and no Git commit is authorized.

## G6 — approved and closed

The Product Owner explicitly approved G6 for the recoverable manual save increment and separately authorized one local commit with the message `fix: handle recoverable workout save errors`. The verified G4/G5 results carry forward. This closure adds documentation only. No tests or reviews were repeated. Git packaging is limited to the six approved paths on `fix/gt-feat-01-save-errors` from `6cff7dab05fe57939f33aeb33400b6396d95e356`. The commit result is reported from Git in the conversation. Push, merge, deployment and a subsequent increment are outside this authorization.
