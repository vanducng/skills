# Changelog

All notable changes to this repo are documented here. Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), versions follow [SemVer](https://semver.org/).

## [1.119.0](https://github.com/vanducng/skills/compare/v1.118.0...v1.119.0) (2026-12-31)


### Features

* **devops:** add service layout guidance for Kubernetes ([#791](https://github.com/vanducng/skills/issues/791)) ([115e25d](https://github.com/vanducng/skills/commit/115e25ddff2ebeb680a78b2efe3fa445a2236408))

## [1.118.0](https://github.com/vanducng/skills/compare/v1.117.0...v1.118.0) (2026-12-28)


### Features

* add architect skill ([d933951](https://github.com/vanducng/skills/commit/d933951ddea54d84752dea5c855e8d286063b0b6))

## [1.117.0](https://github.com/vanducng/skills/compare/v1.116.1...v1.117.0) (2026-12-25)


### Features

* **openrig-workspace:** the planning board look for tracking boards ([#788](https://github.com/vanducng/skills/issues/788)) ([e0a2459](https://github.com/vanducng/skills/commit/e0a24590ed52a4185d69cf116378317916455bae))

## [1.116.1](https://github.com/vanducng/skills/compare/v1.116.0...v1.116.1) (2026-12-25)


### Bug Fixes

* **extract-taste:** use plain dashes in number ranges ([#786](https://github.com/vanducng/skills/issues/786)) ([50b39f5](https://github.com/vanducng/skills/commit/50b39f5f897471e3836287147718759bf2f91eb6))
* **openrig-workspace:** rig-arena writes a seat or an edge only once the rig has it ([#785](https://github.com/vanducng/skills/issues/785)) ([4e97970](https://github.com/vanducng/skills/commit/4e97970b44e7a06abff1866419798ec722aa14d5))

## [1.116.0](https://github.com/vanducng/skills/compare/v1.115.3...v1.116.0) (2026-12-25)


### Features

* **git:** support GitLab merge requests with glab ([#776](https://github.com/vanducng/skills/issues/776)) ([403a327](https://github.com/vanducng/skills/commit/403a327897ae49ac4233648309d5aeb6ebcdea73))


### Bug Fixes

* **hooks:** dual-register Codex events for shared agent hooks ([#773](https://github.com/vanducng/skills/issues/773)) ([f83db61](https://github.com/vanducng/skills/commit/f83db61746cb2e8a6ecee5dd7ee8f441a3430fa8))

## [1.115.3](https://github.com/vanducng/skills/compare/v1.115.2...v1.115.3) (2026-12-25)


### Bug Fixes

* **code-review:** count a review round once, and cluster failed skill calls ([#777](https://github.com/vanducng/skills/issues/777)) ([e421db1](https://github.com/vanducng/skills/commit/e421db105458fadd7e2942c379446fce1cfb9f43))
* **fastreact:** refuse a placeholder JWT secret, and use drawn clips in travel-vlog evals ([#781](https://github.com/vanducng/skills/issues/781)) ([23d6543](https://github.com/vanducng/skills/commit/23d6543d6669d005298c7f29959582afaf23a065))
* **file-browser:** isolate opened files, and check the PR that gh would merge ([#779](https://github.com/vanducng/skills/issues/779)) ([9dd5bec](https://github.com/vanducng/skills/commit/9dd5bec7402e40158c28edaa335feab26bf0f923))
* route asks to the skill that owns them and match commands to live help ([#780](https://github.com/vanducng/skills/issues/780)) ([adad393](https://github.com/vanducng/skills/commit/adad393fa6c774a7906dcff75b2068ee2f205d36))
* **worktree:** keep branch names out of the shell and trust mise configs only when they match ([#778](https://github.com/vanducng/skills/issues/778)) ([b1a17e2](https://github.com/vanducng/skills/commit/b1a17e2d8391d2a73690f4da41fcb2bd86ff086e))

## [1.115.2](https://github.com/vanducng/skills/compare/v1.115.1...v1.115.2) (2026-12-20)


### Bug Fixes

* **openrig-workspace:** ETag a board page by its own file, not its folder ([#769](https://github.com/vanducng/skills/issues/769)) ([fc6a48a](https://github.com/vanducng/skills/commit/fc6a48a12fbffe72b0f43d500bf97a19b15b10dd))

## [1.115.1](https://github.com/vanducng/skills/compare/v1.115.0...v1.115.1) (2026-12-20)


### Bug Fixes

* **astro-airflow:** af discover reuses the astro login instead of creating tokens ([#766](https://github.com/vanducng/skills/issues/766)) ([6c28e9e](https://github.com/vanducng/skills/commit/6c28e9e19d36837338bc516ad9ef069ea6d3e3db))


### Performance Improvements

* **openrig-workspace:** cache pandoc output on render and gzip board pages ([#767](https://github.com/vanducng/skills/issues/767)) ([2a48503](https://github.com/vanducng/skills/commit/2a4850320df1b548dee62149902506ed873f6d11))

## [1.115.0](https://github.com/vanducng/skills/compare/v1.114.0...v1.115.0) (2026-12-20)


### Features

* **openrig-workspace:** send notes while reviewing, and show what is with the seat ([#764](https://github.com/vanducng/skills/issues/764)) ([176eb14](https://github.com/vanducng/skills/commit/176eb14888d4e3e275e675bb75f71d24b9f18cf4))

## [1.114.0](https://github.com/vanducng/skills/compare/v1.113.0...v1.114.0) (2026-12-20)


### Features

* **openrig-workspace:** fold the board rail open to its pages ([#759](https://github.com/vanducng/skills/issues/759)) ([032be7d](https://github.com/vanducng/skills/commit/032be7d9da3fd5cd8e13336978d04b7878aaba04))
* **openrig-workspace:** To do and To decide on Waiting on you, answers that stay, a resizable chat ([#763](https://github.com/vanducng/skills/issues/763)) ([0478de7](https://github.com/vanducng/skills/commit/0478de79ebfc0a650d2d2e3c8945cdc842bfe759))


### Bug Fixes

* **openrig-workspace:** fit all note kinds in the composer and allow editing saved notes ([#761](https://github.com/vanducng/skills/issues/761)) ([c9cc283](https://github.com/vanducng/skills/commit/c9cc2835ba71d1ccee74e590d3ae76b682f16666))
* **openrig-workspace:** keep a sent answer's picks on its question card ([#762](https://github.com/vanducng/skills/issues/762)) ([f6e5f3f](https://github.com/vanducng/skills/commit/f6e5f3ff9311c3d76be56b34c1ebf49d6691f685))

## [1.113.0](https://github.com/vanducng/skills/compare/v1.112.0...v1.113.0) (2026-12-19)


### Features

* **openrig-workspace:** board documents export as Markdown and record where they went ([#754](https://github.com/vanducng/skills/issues/754)) ([30508e9](https://github.com/vanducng/skills/commit/30508e989be947d30eef0bb46971fab8050fff33))
* **openrig-workspace:** board documents read as a book ([1bfc209](https://github.com/vanducng/skills/commit/1bfc20930a06b4009179da0207d731093c488343))
* **openrig-workspace:** export an agreed board document as one guarded HTML file ([#753](https://github.com/vanducng/skills/issues/753)) ([c4f95fe](https://github.com/vanducng/skills/commit/c4f95fead03351de9d83846c13e1b9793aafdf48))
* **openrig-workspace:** resize the board's note box both ways ([#756](https://github.com/vanducng/skills/issues/756)) ([b5088a4](https://github.com/vanducng/skills/commit/b5088a47e3d09eb77563af2196a690b5a035708f))
* vendor upstream impeccable ([#758](https://github.com/vanducng/skills/issues/758)) ([efc7e0e](https://github.com/vanducng/skills/commit/efc7e0e8065bafa6aeccdabb15ecb1a89be328b2))


### Bug Fixes

* **openrig-workspace:** keep the board column full width beside an open sheet and chat ([e1f47bc](https://github.com/vanducng/skills/commit/e1f47bc8117274d4f1de6515e016cb517c10a673))

## [1.112.0](https://github.com/vanducng/skills/compare/v1.111.0...v1.112.0) (2026-12-17)


### Features

* **openrig-workspace:** document headers, statuses and the agreed audit ([#750](https://github.com/vanducng/skills/issues/750)) ([2fb420b](https://github.com/vanducng/skills/commit/2fb420bdc01af250efd8d6cc9c4c910b34a248b5))

## [1.111.0](https://github.com/vanducng/skills/compare/v1.110.0...v1.111.0) (2026-12-17)


### Features

* **openrig-workspace:** notes on document blocks with stable keys ([#745](https://github.com/vanducng/skills/issues/745)) ([8e0fd26](https://github.com/vanducng/skills/commit/8e0fd2609361aa4a7ff1d3d52586f7ff49f6efb0))
* **openrig-workspace:** question cards in board documents ([#748](https://github.com/vanducng/skills/issues/748)) ([8955d48](https://github.com/vanducng/skills/commit/8955d483f1bcbafddcb0a60fbc7609b75fe778dd))
* **openrig-workspace:** render board documents in the board shell with pandoc ([#744](https://github.com/vanducng/skills/issues/744)) ([647c044](https://github.com/vanducng/skills/commit/647c044a98a0d45ec524ea57e67eae48cda407ff))
* **openrig-workspace:** text keys with kept, edited, moved and detached notes ([#746](https://github.com/vanducng/skills/issues/746)) ([dc339b5](https://github.com/vanducng/skills/commit/dc339b5ec4d3c60b482e8272feb3a16245e25d3c))

## [1.110.0](https://github.com/vanducng/skills/compare/v1.109.0...v1.110.0) (2026-12-16)


### Features

* add paper skill ([9e423b0](https://github.com/vanducng/skills/commit/9e423b06a25bcb1ccee7e3ed8bba958a68ab6082))
* **confluence-publish:** add one-command publish and markdown conversion ([5e72577](https://github.com/vanducng/skills/commit/5e72577242064b6ac32f73d2a0529bdd2f303bd5))
* **confluence-publish:** fit reports to the page layout and publish in one command ([9341941](https://github.com/vanducng/skills/commit/93419413860eb9c4201455de90e96f4d09605a05))
* **confluence-publish:** fit tables and figures to the page layout ([784ca58](https://github.com/vanducng/skills/commit/784ca585a894656a62e765ffe9cf3f59fa1509b0))
* **confluence-publish:** let one table or figure break out to wide ([4544fb3](https://github.com/vanducng/skills/commit/4544fb32e9bd7ec3961c68cbb77b01b73c73168a))

## [1.109.0](https://github.com/vanducng/skills/compare/v1.108.0...v1.109.0) (2026-12-13)


### Features

* added reverse-eng skill for morluto/rea ([ccb4c26](https://github.com/vanducng/skills/commit/ccb4c2625db25efc309294a7bc7a1504ccc1f401))


### Bug Fixes

* **reverse-eng:** exit 1 on partial-scan IO errors ([d66cc6f](https://github.com/vanducng/skills/commit/d66cc6fe5457441794fc595c946463f85567700a))

## [1.108.0](https://github.com/vanducng/skills/compare/v1.107.0...v1.108.0) (2026-12-13)


### Features

* add frontend skill unifying Impeccable and UI skills ([81d66e9](https://github.com/vanducng/skills/commit/81d66e9ea99aec7a2493535d8e510e4915ef9c3e))
* add prototype skill ([e794d8d](https://github.com/vanducng/skills/commit/e794d8dd55624da486c675fd57ef85b5f5b73787))
* added frontend skill unifying Impeccable and UI skills ([3136bd7](https://github.com/vanducng/skills/commit/3136bd7f01e3aab9177e2268ae0a2318e43dd415))
* added prototype skill ([3d35415](https://github.com/vanducng/skills/commit/3d354158bec6247cd525f874419da182bf65d6ac))


### Bug Fixes

* **skill-audit:** index plugin-installed skills in the registry scan ([8bcee2a](https://github.com/vanducng/skills/commit/8bcee2ae03904f9b7c0b2694a442e50b15fc0a0b))

## [1.107.0](https://github.com/vanducng/skills/compare/v1.106.0...v1.107.0) (2026-12-12)


### Features

* add architecture-diagrams and track drawio-skill ([b131ddb](https://github.com/vanducng/skills/commit/b131ddb3ecbd096387ed25da81f630f97ffc7850))
* add architecture-diagrams skill ([cf527fd](https://github.com/vanducng/skills/commit/cf527fd5cfd60df6a3b471ea255c749aaa44da9e))
* add drawio-skill from agents365-ai/drawio-skill ([acccc5a](https://github.com/vanducng/skills/commit/acccc5aa2b70859d82cbf8ad782a24487c6a368e))
* **travel-vlog:** CJK fallback font in captions and a per-shot caption gap ([bdf547e](https://github.com/vanducng/skills/commit/bdf547e8c6cd34c8bfd499496ffacc614b5be4cc))
* **travel-vlog:** Insta360 Studio as the 360 base; lens never on card clips; meter and join fill fixes ([a37f871](https://github.com/vanducng/skills/commit/a37f87178bc399124ba914f7f1212681d062e0ab))
* **travel-vlog:** minor_roads card option draws tertiary streets ([da8d826](https://github.com/vanducng/skills/commit/da8d826679b794d7d241bf136287183eb58f055f))
* **travel-vlog:** verify fails a shot that upscales its source past 4/3 ([5b00b06](https://github.com/vanducng/skills/commit/5b00b06b335875708f9c7ffce97f5738ce5b7c26))


### Bug Fixes

* **travel-vlog:** exempt ACTION beats from the 3 s hold ([4a65da1](https://github.com/vanducng/skills/commit/4a65da176bb3d7638e0466daacb03b84d25e4899))
* **travel-vlog:** fail a shot whose out point runs past its source ([2b1ad52](https://github.com/vanducng/skills/commit/2b1ad526ea2f48250c0f1253b0fba479a5333efc))
* **travel-vlog:** match a transcript without a clip key by its file name ([3f9c1cf](https://github.com/vanducng/skills/commit/3f9c1cfe1950d153e8d320df3d6e16b6b79a4f0a))
* **travel-vlog:** query the mail.ru Overpass mirror first and pause between layers ([7d2a864](https://github.com/vanducng/skills/commit/7d2a8641e253b809b6c5d0db860d22af4e0a94db))
* **travel-vlog:** render loudness with one static gain and a limiter ([aeeadfa](https://github.com/vanducng/skills/commit/aeeadfa73fe1b6a48a8d55987f589cd1df923217))
* **travel-vlog:** transcribe clips whose names contain dots ([91f57c5](https://github.com/vanducng/skills/commit/91f57c524a3a31f14ab5c65eb584d3a206b39d09))
* **travel-vlog:** transcribe writes an empty transcript for a clip with no audio ([c5bc1e2](https://github.com/vanducng/skills/commit/c5bc1e24a733d5fadb08f9a70c79cf8419e36ec2))
* **travel-vlog:** verify Overpass TLS with certifi when present ([e64787e](https://github.com/vanducng/skills/commit/e64787ec829b1089b2bba8d3d986363edbce6d73))
* **youtube-upload:** read back a video that sits in two or more playlists ([8e486da](https://github.com/vanducng/skills/commit/8e486dafc138163799fbae2d235eb73b2f315818))

## [1.106.0](https://github.com/vanducng/skills/compare/v1.105.0...v1.106.0) (2026-12-08)


### Features

* **travel-vlog:** de-click the cuts and fill them in sync, verify the join steps ([87fb5e0](https://github.com/vanducng/skills/commit/87fb5e06e8f310e217a071cc6c2ebb70619e3ec7))
* **travel-vlog:** off-camera sound inserts, per-shot sound fade, shot audio padded to length ([01452bf](https://github.com/vanducng/skills/commit/01452bf5ce32e75b9073f0a0b57ecd8ad960ccfe))


### Bug Fixes

* **travel-vlog:** confirm a failing sync reading on the waveform ([ba64982](https://github.com/vanducng/skills/commit/ba6498299a3c8d93dcc45a2c8afcc7cb637aebc6))
* **travel-vlog:** ease the camera sound into and out of a mute ([9058e3c](https://github.com/vanducng/skills/commit/9058e3c4fb242613bd8450a4a35f424312422903))
* **travel-vlog:** end a shot's picture with trim so its padded sound is written ([52c74ac](https://github.com/vanducng/skills/commit/52c74acd43f4517620fe5df5b013aa6158c36320))
* **travel-vlog:** hold a clip's last frame when its shot asks for one more ([8bac518](https://github.com/vanducng/skills/commit/8bac518406c6dc9b445981054d13975ab3307567))
* **travel-vlog:** keep each shot's sound as long as its picture; verify A/V sync ([7afa87f](https://github.com/vanducng/skills/commit/7afa87f24196ebc050c3a2d89c93886e4685c796))
* **travel-vlog:** lay inserts without a music bed; test the insert mix ([3d7ddef](https://github.com/vanducng/skills/commit/3d7ddef38e8a240378d6282405ae796d8d57b4cc))
* **travel-vlog:** let the music bed up before a mute and ease the mute over 0.3 s ([ea063ed](https://github.com/vanducng/skills/commit/ea063ed169d0813585700c9f8e0f04b917cd3f7c))
* **travel-vlog:** no join fill under a slow fade-in; the join check stops when it cannot read the sound ([10407dd](https://github.com/vanducng/skills/commit/10407ddca43ad4aa41d8bb3728efe85c883088fa))
* **travel-vlog:** play the first decodable audio stream and start each shot's sound at zero ([6d5790c](https://github.com/vanducng/skills/commit/6d5790c085ff252575d2bc558f14916d5c6accb3))
* **travel-vlog:** read the decodable audio stream in every source extraction; fail loudly when ffmpeg -decoders fails ([c1ec41f](https://github.com/vanducng/skills/commit/c1ec41f55f998bbed158f046e6954d62ae7a93ff))
* **travel-vlog:** start every shot on its first frame ([4b1f873](https://github.com/vanducng/skills/commit/4b1f873f10684de05e24f5fa069acf51f2c004e0))
* **travel-vlog:** write 29.97 films at 30000/1001 ([c8ed66a](https://github.com/vanducng/skills/commit/c8ed66add3eafa99abbec9107423dfea31cf3584))

## [1.105.0](https://github.com/vanducng/skills/compare/v1.104.0...v1.105.0) (2026-12-07)


### Features

* **diagram-design:** fetch and inline the official AWS Architecture Icons ([de1c8a0](https://github.com/vanducng/skills/commit/de1c8a077a9fa02761edc69f54f4b64d0db6f646))


### Bug Fixes

* **travel-vlog:** keep the last frame of a captioned shot ([d42b615](https://github.com/vanducng/skills/commit/d42b6156aa6a30a6b81391f8931235ff8effae2c))

## [1.104.0](https://github.com/vanducng/skills/compare/v1.103.0...v1.104.0) (2026-12-07)


### Features

* add gitops skills from fluxcd/agent-skills ([ecbf0b3](https://github.com/vanducng/skills/commit/ecbf0b3c3e36868d730aac01f4a71b0bbbf2505e))
* add gitops skills from fluxcd/agent-skills ([5e1da83](https://github.com/vanducng/skills/commit/5e1da83b49c061a87c3f8ca0a66b6ef066821f5b))


### Bug Fixes

* **jira:** show the one-pipe Area | Task title with an imperative verb ([fbe0c60](https://github.com/vanducng/skills/commit/fbe0c606e8865463b242a1462a44550c31e72d37))
* **scripts:** accept the username placeholder in the home path check ([8b99167](https://github.com/vanducng/skills/commit/8b99167201af207536d3c5ec655d223ae8ebffdd))
* **travel-vlog:** a thin shoreline on a filled sea and thinner rivers on wide cards ([500f490](https://github.com/vanducng/skills/commit/500f490c55eb8307a62622ec81e7bcdd8f80f345))
* **travel-vlog:** a thin shoreline on a filled sea and thinner rivers on wide cards ([2ca35e7](https://github.com/vanducng/skills/commit/2ca35e7426c9ba7247f1f17bd787a428c4388dbe))
* **travel-vlog:** a thin shoreline on a filled sea and thinner rivers on wide cards ([89a782c](https://github.com/vanducng/skills/commit/89a782c38ae6f51630233e2a509dd7057abcd43e))
* **travel-vlog:** draw a map card when Overpass returns null points ([500f490](https://github.com/vanducng/skills/commit/500f490c55eb8307a62622ec81e7bcdd8f80f345))
* **travel-vlog:** draw a map card when Overpass returns null points ([2ca35e7](https://github.com/vanducng/skills/commit/2ca35e7426c9ba7247f1f17bd787a428c4388dbe))
* **travel-vlog:** draw a map card when Overpass returns null points ([89a782c](https://github.com/vanducng/skills/commit/89a782c38ae6f51630233e2a509dd7057abcd43e))

## [1.103.0](https://github.com/vanducng/skills/compare/v1.102.0...v1.103.0) (2026-12-02)


### Features

* **cook:** fold tdd's boundary-mock and fail-first rules into --tdd ([81505b5](https://github.com/vanducng/skills/commit/81505b55330471e5604638a4bc44a194950eba6a))
* **jira:** write ticket summaries to the project title convention ([#697](https://github.com/vanducng/skills/issues/697)) ([2db13b4](https://github.com/vanducng/skills/commit/2db13b49b1d59ace0252399b60d33d09863dfa49))
* **session-handoff:** handoff note for a fresh session, adapted from mattpocock/skills ([f7de871](https://github.com/vanducng/skills/commit/f7de871ca718ec32ff4fadc1dabd32d48535dc5e))
* **travel-vlog:** captions may run to two lines ([a9abc92](https://github.com/vanducng/skills/commit/a9abc923b7bbfb6fba3f55152e6d77194d254f74))
* **travel-vlog:** close on a complete ending, music aligned to its outro ([2087847](https://github.com/vanducng/skills/commit/2087847bf126d0a9bcfd6bb2ad7f55c43c84f736))
* **travel-vlog:** draw map cards from OpenStreetMap with a checked pin ([1f29ddd](https://github.com/vanducng/skills/commit/1f29ddd0b115460ffee78e1980d487605d65d81b))
* **travel-vlog:** find moments by sound, voice, smiles and action, paired cause to reaction ([27db964](https://github.com/vanducng/skills/commit/27db9648c3c258965c4ffef22adaf7ceee6f6124))
* **travel-vlog:** hand level reading for shots gravity cannot measure, transcript voices for the music bed ([d3255e9](https://github.com/vanducng/skills/commit/d3255e90e04a8dc74858ca8dc6ec41788ee8f66e))
* **travel-vlog:** hand level reading for shots gravity cannot measure, transcript voices for the music bed ([ddd6e46](https://github.com/vanducng/skills/commit/ddd6e46021df137d5be497456ece6139fab52899))
* **travel-vlog:** hand level reading for shots gravity cannot measure, transcript voices for the music bed ([4523e5d](https://github.com/vanducng/skills/commit/4523e5d0265231d52e0e36699b774fa811693180))
* **travel-vlog:** hand level reading for shots gravity cannot measure, transcript voices for the music bed ([2fda912](https://github.com/vanducng/skills/commit/2fda91233f4afbbf28af91b4ff4c75ee38c88b6d))
* **travel-vlog:** hand level reading for shots gravity cannot measure, transcript voices for the music bed ([af5aca0](https://github.com/vanducng/skills/commit/af5aca09dd19fb0d9ed4d848c1d671a4b92497f1))
* **travel-vlog:** hand level reading for shots gravity cannot measure, transcript voices for the music bed ([95af62f](https://github.com/vanducng/skills/commit/95af62f1e395919eabb740c7cce4b2fda9966785))
* **travel-vlog:** hand level reading for shots gravity cannot measure, transcript voices for the music bed ([c0c4b56](https://github.com/vanducng/skills/commit/c0c4b568c954387355fa07ac2a9d7ed53a3e9882))
* **travel-vlog:** moments, card and ending in vlog.py, verify and the rules ([c1593cb](https://github.com/vanducng/skills/commit/c1593cbf1eee19483af469adfd05dd298735854b))
* **travel-vlog:** render refuses a nearly full temp or output disk ([5242a4f](https://github.com/vanducng/skills/commit/5242a4feb0bfcf55097116f2fd749a9b094152e2))


### Bug Fixes

* **cook:** --tdd row scopes red-first to new behaviour ([8635c2e](https://github.com/vanducng/skills/commit/8635c2e392bc55bee92779f650c5a8b8890f3509))
* **cook:** fail-first is for new behaviour; a --tdd refactor pins current behaviour ([2672006](https://github.com/vanducng/skills/commit/2672006758aaf60994de56ddd516c0faea6c8458))
* **plan:** a split the user asked for needs no second ask ([0c96fb0](https://github.com/vanducng/skills/commit/0c96fb07b2e43a020d4e7d9b84f2cb6b9e6c70f4))
* **travel-vlog:** a starred moment needs a reaction, not motion alone ([66fb664](https://github.com/vanducng/skills/commit/66fb664e76be022c7a1e1dd691ff59bf8be515f2))
* **travel-vlog:** join every part in one colour range so cards are not dimmed ([b7649e5](https://github.com/vanducng/skills/commit/b7649e5a2b8e762fe14874a4b9973034fc1fbdcb))
* **travel-vlog:** map card labels stay off the panel and the pin search retries the bare name ([bc3f594](https://github.com/vanducng/skills/commit/bc3f5944ea548f8b8f4a484c703465d59e865a1f))
* **travel-vlog:** map card labels: halos, the main river only, no collisions ([d81e739](https://github.com/vanducng/skills/commit/d81e739e19200d81b6f37d455ef367b79c117e70))
* **travel-vlog:** map card look: style fonts, opaque panel, city and river labels, attribution clear of the watermark ([33e9910](https://github.com/vanducng/skills/commit/33e99106018e3cac6d31b470b837493521a46c71))
* **travel-vlog:** map cards draw canals quietly and skip generic place names ([36e5cfb](https://github.com/vanducng/skills/commit/36e5cfbb431e83941d44033a202ae30721030a04))
* **travel-vlog:** map cards draw ponds and basins quietly ([69eef05](https://github.com/vanducng/skills/commit/69eef058cc5502b4167db65061036b0dcbb4bf7a))
* **travel-vlog:** map cards fill the sea and keep labels off the pin ([96783ae](https://github.com/vanducng/skills/commit/96783ae949e710a84e808d348d6a6d324a7956cd))
* **travel-vlog:** map cards skip tunnels and show parks and woods ([2096b87](https://github.com/vanducng/skills/commit/2096b8796cb6ec5b44aaa9dea68f99fe0f689194))
* **travel-vlog:** no minimum length by default in verify ([d3255e9](https://github.com/vanducng/skills/commit/d3255e90e04a8dc74858ca8dc6ec41788ee8f66e))
* **travel-vlog:** no minimum length by default in verify ([ddd6e46](https://github.com/vanducng/skills/commit/ddd6e46021df137d5be497456ece6139fab52899))
* **travel-vlog:** no minimum length by default in verify ([4523e5d](https://github.com/vanducng/skills/commit/4523e5d0265231d52e0e36699b774fa811693180))
* **travel-vlog:** no minimum length by default in verify ([2fda912](https://github.com/vanducng/skills/commit/2fda91233f4afbbf28af91b4ff4c75ee38c88b6d))
* **travel-vlog:** no minimum length by default in verify ([af5aca0](https://github.com/vanducng/skills/commit/af5aca09dd19fb0d9ed4d848c1d671a4b92497f1))
* **travel-vlog:** no minimum length by default in verify ([95af62f](https://github.com/vanducng/skills/commit/95af62f1e395919eabb740c7cce4b2fda9966785))
* **travel-vlog:** no minimum length by default in verify ([c0c4b56](https://github.com/vanducng/skills/commit/c0c4b568c954387355fa07ac2a9d7ed53a3e9882))
* **travel-vlog:** refuse a tool's number as a hand level reading ([d3255e9](https://github.com/vanducng/skills/commit/d3255e90e04a8dc74858ca8dc6ec41788ee8f66e))
* **travel-vlog:** refuse a tool's number as a hand level reading ([ddd6e46](https://github.com/vanducng/skills/commit/ddd6e46021df137d5be497456ece6139fab52899))
* **travel-vlog:** refuse a tool's number as a hand level reading ([4523e5d](https://github.com/vanducng/skills/commit/4523e5d0265231d52e0e36699b774fa811693180))
* **travel-vlog:** refuse a tool's number as a hand level reading ([2fda912](https://github.com/vanducng/skills/commit/2fda91233f4afbbf28af91b4ff4c75ee38c88b6d))
* **travel-vlog:** refuse a tool's number as a hand level reading ([af5aca0](https://github.com/vanducng/skills/commit/af5aca09dd19fb0d9ed4d848c1d671a4b92497f1))
* **travel-vlog:** refuse a tool's number as a hand level reading ([95af62f](https://github.com/vanducng/skills/commit/95af62f1e395919eabb740c7cce4b2fda9966785))
* **travel-vlog:** refuse a tool's number as a hand level reading ([c0c4b56](https://github.com/vanducng/skills/commit/c0c4b568c954387355fa07ac2a9d7ed53a3e9882))

## [1.102.0](https://github.com/vanducng/skills/compare/v1.101.0...v1.102.0) (2026-11-29)


### Features

* **travel-vlog:** level, music bed and a 9/10 reviewer score in verify ([b3536c6](https://github.com/vanducng/skills/commit/b3536c643b1c814af4e5cb15aa7db4981d2055df))
* **travel-vlog:** level, music bed and a 9/10 reviewer score in verify ([5caa1da](https://github.com/vanducng/skills/commit/5caa1da2c5519a0ddf33273d6f16dbb2133dec9f))
* **travel-vlog:** level, music bed and a 9/10 reviewer score in verify ([abc64fe](https://github.com/vanducng/skills/commit/abc64fe4f58727d928fbdc179595a8966d530717))
* **travel-vlog:** level, music bed and a 9/10 reviewer score in verify ([bc41b66](https://github.com/vanducng/skills/commit/bc41b6679eeb96cce0a0814342cdff12648bd258))
* **travel-vlog:** level, music bed and a 9/10 reviewer score in verify ([aa31913](https://github.com/vanducng/skills/commit/aa31913509536d7e7ec25f6a243bfc286d4373f8))
* **travel-vlog:** verify fails a move that runs past the picture ([b3536c6](https://github.com/vanducng/skills/commit/b3536c643b1c814af4e5cb15aa7db4981d2055df))
* **travel-vlog:** verify fails a move that runs past the picture ([5caa1da](https://github.com/vanducng/skills/commit/5caa1da2c5519a0ddf33273d6f16dbb2133dec9f))
* **travel-vlog:** verify fails a move that runs past the picture ([abc64fe](https://github.com/vanducng/skills/commit/abc64fe4f58727d928fbdc179595a8966d530717))
* **travel-vlog:** verify fails a move that runs past the picture ([bc41b66](https://github.com/vanducng/skills/commit/bc41b6679eeb96cce0a0814342cdff12648bd258))
* **travel-vlog:** verify fails a move that runs past the picture ([aa31913](https://github.com/vanducng/skills/commit/aa31913509536d7e7ec25f6a243bfc286d4373f8))

## [1.101.0](https://github.com/vanducng/skills/compare/v1.100.0...v1.101.0) (2026-11-29)


### Features

* **travel-vlog:** a place subject for streets and crowds ([faf75dc](https://github.com/vanducng/skills/commit/faf75dc430b9295c6d54d20eac62e4e8d3575357))
* **travel-vlog:** a place subject for streets and crowds ([dfd5c51](https://github.com/vanducng/skills/commit/dfd5c51c18d210cdff7b9ee274a69bc586a8e20e))
* **travel-vlog:** a place subject for streets and crowds ([ccb3bdc](https://github.com/vanducng/skills/commit/ccb3bdcd5a09d76582a0f0376fafde7b7cbb82bc))
* **travel-vlog:** a place subject for streets and crowds ([5f687d3](https://github.com/vanducng/skills/commit/5f687d3c9dd17593461876fb68e64bd6d817c941))
* **travel-vlog:** a place subject for streets and crowds ([ac354ef](https://github.com/vanducng/skills/commit/ac354ef546892ff199837443cf9fe59882914fc0))
* **travel-vlog:** fail a cut subject or a sign held too short to read, and add a fit command ([55eb410](https://github.com/vanducng/skills/commit/55eb410958a57ce1eac05df867640eb9da1eb32b))
* **travel-vlog:** fail a cut subject or a sign held too short to read, and add a fit command ([f3d7710](https://github.com/vanducng/skills/commit/f3d7710c18de69c27e99068717a850d943f2baaa))
* **travel-vlog:** fail a cut subject or a sign held too short to read, and add a fit command ([2598790](https://github.com/vanducng/skills/commit/25987907ab3b85b275f19aa1eaeb8ddf79e7f3c0))
* **travel-vlog:** fail a cut subject or a sign held too short to read, and add a fit command ([de0e4cf](https://github.com/vanducng/skills/commit/de0e4cf212e10dcdcd45013c65df6f2fdc0ade33))
* **travel-vlog:** fail a cut subject or a sign held too short to read, and add a fit command ([5e649e5](https://github.com/vanducng/skills/commit/5e649e55aaf340ad5cf9d596afc3ce9c04c93bee))
* **travel-vlog:** fail a cut subject or a sign held too short to read, and add a fit command ([657e55e](https://github.com/vanducng/skills/commit/657e55e4de8141cb7076d66aa62d7d306ba60c0a))
* **travel-vlog:** fail a cut subject or a sign held too short to read, and add a fit command ([e906542](https://github.com/vanducng/skills/commit/e90654260515e56c371a5877a310c3d7e0341a7f))
* **travel-vlog:** measure camera shake with a RANSAC fit of the background ([68dadd5](https://github.com/vanducng/skills/commit/68dadd532c761a6cc96448dbf58b0f29dabd8443))
* **travel-vlog:** measure camera shake with a RANSAC fit of the background ([9c20f5e](https://github.com/vanducng/skills/commit/9c20f5ef392bc0562c8e667130b91ddce2548d14))
* **travel-vlog:** measure camera shake with a RANSAC fit of the background ([b5c3392](https://github.com/vanducng/skills/commit/b5c3392e7203950c6645e24aab87e42dedbd8ee2))
* **travel-vlog:** record a checked edge instead of recutting ([faf75dc](https://github.com/vanducng/skills/commit/faf75dc430b9295c6d54d20eac62e4e8d3575357))
* **travel-vlog:** record a checked edge instead of recutting ([dfd5c51](https://github.com/vanducng/skills/commit/dfd5c51c18d210cdff7b9ee274a69bc586a8e20e))
* **travel-vlog:** record a checked edge instead of recutting ([ccb3bdc](https://github.com/vanducng/skills/commit/ccb3bdcd5a09d76582a0f0376fafde7b7cbb82bc))
* **travel-vlog:** record a checked edge instead of recutting ([5f687d3](https://github.com/vanducng/skills/commit/5f687d3c9dd17593461876fb68e64bd6d817c941))
* **travel-vlog:** record a checked edge instead of recutting ([ac354ef](https://github.com/vanducng/skills/commit/ac354ef546892ff199837443cf9fe59882914fc0))
* **travel-vlog:** stitch the lens join with a flow-aligned blend (view.stitch) ([55eb410](https://github.com/vanducng/skills/commit/55eb410958a57ce1eac05df867640eb9da1eb32b))
* **travel-vlog:** stitch the lens join with a flow-aligned blend (view.stitch) ([f3d7710](https://github.com/vanducng/skills/commit/f3d7710c18de69c27e99068717a850d943f2baaa))
* **travel-vlog:** stitch the lens join with a flow-aligned blend (view.stitch) ([2598790](https://github.com/vanducng/skills/commit/25987907ab3b85b275f19aa1eaeb8ddf79e7f3c0))
* **travel-vlog:** stitch the lens join with a flow-aligned blend (view.stitch) ([de0e4cf](https://github.com/vanducng/skills/commit/de0e4cf212e10dcdcd45013c65df6f2fdc0ade33))
* **travel-vlog:** stitch the lens join with a flow-aligned blend (view.stitch) ([5e649e5](https://github.com/vanducng/skills/commit/5e649e55aaf340ad5cf9d596afc3ce9c04c93bee))
* **travel-vlog:** stitch the lens join with a flow-aligned blend (view.stitch) ([657e55e](https://github.com/vanducng/skills/commit/657e55e4de8141cb7076d66aa62d7d306ba60c0a))
* **travel-vlog:** stitch the lens join with a flow-aligned blend (view.stitch) ([e906542](https://github.com/vanducng/skills/commit/e90654260515e56c371a5877a310c3d7e0341a7f))
* **travel-vlog:** verify fails a shaky shot and a shot under 3 s ([68dadd5](https://github.com/vanducng/skills/commit/68dadd532c761a6cc96448dbf58b0f29dabd8443))
* **travel-vlog:** verify fails a shaky shot and a shot under 3 s ([9c20f5e](https://github.com/vanducng/skills/commit/9c20f5ef392bc0562c8e667130b91ddce2548d14))
* **travel-vlog:** verify fails a shaky shot and a shot under 3 s ([b5c3392](https://github.com/vanducng/skills/commit/b5c3392e7203950c6645e24aab87e42dedbd8ee2))


### Bug Fixes

* **travel-vlog:** refuse a 360 view that holds the lens join ([55eb410](https://github.com/vanducng/skills/commit/55eb410958a57ce1eac05df867640eb9da1eb32b))
* **travel-vlog:** refuse a 360 view that holds the lens join ([f3d7710](https://github.com/vanducng/skills/commit/f3d7710c18de69c27e99068717a850d943f2baaa))
* **travel-vlog:** refuse a 360 view that holds the lens join ([2598790](https://github.com/vanducng/skills/commit/25987907ab3b85b275f19aa1eaeb8ddf79e7f3c0))
* **travel-vlog:** refuse a 360 view that holds the lens join ([de0e4cf](https://github.com/vanducng/skills/commit/de0e4cf212e10dcdcd45013c65df6f2fdc0ade33))
* **travel-vlog:** refuse a 360 view that holds the lens join ([5e649e5](https://github.com/vanducng/skills/commit/5e649e55aaf340ad5cf9d596afc3ce9c04c93bee))
* **travel-vlog:** refuse a 360 view that holds the lens join ([657e55e](https://github.com/vanducng/skills/commit/657e55e4de8141cb7076d66aa62d7d306ba60c0a))
* **travel-vlog:** refuse a 360 view that holds the lens join ([e906542](https://github.com/vanducng/skills/commit/e90654260515e56c371a5877a310c3d7e0341a7f))
* **travel-vlog:** turn a still by its EXIF orientation ([55eb410](https://github.com/vanducng/skills/commit/55eb410958a57ce1eac05df867640eb9da1eb32b))
* **travel-vlog:** turn a still by its EXIF orientation ([f3d7710](https://github.com/vanducng/skills/commit/f3d7710c18de69c27e99068717a850d943f2baaa))
* **travel-vlog:** turn a still by its EXIF orientation ([2598790](https://github.com/vanducng/skills/commit/25987907ab3b85b275f19aa1eaeb8ddf79e7f3c0))
* **travel-vlog:** turn a still by its EXIF orientation ([de0e4cf](https://github.com/vanducng/skills/commit/de0e4cf212e10dcdcd45013c65df6f2fdc0ade33))
* **travel-vlog:** turn a still by its EXIF orientation ([5e649e5](https://github.com/vanducng/skills/commit/5e649e55aaf340ad5cf9d596afc3ce9c04c93bee))
* **travel-vlog:** turn a still by its EXIF orientation ([657e55e](https://github.com/vanducng/skills/commit/657e55e4de8141cb7076d66aa62d7d306ba60c0a))
* **travel-vlog:** turn a still by its EXIF orientation ([e906542](https://github.com/vanducng/skills/commit/e90654260515e56c371a5877a310c3d7e0341a7f))

## [1.100.0](https://github.com/vanducng/skills/compare/v1.99.0...v1.100.0) (2026-11-27)


### Features

* **travel-vlog:** caption boxes and card limits from the style block ([029a53c](https://github.com/vanducng/skills/commit/029a53c6d0ad1349451b97d07caf4d18ff9922fa))
* **travel-vlog:** optional shade behind place titles ([029a53c](https://github.com/vanducng/skills/commit/029a53c6d0ad1349451b97d07caf4d18ff9922fa))
* **travel-vlog:** point the view at the people of the story and fail empty views ([029a53c](https://github.com/vanducng/skills/commit/029a53c6d0ad1349451b97d07caf4d18ff9922fa))
* **travel-vlog:** turn a day of 360 and action-camera footage into 3-6 min topic videos ([74cc198](https://github.com/vanducng/skills/commit/74cc198fc06aa5cbe43189d09307a96ed8085128))
* **youtube-upload:** set Private or Unlisted on a finished video ([982ece7](https://github.com/vanducng/skills/commit/982ece7cec632d9268bb1fa4ef02de4b3e6bbb15))
* **youtube-upload:** upload and finish a video on YouTube through Aside, Private by default ([673d0be](https://github.com/vanducng/skills/commit/673d0be1f29d50a908c7bf58bf469a54e6611a11))


### Bug Fixes

* **gog:** hand the person a sourced command and check for read-only scopes before writes ([#673](https://github.com/vanducng/skills/issues/673)) ([a3f891d](https://github.com/vanducng/skills/commit/a3f891d010c2eea95431d4966336a46697c1d296))
* **travel-vlog:** evals read a card's dur in every documented form ([0afb77b](https://github.com/vanducng/skills/commit/0afb77baeb2edbdc74ed911c8b10216f6160350d))
* **travel-vlog:** mix the audio in its own pass so music plays under cards ([029a53c](https://github.com/vanducng/skills/commit/029a53c6d0ad1349451b97d07caf4d18ff9922fa))
* **travel-vlog:** time cards the same way everywhere in the evals ([ebd6e15](https://github.com/vanducng/skills/commit/ebd6e15f3b9fbb719d46b8ada95b34cc625714aa))
* **travel-vlog:** years and times stay audible; transcripts found in the index folder ([029a53c](https://github.com/vanducng/skills/commit/029a53c6d0ad1349451b97d07caf4d18ff9922fa))
* **youtube-upload:** a negation cancels 'public' only across filler words ([d91bbce](https://github.com/vanducng/skills/commit/d91bbce583be6c18524c1205598daac85535e18e))
* **youtube-upload:** broad public check, clean up on every staging failure ([b184d0e](https://github.com/vanducng/skills/commit/b184d0e70744eff8399d821ff897d2b48fd0958f))
* **youtube-upload:** edit a fresh upload once more when it stays a draft ([a1d2614](https://github.com/vanducng/skills/commit/a1d26140ca5b6f7f28e16a81846546495d85602c))
* **youtube-upload:** find the Aside session folder safely and report failures honestly ([ee3f325](https://github.com/vanducng/skills/commit/ee3f325260e59779db83d74b1bdb844989031b8b))
* **youtube-upload:** judge each 'public' alone in the eval claim check ([13ea6a7](https://github.com/vanducng/skills/commit/13ea6a74425451a1a95d038698cbee2b35a7c8f8))
* **youtube-upload:** negation only near the word, keep the Aside log on failure ([a400def](https://github.com/vanducng/skills/commit/a400defeff17a389a8ac52db3d71340a994adee5))
* **youtube-upload:** pick the run's own session folder and check the read-back ([982ece7](https://github.com/vanducng/skills/commit/982ece7cec632d9268bb1fa4ef02de4b3e6bbb15))
* **youtube-upload:** retry only a draft read-back, document YT_RETRY_WAIT ([bc9f5a6](https://github.com/vanducng/skills/commit/bc9f5a69d36fa5590e38838cb16d1f82db764042))
* **youtube-upload:** wait for Upload complete before closing the tab ([982ece7](https://github.com/vanducng/skills/commit/982ece7cec632d9268bb1fa4ef02de4b3e6bbb15))

## [1.99.0](https://github.com/vanducng/skills/compare/v1.98.0...v1.99.0) (2026-11-23)


### Features

* **grok-bot:** bot-side skills with evals, install through the chat ([#671](https://github.com/vanducng/skills/issues/671)) ([0754b2f](https://github.com/vanducng/skills/commit/0754b2f8416bbfcff965ca551dd0ff503bd1282a))

## [1.98.0](https://github.com/vanducng/skills/compare/v1.97.0...v1.98.0) (2026-11-22)


### Features

* **grok-bot:** message a Grok Bot bot from a shell ([#668](https://github.com/vanducng/skills/issues/668)) ([113e8a6](https://github.com/vanducng/skills/commit/113e8a64b9f72180fd7ce660aebfde785b8643e2))

## [1.97.0](https://github.com/vanducng/skills/compare/v1.96.0...v1.97.0) (2026-11-22)


### Features

* **openrig-workspace:** org seats replace the conductor rig ([#663](https://github.com/vanducng/skills/issues/663)) ([237b6a3](https://github.com/vanducng/skills/commit/237b6a32a2c178d777c198d0b505044c32bbe61d))

## [1.96.0](https://github.com/vanducng/skills/compare/v1.95.0...v1.96.0) (2026-11-22)


### Features

* **grok-bot:** write for a person in Grok Bot and teach its bots OpenRig ([#664](https://github.com/vanducng/skills/issues/664)) ([03df72b](https://github.com/vanducng/skills/commit/03df72b1b4ab139682cbb94556fbab5731b02d87))

## [1.95.0](https://github.com/vanducng/skills/compare/v1.94.0...v1.95.0) (2026-11-22)


### Features

* **simplify:** non-author comment pass, suppression audit and --comments mode ([#661](https://github.com/vanducng/skills/issues/661)) ([2e6c0ce](https://github.com/vanducng/skills/commit/2e6c0ce4f804534766b316a4043864455744a034))

## [1.94.0](https://github.com/vanducng/skills/compare/v1.93.0...v1.94.0) (2026-11-22)


### Features

* add computer-use skill for desktop GUI control on macOS and Ubuntu ([#660](https://github.com/vanducng/skills/issues/660)) ([f767d68](https://github.com/vanducng/skills/commit/f767d68f1d5a9f4fe9afa74735aa67a1b3d522a7))
* **confluence-publish:** publish local HTML reports to Confluence through twg ([#658](https://github.com/vanducng/skills/issues/658)) ([9a1c335](https://github.com/vanducng/skills/commit/9a1c3359af223544e1c2d0924a63d65d9deca43e))

## [1.93.0](https://github.com/vanducng/skills/compare/v1.92.1...v1.93.0) (2026-11-16)


### Features

* add rpass skill for RPass notes through Aside ([#656](https://github.com/vanducng/skills/issues/656)) ([62924c1](https://github.com/vanducng/skills/commit/62924c13a9d9469f3a5de80da4a9463b2f57c52c))


### Bug Fixes

* **mac-resource-triage:** rank memory by footprint, not RSS ([#653](https://github.com/vanducng/skills/issues/653)) ([af18fe1](https://github.com/vanducng/skills/commit/af18fe1392a9ead2e70e191ff174e0f0a8ae4b1e))
* **openrig-workspace:** sign in a board viewer on its own machine ([#655](https://github.com/vanducng/skills/issues/655)) ([2384223](https://github.com/vanducng/skills/commit/23842234fb5530186ca7bac7558f2b14d9a3fc20))

## [1.92.1](https://github.com/vanducng/skills/compare/v1.92.0...v1.92.1) (2026-11-16)


### Bug Fixes

* **devlog:** scrub passes a host spelled like an allowed org's public name ([#650](https://github.com/vanducng/skills/issues/650)) ([18d97eb](https://github.com/vanducng/skills/commit/18d97ebc1bf3b89583d1704bf63555a429bb038e))

## [1.92.0](https://github.com/vanducng/skills/compare/v1.91.0...v1.92.0) (2026-11-15)


### Features

* **simplify:** a kill-or-keep comment pass; review and ship catch stale comments ([#648](https://github.com/vanducng/skills/issues/648)) ([7e11129](https://github.com/vanducng/skills/commit/7e1112930f9536efc3e6d84cd774e33fe3ca35e2))

## [1.91.0](https://github.com/vanducng/skills/compare/v1.90.0...v1.91.0) (2026-11-15)


### Features

* **shape:** design it twice and a red-flag screen in --options ([#646](https://github.com/vanducng/skills/issues/646)) ([fcb279e](https://github.com/vanducng/skills/commit/fcb279e19bc9dcf27522b51978633d2a41a4da4b))

## [1.90.0](https://github.com/vanducng/skills/compare/v1.89.0...v1.90.0) (2026-11-15)


### Features

* **show-me:** render Mermaid and bar charts as text in terminal chats ([#643](https://github.com/vanducng/skills/issues/643)) ([c1de752](https://github.com/vanducng/skills/commit/c1de7524ee80a58097ffb545426e4c1ddc0aee85))

## [1.89.0](https://github.com/vanducng/skills/compare/v1.88.1...v1.89.0) (2026-11-13)


### Features

* **skills:** track modern-web-guidance from GoogleChrome ([#639](https://github.com/vanducng/skills/issues/639)) ([28b8983](https://github.com/vanducng/skills/commit/28b8983dac8c449308a4bb2c2c25205c33724b35))

## [1.88.1](https://github.com/vanducng/skills/compare/v1.88.0...v1.88.1) (2026-11-12)


### Bug Fixes

* **openrig-workspace:** quota overflow goes to the routing fallback, not grok ([#637](https://github.com/vanducng/skills/issues/637)) ([23147a8](https://github.com/vanducng/skills/commit/23147a852e563ff45272333a2975414ec69bf943))

## [1.88.0](https://github.com/vanducng/skills/compare/v1.87.3...v1.88.0) (2026-11-12)


### Features

* **openrig-workspace:** board.cjs audit checks a board is kept ([#634](https://github.com/vanducng/skills/issues/634)) ([87f7d27](https://github.com/vanducng/skills/commit/87f7d2733c77aa3554342368c0b8c57548ffc0df))

## [1.87.3](https://github.com/vanducng/skills/compare/v1.87.2...v1.87.3) (2026-11-11)


### Bug Fixes

* **code-review:** name grok as the non-Claude reviewer family ([#632](https://github.com/vanducng/skills/issues/632)) ([bf5c4ec](https://github.com/vanducng/skills/commit/bf5c4ec212a782d17b9246f8d6d459f437da5cef))

## [1.87.2](https://github.com/vanducng/skills/compare/v1.87.1...v1.87.2) (2026-11-11)


### Bug Fixes

* **bi-dash:** eval 01 accepts a decision asked as 'what would they do' ([#627](https://github.com/vanducng/skills/issues/627)) ([7ab1a21](https://github.com/vanducng/skills/commit/7ab1a2109726ebaeb1375cd992129492f2625047))

## [1.87.1](https://github.com/vanducng/skills/compare/v1.87.0...v1.87.1) (2026-11-11)


### Bug Fixes

* **openrig-workspace:** new slices get proofPolicy judges from the rig ([#628](https://github.com/vanducng/skills/issues/628)) ([9b7879d](https://github.com/vanducng/skills/commit/9b7879d2d7201efef698a8ec4b9ddbd2f0de1c88))

## [1.87.0](https://github.com/vanducng/skills/compare/v1.86.1...v1.87.0) (2026-11-11)


### Features

* **bi-dash:** a tool-neutral BI dashboard skill, evals first ([#623](https://github.com/vanducng/skills/issues/623)) ([35bd4cc](https://github.com/vanducng/skills/commit/35bd4cc6644a691f24bfc204f61dff5a313398f0))

## [1.86.1](https://github.com/vanducng/skills/compare/v1.86.0...v1.86.1) (2026-11-11)


### Bug Fixes

* **ship:** no test command for repo-config diffs, and --run never installs ([#624](https://github.com/vanducng/skills/issues/624)) ([6058384](https://github.com/vanducng/skills/commit/6058384dc16f18145aeab147b0cc7af3f768ffea))

## [1.86.0](https://github.com/vanducng/skills/compare/v1.85.0...v1.86.0) (2026-11-10)


### Features

* **devlog:** the scrub runs the shared private-name scan ([#620](https://github.com/vanducng/skills/issues/620)) ([896f9ee](https://github.com/vanducng/skills/commit/896f9ee8c6851cff631e4a44851ebca6fea95f2a))
* **devlog:** week mode reads the workspace records, and a scrub gate guards every draft ([#607](https://github.com/vanducng/skills/issues/607)) ([d6fc96a](https://github.com/vanducng/skills/commit/d6fc96a07c079d96abfc956a9cc45eee4718a5b2))

## [1.85.0](https://github.com/vanducng/skills/compare/v1.84.0...v1.85.0) (2026-11-10)


### Features

* **ship,code-review:** write-key rule in config files anywhere; pnpm --filter test lines ([#617](https://github.com/vanducng/skills/issues/617)) ([4944027](https://github.com/vanducng/skills/commit/4944027957b6971d8f9271e8694338e5ee1f32a1))

## [1.84.0](https://github.com/vanducng/skills/compare/v1.83.0...v1.84.0) (2026-11-10)


### Features

* **openrig-workspace:** one private-name term builder and scan, read from the records ([#614](https://github.com/vanducng/skills/issues/614)) ([9be3c53](https://github.com/vanducng/skills/commit/9be3c53c297ff16c1182e12ae2324318b5cb2f59))
* **ship,code-review:** PR overlap, touched-package tests and a Deep tier for message configs ([#613](https://github.com/vanducng/skills/issues/613)) ([ae6ff0f](https://github.com/vanducng/skills/commit/ae6ff0fcaf14940d7d750e08de4c933aa2ac11ad))


### Bug Fixes

* **openrig-workspace:** repo ids that are a plain word are generic too ([#616](https://github.com/vanducng/skills/issues/616)) ([1ea5630](https://github.com/vanducng/skills/commit/1ea56306dcb775590ce1c3df4c8aad2eeefa5e30))

## [1.83.0](https://github.com/vanducng/skills/compare/v1.82.0...v1.83.0) (2026-11-10)


### Features

* **openrig-workspace:** resizable, collapsible board rail ([#611](https://github.com/vanducng/skills/issues/611)) ([2999e14](https://github.com/vanducng/skills/commit/2999e14b6415482244cc768e516106e67d8b48ff))


### Bug Fixes

* **skill-audit:** pin --id so records.cjs fallback works on main ([#609](https://github.com/vanducng/skills/issues/609)) ([350fb3c](https://github.com/vanducng/skills/commit/350fb3c9c1de8a04eaf33af7cc3363a9475ef6ab))

## [1.82.0](https://github.com/vanducng/skills/compare/v1.81.0...v1.82.0) (2026-11-09)


### Features

* **openrig-workspace:** board layout and readability pass ([#604](https://github.com/vanducng/skills/issues/604)) ([bf8da26](https://github.com/vanducng/skills/commit/bf8da268f5ca81533af9182781e878b19c4394d8))

## [1.81.0](https://github.com/vanducng/skills/compare/v1.80.0...v1.81.0) (2026-11-08)


### Features

* **openrig-workspace:** board chat with the human seat on tracking boards ([#602](https://github.com/vanducng/skills/issues/602)) ([34e3c17](https://github.com/vanducng/skills/commit/34e3c179cc5dccf780cfbb4c6ce57e51b67bf114))


### Bug Fixes

* **code-review,ship:** review rounds per PR, API paths Deep, PR body lint at open ([#601](https://github.com/vanducng/skills/issues/601)) ([839e428](https://github.com/vanducng/skills/commit/839e428141c12b322f3a1e71618030933ed682bd))

## [1.80.0](https://github.com/vanducng/skills/compare/v1.79.0...v1.80.0) (2026-11-08)


### Features

* **intake,shape:** wire the statechart lens into intake and shape ([#598](https://github.com/vanducng/skills/issues/598)) ([35b9ee4](https://github.com/vanducng/skills/commit/35b9ee4b1cdd7e778ebf05473f1fd84b6ab4b566))
* **openrig-workspace:** statecharts on boards in the role palette, compact decision rows ([#596](https://github.com/vanducng/skills/issues/596)) ([8f4467c](https://github.com/vanducng/skills/commit/8f4467ccac1fa7f8d50a869f0a3f64b97ae494c9))

## [1.79.0](https://github.com/vanducng/skills/compare/v1.78.0...v1.79.0) (2026-11-08)


### Features

* **statechart:** vendor the statechart lens skill with evals ([#597](https://github.com/vanducng/skills/issues/597)) ([5a19875](https://github.com/vanducng/skills/commit/5a198755debf13b029c5bc642e6b2ab08285a285))


### Bug Fixes

* **openrig-workspace:** slice-names accepts a free-text mission milestone ([#592](https://github.com/vanducng/skills/issues/592)) ([c6dc7b6](https://github.com/vanducng/skills/commit/c6dc7b65732f63d6525054651ff65d5f0048a5f0))

## [1.78.0](https://github.com/vanducng/skills/compare/v1.77.1...v1.78.0) (2026-11-08)


### Features

* **openrig-workspace:** records are committed only by workspace-sync, and workspace commits name host, rig and seat ([#586](https://github.com/vanducng/skills/issues/586)) ([15716fe](https://github.com/vanducng/skills/commit/15716fef459ed733c4e15ca5f12de9b1b32561de))


### Bug Fixes

* **openrig-workspace:** phone note box above the keyboard, tailnet sign-in for boards ([#588](https://github.com/vanducng/skills/issues/588)) ([6f36d35](https://github.com/vanducng/skills/commit/6f36d358e39d7868f466a2eefdb0be8b86f9302c))

## [1.77.1](https://github.com/vanducng/skills/compare/v1.77.0...v1.77.1) (2026-11-08)


### Bug Fixes

* **code-review:** round 2 and later attach as rev1-r2 with the round in the file name ([#584](https://github.com/vanducng/skills/issues/584)) ([b5fa084](https://github.com/vanducng/skills/commit/b5fa084d2da7cad670700d7fb6f2cb4e74f926e7))

## [1.77.0](https://github.com/vanducng/skills/compare/v1.76.0...v1.77.0) (2026-11-08)


### Features

* **intake,shape:** gate skills with evals ([#577](https://github.com/vanducng/skills/issues/577)) ([01c5c5b](https://github.com/vanducng/skills/commit/01c5c5b55d2ad4381a5b0e33f5809cd022c056e5))
* **openrig-workspace:** rig kind content for a one-seat studio rig ([#580](https://github.com/vanducng/skills/issues/580)) ([0b925a0](https://github.com/vanducng/skills/commit/0b925a0993a75a83c5d42cde273b11f48a39bc5b))
* **retro:** gate skill with evals ([#578](https://github.com/vanducng/skills/issues/578)) ([780150a](https://github.com/vanducng/skills/commit/780150ab9a2ab1f862ff583f07ed32b23e7c686b))
* **verify:** prove a change on parent and head, with evals ([#581](https://github.com/vanducng/skills/issues/581)) ([2c27b78](https://github.com/vanducng/skills/commit/2c27b78f0f46e9bf03a701de58c1759b38ab3b93))

## [1.76.0](https://github.com/vanducng/skills/compare/v1.75.0...v1.76.0) (2026-11-08)


### Features

* **code-review:** two-axis verdict bound to the diff ([#575](https://github.com/vanducng/skills/issues/575)) ([38e750b](https://github.com/vanducng/skills/commit/38e750b0a4506a6e6a5a62aeedb3b7801b069711))
* **openrig-workspace:** one-step new-project scaffold ([#561](https://github.com/vanducng/skills/issues/561)) ([5f09f3d](https://github.com/vanducng/skills/commit/5f09f3d90738bfa6e442305c213468c41e73ca79))
* **openrig-workspace:** resources check refuses a watch entry that can post ([#563](https://github.com/vanducng/skills/issues/563)) ([62520cc](https://github.com/vanducng/skills/commit/62520cc35d790a0acce0bcc2263c78e1ce81389b))
* **openrig-workspace:** rig-kind maps kinds to the solo, workshop and factory templates ([#572](https://github.com/vanducng/skills/issues/572)) ([8f413c3](https://github.com/vanducng/skills/commit/8f413c3bd0885c96b00ee58d2ad828f0ae7ea9ca))
* **skill-audit:** write one outcome row per invocation window ([#566](https://github.com/vanducng/skills/issues/566)) ([d0e0c3c](https://github.com/vanducng/skills/commit/d0e0c3ca30186ca8eb84cdcb313c92f056a1f2e4))
* **skills:** add create-skill and remove skill-creator, which it replaces ([#564](https://github.com/vanducng/skills/issues/564)) ([b8e012b](https://github.com/vanducng/skills/commit/b8e012b1a5f2ce2c2fa95ef74cc7caa3d46fa788))
* **skills:** delete six unused skills and bring the catalog page up to date ([#574](https://github.com/vanducng/skills/issues/574)) ([979cc86](https://github.com/vanducng/skills/commit/979cc8676b63fe529e6c08c0ca87400184646d40))
* **workbench:** one records layout, workbench.py shim, migrate, evals ([#571](https://github.com/vanducng/skills/issues/571)) ([74313d8](https://github.com/vanducng/skills/commit/74313d8343f98cfb047b7143f8006ad73fe174f2))
* **workbench:** records resolver for slice folders and .workbench ([#565](https://github.com/vanducng/skills/issues/565)) ([bcdb800](https://github.com/vanducng/skills/commit/bcdb800efea67e50e39c834402180005b55a2d8b))
* **worktree:** create copies no secret file and prints the run-time secrets line ([#573](https://github.com/vanducng/skills/issues/573)) ([5c22982](https://github.com/vanducng/skills/commit/5c2298281b3ecdbcca1e60d0544067f7c0cf78ee))


### Bug Fixes

* **miucr:** make the review.timeout row follow the named limit ([#570](https://github.com/vanducng/skills/issues/570)) ([373f8fc](https://github.com/vanducng/skills/commit/373f8fccdab2d205ad91c923f115a4026d3ab0f1))
* **skill-audit,openrig-workspace:** count no-match probes apart from errors and stagger org watch intervals ([#562](https://github.com/vanducng/skills/issues/562)) ([d78e3ff](https://github.com/vanducng/skills/commit/d78e3ffde3b435d2563306903f7bf8fec6f1b60e))
* **skill-audit:** mine OpenRig pi-tui seat sessions too ([#576](https://github.com/vanducng/skills/issues/576)) ([736b361](https://github.com/vanducng/skills/commit/736b361138e48e93175ca67f28c61c826b924ac4))

## [1.75.0](https://github.com/vanducng/skills/compare/v1.74.0...v1.75.0) (2026-11-08)


### Features

* **openrig-workspace:** mobile-first tracking board ([#558](https://github.com/vanducng/skills/issues/558)) ([045b440](https://github.com/vanducng/skills/commit/045b440d18096e9c8cb0ad85e3e44e8035ac51ba))


### Bug Fixes

* **worktree:** show copied env files first and pin that values never print ([24e80ef](https://github.com/vanducng/skills/commit/24e80ef2deaa6df1f4134034988f469f9fb38bae))
* **worktree:** show copied env files first and pin that values never print ([9f4c05e](https://github.com/vanducng/skills/commit/9f4c05e919da135cef64c710d2d208bdefb3bdb7))

## [1.74.0](https://github.com/vanducng/skills/compare/v1.73.2...v1.74.0) (2026-11-08)


### Features

* **issue-invoice:** one-tab PDF export, mail delivery, and meeting attendance checks ([856711a](https://github.com/vanducng/skills/commit/856711a587ca94a11bcda38278a69cb9f326e81c))
* **jira,openrig-workspace:** work-ticket shape and team-update reference ([89d7d8d](https://github.com/vanducng/skills/commit/89d7d8d5cee9ec810190a3132743e2d5556f1352))
* **jira,openrig-workspace:** work-ticket shape and team-update reference ([ed342d1](https://github.com/vanducng/skills/commit/ed342d1fafdbaacebb8adcf994453e5b8b70df4b))
* **openrig-workspace:** add per-initiative tracking boards ([9579e87](https://github.com/vanducng/skills/commit/9579e877f9be8d65da19319ab53e8caa5207ee3f))
* **openrig-workspace:** add per-initiative tracking boards ([a6ac1b4](https://github.com/vanducng/skills/commit/a6ac1b4a80b7881dfdaa2b1380bde4f19faf76e9))
* **openrig-workspace:** annotate boards and send feedback to the human seat ([a13e127](https://github.com/vanducng/skills/commit/a13e12772fd4f93e2eeca2729962a4c0b6c1caef))
* **openrig-workspace:** board nav, role colors for diagrams, board check ([745fa3a](https://github.com/vanducng/skills/commit/745fa3ae0bbfa52366b54f2aba9817b7975f678a))
* **openrig-workspace:** optional test-case table on boards ([a784c53](https://github.com/vanducng/skills/commit/a784c53d1c680aaa10dfca224994f8ab7b2806e3))


### Bug Fixes

* **skill-audit:** fall back to workbench resolve when no Reports path is injected ([fe518e5](https://github.com/vanducng/skills/commit/fe518e5d30768dd8219369252ed991d05d99c95f))
* **worktree:** parse arguments in one pass and refuse bad ones before any subcommand ([2f89dac](https://github.com/vanducng/skills/commit/2f89dac028403695c3d71a43e88c07e506af2402))
* **worktree:** refuse missing or option-looking flag values ([b6ef08f](https://github.com/vanducng/skills/commit/b6ef08fde8aa95bcbbc8a95380afef57504d6d5a))
* **worktree:** refuse option-looking branch names ([2741b0b](https://github.com/vanducng/skills/commit/2741b0b431fe73ba2625ec8b094ff97fcfb0a460))
* **worktree:** refuse option-looking branch names ([0bc9999](https://github.com/vanducng/skills/commit/0bc999998e9abe66f630d23b7d6185df716c9417))

## [1.73.2](https://github.com/vanducng/skills/compare/v1.73.1...v1.73.2) (2026-11-01)


### Bug Fixes

* **openrig-workspace:** verify host identity when syncing the fleet ([bb6129d](https://github.com/vanducng/skills/commit/bb6129dbfc1937e6746a10fada4ed68ac3e46b8c))

## [1.73.1](https://github.com/vanducng/skills/compare/v1.73.0...v1.73.1) (2026-11-01)


### Bug Fixes

* **openrig-workspace:** audit section starts with the audit job; human seat once the template carries it ([e56f986](https://github.com/vanducng/skills/commit/e56f9865b910abbe28e7cd48a841a901ad08b06b))
* **openrig-workspace:** the human seat is the first member of the first pod ([a0d7702](https://github.com/vanducng/skills/commit/a0d770282606247c70f0f56401ba5a2b8ed192b9))

## [1.73.0](https://github.com/vanducng/skills/compare/v1.72.0...v1.73.0) (2026-11-01)


### Features

* **openrig-workspace:** human seat running Pi in rigs with more than two seats ([44b5bec](https://github.com/vanducng/skills/commit/44b5bec28f317277f8b4ef46acbb45d2857f69f0))

## [1.72.0](https://github.com/vanducng/skills/compare/v1.71.2...v1.72.0) (2026-10-31)


### Features

* add para skill ([ee4cef7](https://github.com/vanducng/skills/commit/ee4cef72eef3ae05fb2482051ce7fc7bf8b92576))


### Bug Fixes

* **openrig-workspace:** keep the description under 1024 characters ([8bdd41b](https://github.com/vanducng/skills/commit/8bdd41b03ea11d99944f21dbe477cfddb500ff7c))

## [1.71.2](https://github.com/vanducng/skills/compare/v1.71.1...v1.71.2) (2026-10-30)


### Miscellaneous Chores

* release 1.71.2 ([c3b2eab](https://github.com/vanducng/skills/commit/c3b2eab55debd4746ebbcd07d3760a6f2ea6e536))

## [1.71.1](https://github.com/vanducng/skills/compare/v1.71.0...v1.71.1) (2026-10-30)


### Bug Fixes

* **aside-browser:** use a typographic apostrophe in the entry point ([f6a8ad9](https://github.com/vanducng/skills/commit/f6a8ad9c282d3a8533c5d43cc80dd2ead7982f02))
* **ci:** treat aside-browser as vendored in check-slop ([907ddce](https://github.com/vanducng/skills/commit/907ddcefd1665b6d5743c065fea346a72a2fb07d))
* **docs:** focus the search input even when Pagefind mounts late ([#535](https://github.com/vanducng/skills/issues/535)) ([9052226](https://github.com/vanducng/skills/commit/9052226105a12f2adf52edc84ca40a36c2bea350))
* **docs:** focus the search input when the dialog itself holds focus ([#537](https://github.com/vanducng/skills/issues/537)) ([b416186](https://github.com/vanducng/skills/commit/b41618607936907bfee3a434c561b9acefca6752))

## [1.71.0](https://github.com/vanducng/skills/compare/v1.70.0...v1.71.0) (2026-10-28)


### Features

* **onepassword:** op-sa reads named service accounts from a token file ([c57971c](https://github.com/vanducng/skills/commit/c57971cee4e3306911320f2233c8ceef64be45d9))
* **openrig-workspace:** tune seat effort to stretch a shared quota ([cc695ee](https://github.com/vanducng/skills/commit/cc695eeea8c105c1fec4b3f65d9f52db20659729))

## [1.70.0](https://github.com/vanducng/skills/compare/v1.69.0...v1.70.0) (2026-10-25)


### Features

* add mac-resource-triage skill ([c6d26fe](https://github.com/vanducng/skills/commit/c6d26feda3dc1269b69d679b02736f60700c8e6d))
* added mac-resource-triage for overloaded Macs and slow shell startup ([3e8c3e4](https://github.com/vanducng/skills/commit/3e8c3e4c9fb7d18f161257d1df3da8cd3488191f))
* **computer-clean:** add stale deps sweep and safer volume and worktree pruning ([#529](https://github.com/vanducng/skills/issues/529)) ([72b49a0](https://github.com/vanducng/skills/commit/72b49a000f963d4bad5fd75eb152b71a46e7c2e2))
* **openrig-workspace:** one machine per project via host pin ([f095a44](https://github.com/vanducng/skills/commit/f095a44320a8615b1f9ab4e5a6b017a79d73f5ec))
* **openrig-workspace:** projects live under orgs/&lt;org&gt;/projects/&lt;project&gt;/ ([c0945e9](https://github.com/vanducng/skills/commit/c0945e92fb8f4e058154475999e9669dcfe13b33))


### Bug Fixes

* **mac-resource-triage:** anchor the claude count to the executable; exit 1 on an empty trace ([b333dac](https://github.com/vanducng/skills/commit/b333dac0ced4ec0eadf6430e85e6374dabf5f7a9))
* **mac-resource-triage:** attribute trace lines from paths with spaces ([5e45bae](https://github.com/vanducng/skills/commit/5e45baebd4f0026233f6d7ad9d8db029b9ccb709))
* **mac-resource-triage:** count native claude and python installs; read top's second sample ([ed8516a](https://github.com/vanducng/skills/commit/ed8516a9174ee5380845617691d4d6def2b300c5))
* **mac-resource-triage:** fail loudly when ps fails; aggregate by app once ([2f7b3b9](https://github.com/vanducng/skills/commit/2f7b3b9eaf516a72f42de837a6a94206b419eb5f))
* **mac-resource-triage:** give profiled zsh no stdin and a timeout ([042b855](https://github.com/vanducng/skills/commit/042b855080b2dbcb4cf9d781be79a547ab2aca0b))
* **mac-resource-triage:** harden the helper scripts after review ([31aa66e](https://github.com/vanducng/skills/commit/31aa66e3723b033e8d42ab532ae7ee2b4b5d4dd2))

## [1.69.0](https://github.com/vanducng/skills/compare/v1.68.0...v1.69.0) (2026-10-23)


### Features

* **jump-desktop:** add Jump Desktop remote access skill ([f371fd6](https://github.com/vanducng/skills/commit/f371fd6fe6c2b57e82372a6d85ebd9d3803f12e9))
* **jump-desktop:** add Jump Desktop remote access skill ([59556b2](https://github.com/vanducng/skills/commit/59556b282013351cf4a97c51926323a4653b9031))
* **jump-desktop:** adopt the official jump-cli and its MCP server ([5e67f92](https://github.com/vanducng/skills/commit/5e67f92f9d823ea1af689aa2525747d74e846eb5))
* **jump-desktop:** adopt the official jump-cli and its MCP server ([0dba22b](https://github.com/vanducng/skills/commit/0dba22b534a5380be697d74d417c8084833efab3))
* **jump-desktop:** rename saved computers from a names file ([76e7bef](https://github.com/vanducng/skills/commit/76e7bef691f2d5cf921963e6631fca2ac6110747))
* **jump-desktop:** rename saved computers from a names file ([8096c81](https://github.com/vanducng/skills/commit/8096c8134a4faebd4ee5f0e47edddea78492303a))
* **structured:** add the Structured CLI skill ([eb6782c](https://github.com/vanducng/skills/commit/eb6782c45d8f52a18eec2ddf52713b2d86b33437))
* **structured:** document subtasks, refs, scope, and a text view for review ([c0ba117](https://github.com/vanducng/skills/commit/c0ba1171f8499d1802c7bc820a41b5f35069bc1a))
* **structured:** documented subtasks, refs, and a text view for review ([8e7889b](https://github.com/vanducng/skills/commit/8e7889bdf03962a2b4c8cc247124b6fa69328ff5))


### Bug Fixes

* **jump-desktop:** drop JumpConnect NSLog lines from wrapped output ([60b2e82](https://github.com/vanducng/skills/commit/60b2e828025129c1e337053ce8f2a4e5508871dc))
* **jump-desktop:** drop JumpConnect NSLog lines from wrapped output ([6ded3ff](https://github.com/vanducng/skills/commit/6ded3fffa978882c8672e906e6ead5b2c6869760))
* **jump-desktop:** never kill the viewer; validate before renaming ([68707b7](https://github.com/vanducng/skills/commit/68707b7a4d13340fa91db45b743907958ae8c327))
* **jump-desktop:** write renamed entries atomically ([333ad23](https://github.com/vanducng/skills/commit/333ad237a248d10c169bff7d229a30ba1f568d9a))

## [1.68.0](https://github.com/vanducng/skills/compare/v1.67.0...v1.68.0) (2026-10-18)


### Features

* **openrig-workspace:** slice as the unit of work, with derived names ([4ef2801](https://github.com/vanducng/skills/commit/4ef2801eeebab67898bb9ebab925bde93dc79255))
* **openrig-workspace:** slice as the unit of work, with derived names ([43f8e89](https://github.com/vanducng/skills/commit/43f8e8915dfd9dbc0711e35dc79cf9f8670b7bdb))


### Bug Fixes

* **openrig-workspace:** a team rig keeps running when a slice finishes ([dfdb305](https://github.com/vanducng/skills/commit/dfdb30542883e95d58e34c5d8854047b4096bb3d))
* **openrig-workspace:** keep quoted values whole, reject a repeated --type ([c5b15d4](https://github.com/vanducng/skills/commit/c5b15d4a6f858e9f431059f68d68070cabf1e6a1))
* **openrig-workspace:** normalize the milestone and require a real workspace root ([6c304e5](https://github.com/vanducng/skills/commit/6c304e5f09e96d49664e9ff86dc46e80d290c7e4))
* **openrig-workspace:** parse a quoted value with a trailing comment ([6468ec1](https://github.com/vanducng/skills/commit/6468ec1c7321e3a387555ca0b906789d606864d0))
* **openrig-workspace:** validate slice-names inputs and cover it with fixtures ([c540371](https://github.com/vanducng/skills/commit/c540371173a6475321fc180b95913519bd6af8e0))

## [1.67.0](https://github.com/vanducng/skills/compare/v1.66.1...v1.67.0) (2026-10-18)


### Features

* **code-review:** verify against live data and re-review before approving ([#513](https://github.com/vanducng/skills/issues/513)) ([02f4383](https://github.com/vanducng/skills/commit/02f4383673377f9ab1b658919b245cf78d3d69d2))
* **openrig-workspace:** keep worktrees under the workspace .worktrees root ([27583b2](https://github.com/vanducng/skills/commit/27583b28c90b118de007defe887bed267cfb7e74))
* **openrig-workspace:** keep worktrees under the workspace .worktrees root ([58dc297](https://github.com/vanducng/skills/commit/58dc2972181f212035d033524da4cb7ec82c8f36))
* **openrig-workspace:** one slice, one worktree, one PR ([332fca2](https://github.com/vanducng/skills/commit/332fca27578e315f370e0afaf11eede60ba3d659))
* **openrig-workspace:** one slice, one worktree, one PR ([d29b1ed](https://github.com/vanducng/skills/commit/d29b1eda5acbf34bde1d83c67eb5fd6e7a24cab3))
* **worktree:** hand off to a repo's own worktree task ([e84d25b](https://github.com/vanducng/skills/commit/e84d25bc537bc988d69560ebd17425594ad33ed9))
* **worktree:** hand off to a repo's own worktree task ([c88dcfd](https://github.com/vanducng/skills/commit/c88dcfd178e6df90af4ae3581961cb03fdac86a8))


### Bug Fixes

* **skills:** replace dashes and curly quotes flagged by check-slop ([2314e08](https://github.com/vanducng/skills/commit/2314e08cc3accf5587619af3096ea39dede75d0f))
* **skills:** split disk prune from volumes and task worktrees ([#510](https://github.com/vanducng/skills/issues/510)) ([c07a8cb](https://github.com/vanducng/skills/commit/c07a8cbd1c90595670a1fed38e2eeb9c8ed17489))

## [1.66.1](https://github.com/vanducng/skills/compare/v1.66.0...v1.66.1) (2026-10-07)


### Bug Fixes

* **gog:** keep sheet text and chart labels intact ([#508](https://github.com/vanducng/skills/issues/508)) ([9a624b5](https://github.com/vanducng/skills/commit/9a624b5469d5b2ce17ed4bd54cc0635c4198b5fc))

## [1.66.0](https://github.com/vanducng/skills/compare/v1.65.0...v1.66.0) (2026-10-04)


### Features

* add better-ui and custom-mcp-connector ([1faa77f](https://github.com/vanducng/skills/commit/1faa77f54bbd89e251669969a15ae1cd970d497d))
* **diagram-design:** add chart types, imports, and svg export ([ddb306e](https://github.com/vanducng/skills/commit/ddb306ef0539fde371b9d3f38b3b375d79051ff5))
* expanded diagram types and added better-ui ([cd835c9](https://github.com/vanducng/skills/commit/cd835c9dbe1b58b1e9b07d9a53415a4efb49e4c3))
* **git:** open named-repo draft pull requests ([b891050](https://github.com/vanducng/skills/commit/b89105067d7f1fdcb688f5cbaa13fc73ca3debc4))
* **issue-invoice:** include mailbox work and transcribed meetings ([ad6e3ab](https://github.com/vanducng/skills/commit/ad6e3ab9a132ef2ae930125e60ecb43c873866bb))


### Bug Fixes

* **braze:** record real export and bounce permission names ([5687381](https://github.com/vanducng/skills/commit/56873817c10fc93610128e9e2ae717ff547aeacd))

## [1.65.0](https://github.com/vanducng/skills/compare/v1.64.0...v1.65.0) (2026-09-30)


### Features

* **git:** wait in the background for an authorized PR to become mergeable ([6416e37](https://github.com/vanducng/skills/commit/6416e3795548dd0299511068eedabaff3a9b4842))
* **git:** wait in the background for an authorized PR to become mergeable ([8caf72d](https://github.com/vanducng/skills/commit/8caf72de95a07c92221db3e2afd2b7934ddcdd9f))
* **openrig-workspace:** added kind flags for feature, bugfix, and sop ([d22eec3](https://github.com/vanducng/skills/commit/d22eec36eef699e28958c751a9f2b64fb5b5c8a6))
* **openrig-workspace:** choose a rig kind before copying a template ([1d9ed79](https://github.com/vanducng/skills/commit/1d9ed79b0c91ac801b5d8e7e3b04556e99532ae9))


### Bug Fixes

* **skill-audit:** recognize custom_tool_call events in codex miner ([8bb5c02](https://github.com/vanducng/skills/commit/8bb5c020731fcfb4d9e1e96aeacd4f0643443dc7))
* **skill-audit:** recognize custom_tool_call events in codex miner ([c8c7a24](https://github.com/vanducng/skills/commit/c8c7a24dd8d1b0275fc9fcefa85549c2c58902e5))

## [1.64.0](https://github.com/vanducng/skills/compare/v1.63.0...v1.64.0) (2026-09-27)


### Features

* add openrig-workspace skill ([0f3afe4](https://github.com/vanducng/skills/commit/0f3afe4d2f545e880f0aea40fce6faccfa374cc5))
* add openrig-workspace skill; document task-dir worktree root ([ece3d01](https://github.com/vanducng/skills/commit/ece3d0177c8bbc1aa1dde2c7210d036de160f900))
* **alter:** added privacy-safe hotkey audit skill ([#486](https://github.com/vanducng/skills/issues/486)) ([d56bb70](https://github.com/vanducng/skills/commit/d56bb706df625eaccda0a7e870f71101ffeebbf1))
* **browser-skill:** add BrowserSkill-driven skill with jev-gated verification ([#495](https://github.com/vanducng/skills/issues/495)) ([ec10faa](https://github.com/vanducng/skills/commit/ec10faa4a8f06b972e5d6347c7acc5a9a10c2a1d))
* **cook,code-review,guide:** add jev typed gates with calibration evals ([a55aee0](https://github.com/vanducng/skills/commit/a55aee05be3657a272e0ca989897642ceebb48de))
* **git:** strip Cursor/Claude PR attribution after create ([#489](https://github.com/vanducng/skills/issues/489)) ([bb41d39](https://github.com/vanducng/skills/commit/bb41d39f5bf6a80a40aad5a7cf2bcf3dd619017a))
* **gopass:** add environment credential workflows ([db31d90](https://github.com/vanducng/skills/commit/db31d90b4a2dae9fdf660fd0000d1800db6297b0))
* **herdr:** document server restart after upgrades and DNS loss ([9b3b434](https://github.com/vanducng/skills/commit/9b3b434144ea57cb169412415df2f59cf134deee))
* **herdr:** mobile web previews over Tailscale Serve ([2324d16](https://github.com/vanducng/skills/commit/2324d16f5a22a7ccfb6b6a68967139415fd0c75f))
* **herdr:** restart guidance after upgrades and DNS loss ([3a6180d](https://github.com/vanducng/skills/commit/3a6180d3b899980096fa01e9e1679d24eee7ac18))
* **onepassword:** add 1Password CLI skill ([92b018d](https://github.com/vanducng/skills/commit/92b018d63a0a3f035809616d4938d6f740eddfab))
* **onepassword:** add 1Password CLI skill grounded in official docs ([6637368](https://github.com/vanducng/skills/commit/663736822b544378d0fdcc7780e1887e2e49fba5))
* **security:** adopt Cloudflare evidence bar and attack companions ([c1f8315](https://github.com/vanducng/skills/commit/c1f8315dcc7a1077af0db01bf884271120ee1f53))
* **security:** adopted Cloudflare evidence bar and attack companions ([f9392ee](https://github.com/vanducng/skills/commit/f9392ee1e2fd5b8889d8e217c0bac2d12cb0d8b9))
* **ship:** before/after evidence, obsidian-vault, aws first-week monitor ([#488](https://github.com/vanducng/skills/issues/488)) ([c1d0a4b](https://github.com/vanducng/skills/commit/c1d0a4be7e42b61673b15c98c12ff2afbfa053e0))
* **skills:** add the Aside browser CLI skill ([352f0fc](https://github.com/vanducng/skills/commit/352f0fc804e3cf50bf2e9a648d0bacd1e70b358a))
* **skills:** added the Aside browser skill ([c2a9150](https://github.com/vanducng/skills/commit/c2a91500949277d1953b147a69be07e201fe8664))
* **worktree:** add --name to set the worktree directory name ([75bc835](https://github.com/vanducng/skills/commit/75bc835898b651d773ba26846fc8ff2d9279426a))
* **worktree:** add --name to set the worktree directory name ([c687ff8](https://github.com/vanducng/skills/commit/c687ff85801b1447aec03258dca811be916c5037))


### Bug Fixes

* **ego-browser:** document reliable Zalo mentions ([baf7168](https://github.com/vanducng/skills/commit/baf7168be3254d6711ede456bf8cbbebb1b75b1b))
* **ego-browser:** documented reliable Zalo mentions ([10107d5](https://github.com/vanducng/skills/commit/10107d57764f07068146d966ca352aa7dfbbf4ea))
* **herdr:** address review on restart and portable DNS probes ([9fbe564](https://github.com/vanducng/skills/commit/9fbe564cf5351dfb40ea237c4b95d54e67b8c5ca))
* **openrig-workspace:** rig down accepts a name; only rig launch needs the id ([7087acb](https://github.com/vanducng/skills/commit/7087acb06918e6064e617404dd777a0eabcca3c1))
* **scripts:** assert choice probability route and tighten fixture shapes ([ce30b20](https://github.com/vanducng/skills/commit/ce30b2089812cb8e07946aadd1ecb1a37b791f31))
* **scripts:** harden jev eval arg parsing and fixture validation ([3011edd](https://github.com/vanducng/skills/commit/3011eddc7ea4c3af54019f5172000819574bb5c5))
* **security:** drop dangling Phase-1 wording in attack-classes ([0d6c79e](https://github.com/vanducng/skills/commit/0d6c79e464b5e6c652d5036b0616526a671978a4))
* **skills:** use a straight apostrophe in the Aside skill ([c3818b5](https://github.com/vanducng/skills/commit/c3818b5e2bf277afe9f99e0d1892387673a844e9))

## [1.63.0](https://github.com/vanducng/skills/compare/v1.62.2...v1.63.0) (2026-09-17)


### Features

* **catalog:** added Kaneo skill and refreshed agent docs ([#480](https://github.com/vanducng/skills/issues/480)) ([e61526e](https://github.com/vanducng/skills/commit/e61526eebeca0bd7e2a924e6bc7bd3df85998783))


### Bug Fixes

* **docs:** generalized illustrated how-to callouts ([#485](https://github.com/vanducng/skills/issues/485)) ([dbe572a](https://github.com/vanducng/skills/commit/dbe572a18b44085e952f961974afd03990ba700c))
* **docs:** stop guessing screenshot callout coordinates ([#484](https://github.com/vanducng/skills/issues/484)) ([57239bc](https://github.com/vanducng/skills/commit/57239bc809c2a0de18fb21a7f27e9e8a0a7e157b))
* **git:** block gh pr merge --admin unless explicitly asked ([#482](https://github.com/vanducng/skills/issues/482)) ([530e031](https://github.com/vanducng/skills/commit/530e0316f840b876eb39a3257638691a856c1341))
* **gog:** write outbound mail like a coworker ([#483](https://github.com/vanducng/skills/issues/483)) ([9a27694](https://github.com/vanducng/skills/commit/9a2769456dcc04d9dac35c12df947f877b26db99))

## [1.62.2](https://github.com/vanducng/skills/compare/v1.62.1...v1.62.2) (2026-09-13)


### Bug Fixes

* **computer-clean:** prune in-place and fix uv/npm cache commands ([#477](https://github.com/vanducng/skills/issues/477)) ([fe10d4f](https://github.com/vanducng/skills/commit/fe10d4f181f2a4cf7afe388470748ce10c683ba2))

## [1.62.1](https://github.com/vanducng/skills/compare/v1.62.0...v1.62.1) (2026-09-11)


### Bug Fixes

* **show-me:** quote YAML description so pi can load the skill ([#475](https://github.com/vanducng/skills/issues/475)) ([f027cc2](https://github.com/vanducng/skills/commit/f027cc20c5af01978a09c2749cf0b5a9edc1cfe8))

## [1.62.0](https://github.com/vanducng/skills/compare/v1.61.1...v1.62.0) (2026-09-11)


### Features

* **gog:** add styled Sheet report recipe ([#474](https://github.com/vanducng/skills/issues/474)) ([f71f50a](https://github.com/vanducng/skills/commit/f71f50a8c2982c39085b0704e8c00f260cda39f0))


### Bug Fixes

* **gog:** document multi-org OAuth architecture ([#472](https://github.com/vanducng/skills/issues/472)) ([0a38792](https://github.com/vanducng/skills/commit/0a38792d389c33acddca9577c1d6a1c53a5ca9cb))

## [1.61.1](https://github.com/vanducng/skills/compare/v1.61.0...v1.61.1) (2026-09-11)


### Bug Fixes

* **skills:** catalog review - privacy sweep, CLI-drift repairs, 35% simplification ([#470](https://github.com/vanducng/skills/issues/470)) ([9e58ef3](https://github.com/vanducng/skills/commit/9e58ef30fb69938d0747610e696c9aa9c00c01df))

## [1.61.0](https://github.com/vanducng/skills/compare/v1.60.1...v1.61.0) (2026-09-10)


### Features

* **gog:** replace gws skill with gogcli ([#467](https://github.com/vanducng/skills/issues/467)) ([7dda8c7](https://github.com/vanducng/skills/commit/7dda8c7a38f80b264c091c591788770eddb9028c))


### Bug Fixes

* **gog:** drop leftover gws trigger from the skill description ([#469](https://github.com/vanducng/skills/issues/469)) ([dd8b368](https://github.com/vanducng/skills/commit/dd8b368eb8a5b6adfc334f8823376496d447cfa8))

## [1.60.1](https://github.com/vanducng/skills/compare/v1.60.0...v1.60.1) (2026-09-09)


### Bug Fixes

* **jira:** required inline ADF for screenshot evidence ([#465](https://github.com/vanducng/skills/issues/465)) ([6e02a62](https://github.com/vanducng/skills/commit/6e02a62ea41657b19ee8e89ffd2a113e28a109d5))

## [1.60.0](https://github.com/vanducng/skills/compare/v1.59.2...v1.60.0) (2026-09-03)


### Features

* add show-me ([#464](https://github.com/vanducng/skills/issues/464)) ([2cb5ffd](https://github.com/vanducng/skills/commit/2cb5ffd1e1e83cc8ada74d7f78587bdf406e4ff0))
* **worktree:** trusted mise configs on new worktrees ([#462](https://github.com/vanducng/skills/issues/462)) ([3875748](https://github.com/vanducng/skills/commit/387574871ebb58f6b8bd986db0fba89a0f8c7492))


### Bug Fixes

* **cook:** parked product choices for the user ([#459](https://github.com/vanducng/skills/issues/459)) ([1e8582d](https://github.com/vanducng/skills/commit/1e8582ddd6d704063b5c9ac262ee21a9d90dfacd))
* **ego-browser:** aligned skill with live 0.4.7 helpers ([#463](https://github.com/vanducng/skills/issues/463)) ([ab6eb2b](https://github.com/vanducng/skills/commit/ab6eb2bdad3847ff7c0ea9357eb89980814824a1))
* **skills:** hardened credential and journal workflows ([#460](https://github.com/vanducng/skills/issues/460)) ([492ef09](https://github.com/vanducng/skills/commit/492ef0900d584156b1eb55554662d859edd852f3))

## [1.59.2](https://github.com/vanducng/skills/compare/v1.59.1...v1.59.2) (2026-08-27)


### Bug Fixes

* **ego-browser:** keep skill description under 1024 characters ([#457](https://github.com/vanducng/skills/issues/457)) ([0cd6ea2](https://github.com/vanducng/skills/commit/0cd6ea26d4dae0883c64ee4cb78c2b767b18c1a9))

## [1.59.1](https://github.com/vanducng/skills/compare/v1.59.0...v1.59.1) (2026-08-27)


### Bug Fixes

* **git:** document external jq variables for gh output ([6fbd637](https://github.com/vanducng/skills/commit/6fbd637fba03f17b904ba63b0864a0934bd997a9))
* **jira:** made inline images readable ([#451](https://github.com/vanducng/skills/issues/451)) ([6a9cbc1](https://github.com/vanducng/skills/commit/6a9cbc179d263baa71dd09b7edf2008df3d592b2))

## [1.59.0](https://github.com/vanducng/skills/compare/v1.58.0...v1.59.0) (2026-08-24)


### Features

* open composition over closed pipeline ([#447](https://github.com/vanducng/skills/issues/447)) ([87cd06b](https://github.com/vanducng/skills/commit/87cd06b4e4121fb1bca49d70828627634e95700d))
* **skills:** astro-airflow af CLI, Otto, dag-factory, local env ([4b424dc](https://github.com/vanducng/skills/commit/4b424dccd86b2a2fbc58cf4a803b2cc336ac9a99))


### Bug Fixes

* **computer-clean:** avoid tripping scout-block hook on worktree discovery ([#446](https://github.com/vanducng/skills/issues/446)) ([38eb538](https://github.com/vanducng/skills/commit/38eb53882cd0622e9ee445deda1b1e30fa42ba6a))
* **worktree:** clarify EnterWorktree re-entry limits ([#450](https://github.com/vanducng/skills/issues/450)) ([ebd2ef6](https://github.com/vanducng/skills/commit/ebd2ef6ead060f68a848a0a539c1db8ef22818fe))

## [1.58.0](https://github.com/vanducng/skills/compare/v1.57.0...v1.58.0) (2026-08-19)


### Features

* **docs:** absorb tech-docs as the site subcommand ([61d5343](https://github.com/vanducng/skills/commit/61d5343fd6fd9e612afcf24fd83f6cd173c9facd))


### Bug Fixes

* **docs:** route site in dispatch and exempt it from internal pre-flight ([ae29b66](https://github.com/vanducng/skills/commit/ae29b66a9406225dae9dfebe170f965ed739d16c))

## [1.57.0](https://github.com/vanducng/skills/compare/v1.56.0...v1.57.0) (2026-08-19)


### Features

* **apidesign:** type-system discipline reference ([34c22dc](https://github.com/vanducng/skills/commit/34c22dc5c7126425bc75148bea189a3c968c7f80))
* **cook,code-review:** cross-model adversarial escalation ([b5808b2](https://github.com/vanducng/skills/commit/b5808b2187afc580c09c10ad31a526329f198d42))
* **devops:** idempotent operations reference ([28944e7](https://github.com/vanducng/skills/commit/28944e7d0522761b2db1333f8dc570b3f070b7b9))
* **docs,tech-docs:** shared technical-writing prose standard ([e0251ec](https://github.com/vanducng/skills/commit/e0251ec5a8a526e5b9aedab6c8235668248d6e72))
* **scenario:** add --diff blast-radius mode ([b660b6f](https://github.com/vanducng/skills/commit/b660b6f4ded62cb389761c0295f5ca15cd287751))
* **ultracook:** arena packets and decision log ([14bb8f3](https://github.com/vanducng/skills/commit/14bb8f3a0f38de243dae1dcbe53b930bf0953fd9))
* **vd-cli:** recall recipe ([88bcd8a](https://github.com/vanducng/skills/commit/88bcd8a910c1e5e3f6809b33793d3e735de87490))
* **web-e2e:** bootstrap flows by discovery ([3c36c8c](https://github.com/vanducng/skills/commit/3c36c8c80bc393cc6473f8cb6ae445010d537412))


### Bug Fixes

* **skills:** address pstack-adoption review findings ([f60c7be](https://github.com/vanducng/skills/commit/f60c7bec86a9808b7e02b113907c5f745b2e9ecc))

## [1.56.0](https://github.com/vanducng/skills/compare/v1.55.0...v1.56.0) (2026-08-19)


### Features

* add unslop skill to cut AI tells from prose ([1fe340c](https://github.com/vanducng/skills/commit/1fe340c9ffd94660fcbc576385f1aab1597a8d06))
* **hooks:** inject unslop rule into every prompt ([8bc5e65](https://github.com/vanducng/skills/commit/8bc5e65848cf4751ca117b32ddf0a9e1c17d1828))
* **scripts:** enforce slop-free catalog prose ([9083455](https://github.com/vanducng/skills/commit/9083455493f4aeabae4dad78edf7112a8ba83d1f))
* **skills:** require unslop final pass in prose producers ([b560183](https://github.com/vanducng/skills/commit/b5601836aec844a3dff3d1bc0ac9e8ec0361fbfd))


### Bug Fixes

* **scripts:** make slop gate bash-3.2-safe and prune node_modules ([1cbcf28](https://github.com/vanducng/skills/commit/1cbcf2810c1ecf68fea9d7f643770eb705ef0a4f))

## [1.55.0](https://github.com/vanducng/skills/compare/v1.54.1...v1.55.0) (2026-08-18)


### Features

* add wayfinder skill for multi-session decision maps ([#437](https://github.com/vanducng/skills/issues/437)) ([b285587](https://github.com/vanducng/skills/commit/b285587d7597ced3fd740678b526f304f3a74c53))

## [1.54.1](https://github.com/vanducng/skills/compare/v1.54.0...v1.54.1) (2026-08-18)


### Bug Fixes

* **release:** restore 1.54.0 and pin release-please bootstrap ([#435](https://github.com/vanducng/skills/issues/435)) ([04521d6](https://github.com/vanducng/skills/commit/04521d6f979ee7933a20c9ba168c8c6435f3a118))

## [1.54.0](https://github.com/vanducng/skills/compare/v1.53.1...v1.54.0) (2026-08-18)

### Changed

* jump catalog version past historical tags v1.0.0-v1.53.1 so GitHub Releases no longer fail with tag_name already_exists

## [1.7.0](https://github.com/vanducng/skills/compare/v1.6.0...v1.7.0) (2026-08-18)


### Features

* add codex-workflow skill ([8af7632](https://github.com/vanducng/skills/commit/8af7632fc1b958ab27e02e017928f20eb92e5b5c))
* add interview skill and wire it into the delivery spine ([9ed9be9](https://github.com/vanducng/skills/commit/9ed9be9540b88ec318cede62850d25e2e6459d7b))
* add skill-audit skill ([#286](https://github.com/vanducng/skills/issues/286)) ([77e2152](https://github.com/vanducng/skills/commit/77e21522915f99a5991c112f2a4fa4ea7420ba02))
* add zero-tech-debt and code-refactor-review skills ([#369](https://github.com/vanducng/skills/issues/369)) ([d32acfe](https://github.com/vanducng/skills/commit/d32acfe2942127e93d33a75ba61b85fe843eb140))
* added diagram skill ([3e66cdc](https://github.com/vanducng/skills/commit/3e66cdc0ecf000c27bc34350c73d71409fbb42d1))
* **agent-readiness:** score and remediate a repo's readiness for AI agents ([#381](https://github.com/vanducng/skills/issues/381)) ([4ade8ef](https://github.com/vanducng/skills/commit/4ade8ef164a955b57ce72e7c870166d9378244f5))
* **agents:** track Claude Code subagent definitions beside the Codex TOMLs ([#290](https://github.com/vanducng/skills/issues/290)) ([5ac4084](https://github.com/vanducng/skills/commit/5ac4084995ac8c42b3b0f1e8c791cae795fb50d6))
* **aws:** add AWS CLI operations skill ([#323](https://github.com/vanducng/skills/issues/323)) ([46fb15f](https://github.com/vanducng/skills/commit/46fb15f53c9dd3c61497e8d9aeb9c95cb52e9aea))
* **braze:** add Braze CLI operations skill ([#362](https://github.com/vanducng/skills/issues/362)) ([97a1217](https://github.com/vanducng/skills/commit/97a12175007924cf63c3eaa6fd4cf0e0d2362c94))
* **braze:** documented persistent login ([#364](https://github.com/vanducng/skills/issues/364)) ([4a7b2f0](https://github.com/vanducng/skills/commit/4a7b2f0db1e8ff987e47232f3bfca50e63990810))
* **braze:** guide interactive login and retries ([#366](https://github.com/vanducng/skills/issues/366)) ([089bc69](https://github.com/vanducng/skills/commit/089bc69fb6e4e79e0d9e63ee5e9c421a2032e00d))
* **browser:** added ego-browser and teardown guidance ([#306](https://github.com/vanducng/skills/issues/306)) ([06ea5e6](https://github.com/vanducng/skills/commit/06ea5e6e1488a7461dc01f8f65172cabe99da5bf))
* consolidate golang micro-skills and adopt devops with literal triggers ([#280](https://github.com/vanducng/skills/issues/280)) ([b1acebc](https://github.com/vanducng/skills/commit/b1acebc735145febadac1404fc9efce579e04e01))
* **diagram:** support workbench visuals and reference images ([5e9cae9](https://github.com/vanducng/skills/commit/5e9cae949e31157df473982ebdd0eedbbe9dab7d))
* **ego-browser:** add google-sheets learning for reliable cell writes ([7c1bb8d](https://github.com/vanducng/skills/commit/7c1bb8d7e28e2f7437bce5ba2c7a1fe5bafe89ba))
* **ego-browser:** confirm completed space cleanup ([#310](https://github.com/vanducng/skills/issues/310)) ([47fadb5](https://github.com/vanducng/skills/commit/47fadb57c2249754acb3b183a0a0d1cbd70e2673))
* **graphify:** track graphify v0.8.49 ([#270](https://github.com/vanducng/skills/issues/270)) ([d0b738c](https://github.com/vanducng/skills/commit/d0b738c3900a431187f14fd63821d6ecf13537f7))
* **hooks:** add Grok notify and dual-format tool envelopes ([#407](https://github.com/vanducng/skills/issues/407)) ([42af969](https://github.com/vanducng/skills/commit/42af969db6aee3706cb59bffd9e8a4e25e147034))
* **hooks:** name Herdr panes from first prompt ([#330](https://github.com/vanducng/skills/issues/330)) ([771e739](https://github.com/vanducng/skills/commit/771e739655da55a0fea41d344312c42020c156ef))
* **hooks:** ported all hooks to Python and fixed dual-runtime skill gaps ([#276](https://github.com/vanducng/skills/issues/276)) ([6f1e7cf](https://github.com/vanducng/skills/commit/6f1e7cfc7e5886f77a0abcf99a0ddf24ad00e21f))
* **hooks:** traced Claude Code, Codex, and pi sessions to Langfuse ([#375](https://github.com/vanducng/skills/issues/375)) ([0fd6c85](https://github.com/vanducng/skills/commit/0fd6c85ac191e80057d85b226a2c5fb410ec384b))
* **issue-invoice:** monthly hourly invoicing from PRs and tickets ([#386](https://github.com/vanducng/skills/issues/386)) ([da4df9a](https://github.com/vanducng/skills/commit/da4df9a68b40575e0e3eb3011792d71a517ea39d))
* **jira:** add local project rule profiles ([#278](https://github.com/vanducng/skills/issues/278)) ([662bbbe](https://github.com/vanducng/skills/commit/662bbbe8799c33527be0e059d5aeff1b69ef8b1d))
* **jira:** support inline image comments ([#340](https://github.com/vanducng/skills/issues/340)) ([ac3495c](https://github.com/vanducng/skills/commit/ac3495c159e1cd68445cd8427e77cf5b6d66c968))
* **miucr:** document --mode review|checks reporter ([4daf4e6](https://github.com/vanducng/skills/commit/4daf4e63de0a4127084a7b1482a4925d9e1239c8))
* **miucr:** document --walkthrough-diagram + --min-severity + the review walkthrough ([5f17cbe](https://github.com/vanducng/skills/commit/5f17cbe6a3360c30f58b13bc876187a869fe6042))
* **miucr:** document -o sarif/pretty, --filter-mode, --sarif-out ([38caaae](https://github.com/vanducng/skills/commit/38caaaed058c108e00c7d681c331d188fa4c1e00))
* **miucr:** document [review] category_urls (rule-link) ([bfd56d7](https://github.com/vanducng/skills/commit/bfd56d78842eaf237f24a4eb82f92714e6afd38f))
* **miucr:** document codex model config + summary blocks + incremental + stack rules ([e564767](https://github.com/vanducng/skills/commit/e5647676919e2b40b64e8f5976cba5d906af980b))
* **miucr:** document finding title + rule grounding in the output contract ([750b8d2](https://github.com/vanducng/skills/commit/750b8d2375dc78dc6a341b3363df5bfe5fe81d9a))
* **miucr:** document hybrid PR review loop ([6ef1de4](https://github.com/vanducng/skills/commit/6ef1de4341950a0e001af002785f3abc1f8723a1))
* **miucr:** document miucr history (list/show/prune) + --no-save ([d0a87dc](https://github.com/vanducng/skills/commit/d0a87dc6ad629d13e7f366d25e978de932c501ee))
* **miucr:** document miucr upgrade command ([1a4aeea](https://github.com/vanducng/skills/commit/1a4aeea2e53b466f20856c95445601ac14432f2c))
* **miucr:** document review -v/-q progress flags ([7748674](https://github.com/vanducng/skills/commit/7748674daf12a31094059e2dcb16cf676c75fb19))
* **miucr:** init OAuth auth method + cleaner UX ([1880206](https://github.com/vanducng/skills/commit/1880206d940265a054a2a25d7acde9ce5a6e9149))
* **skill-creator:** add skill for authoring agent-ready skills ([#379](https://github.com/vanducng/skills/issues/379)) ([1b41dd1](https://github.com/vanducng/skills/commit/1b41dd117a5f4abedb76f908e55728cb4eee9cbd))
* **skill:** add a local data-science EDA skill ([#274](https://github.com/vanducng/skills/issues/274)) ([d462536](https://github.com/vanducng/skills/commit/d4625366f5e3cf98283e7af96ebe092737c79a1e))
* **skill:** improve Retell mutation guidance ([#358](https://github.com/vanducng/skills/issues/358)) ([15eca14](https://github.com/vanducng/skills/commit/15eca14388468a4365bc3b805b86e59fc1c5c5a9))
* **skills:** add cli-ts and voice-agent skills ([#316](https://github.com/vanducng/skills/issues/316)) ([11f0ab2](https://github.com/vanducng/skills/commit/11f0ab2681447f05c32a31a829e826596ae833e6))
* **skills:** add tech-docs skill ([#349](https://github.com/vanducng/skills/issues/349)) ([e18fd00](https://github.com/vanducng/skills/commit/e18fd00b02fdbe8533900417b51782ccdb4746e8))
* **skills:** added AWS and voice-agent operations ([#335](https://github.com/vanducng/skills/issues/335)) ([4323abd](https://github.com/vanducng/skills/commit/4323abd4ce13e34c0d4ecaf14e28b25fce1cb363))
* **smartsheet:** added safe CLI operator skill ([#345](https://github.com/vanducng/skills/issues/345)) ([1aba150](https://github.com/vanducng/skills/commit/1aba1500a3d9ca88a99eb5b1c5fc8e7d7418d79f))
* source-control Codex subagent definitions under agents/ ([04079e0](https://github.com/vanducng/skills/commit/04079e022584bbcedbcf015a091f3c8018833243))
* standardize local browser driving on agent-browser over CDP ([#304](https://github.com/vanducng/skills/issues/304)) ([51405ee](https://github.com/vanducng/skills/commit/51405eea5042875acdab85a3c3105ca83849aead))
* **superwhisper-cli:** add transcript workflow skill ([#301](https://github.com/vanducng/skills/issues/301)) ([7e77dbe](https://github.com/vanducng/skills/commit/7e77dbe099b97b5434c293900321287c610911c6))
* **superwhisper:** expand dictation diagnostics ([#404](https://github.com/vanducng/skills/issues/404)) ([e9e287e](https://github.com/vanducng/skills/commit/e9e287e3a0af46fbfa10ee847e300651d4564481))
* **tldraw-offline:** added verified artifact workflow ([#295](https://github.com/vanducng/skills/issues/295)) ([d2bd7fe](https://github.com/vanducng/skills/commit/d2bd7fe5510f3a0b778477eaf4d8d7adf57d4d83))
* **vd-cli:** add skill for the vd CLI — vendoring + agent observability ([#293](https://github.com/vanducng/skills/issues/293)) ([3e40715](https://github.com/vanducng/skills/commit/3e40715921f1a3946ac3c7539c2d20459f251ab5))
* **voice-agent:** added environment tag routing ([#332](https://github.com/vanducng/skills/issues/332)) ([0499b70](https://github.com/vanducng/skills/commit/0499b702e5e8a79ba06d22f5dc42e21d5f68100f))
* **workbench:** producer skills auto-claim a feature instead of scratch ([#263](https://github.com/vanducng/skills/issues/263)) ([bdfda7c](https://github.com/vanducng/skills/commit/bdfda7c38d350b89c6601210ab3c63d680a7e6d1))
* **worktree:** rename Herdr panes after create ([#308](https://github.com/vanducng/skills/issues/308)) ([cc8ad7e](https://github.com/vanducng/skills/commit/cc8ad7e9961ac56fc1c698808d5bd4a966e168f9))


### Bug Fixes

* **agents:** route Codex subagents to surviving skills after catalog collapse ([#287](https://github.com/vanducng/skills/issues/287)) ([99391de](https://github.com/vanducng/skills/commit/99391de4a24fb39023d4cb7ebb1aa7d20654925d))
* ban claude session links in PRs; document herd-worktree scout-block collision ([#299](https://github.com/vanducng/skills/issues/299)) ([05b54ba](https://github.com/vanducng/skills/commit/05b54babeda0c625c3a86a82c0fdc7ccf8587ca6))
* **braze:** document file-only credential resolution and array flag trap ([ba17413](https://github.com/vanducng/skills/commit/ba17413ac7dc9cc32e74c01baf50db97dae4958f))
* **cli-ts:** harden automated release guidance ([#322](https://github.com/vanducng/skills/issues/322)) ([f254cb5](https://github.com/vanducng/skills/commit/f254cb589603470910544ab46b33986c0ef5a0ad))
* **cli-ts:** harden npm audit triage ([#337](https://github.com/vanducng/skills/issues/337)) ([4edc4fe](https://github.com/vanducng/skills/commit/4edc4fe8d8561b1b8ff8111ae161ca4556f27853))
* **cli-ts:** make provider folders conditional ([#360](https://github.com/vanducng/skills/issues/360)) ([7a983a6](https://github.com/vanducng/skills/commit/7a983a610fad143fb513f0b79de25bbd549afdc6))
* **cook:** resolve relative .workbench plan paths from linked worktrees ([#284](https://github.com/vanducng/skills/issues/284)) ([0de9b66](https://github.com/vanducng/skills/commit/0de9b661f07b0aff83fcfaed50e589545d6b3e8b))
* **debug:** require causal proof before confirmation ([#326](https://github.com/vanducng/skills/issues/326)) ([e1e390f](https://github.com/vanducng/skills/commit/e1e390fd08c0d2f50d3d1dd2d8dc14246c1fa69b))
* **diagram:** allowed codex PNG without OpenRouter key ([cca93b8](https://github.com/vanducng/skills/commit/cca93b8f71d2548696dde92904d69119d63997c5))
* **diagram:** rejected stray generated lines ([a95d0c3](https://github.com/vanducng/skills/commit/a95d0c369fa282f57c7d27fb89aeecb4e4f2a7bc))
* **docs:** center navigation shell ([#343](https://github.com/vanducng/skills/issues/343)) ([375a3ce](https://github.com/vanducng/skills/commit/375a3ce5e06b763008e78a3ec372ce1dea1d11d2))
* **docs:** restore shell spacing ([#346](https://github.com/vanducng/skills/issues/346)) ([14cfa3b](https://github.com/vanducng/skills/commit/14cfa3b0e7931ab913ec9b65c8e8e9757383ccab))
* **docs:** restore Starlight layout ([#341](https://github.com/vanducng/skills/issues/341)) ([10d9748](https://github.com/vanducng/skills/commit/10d974879d67eb0205e0a869d8d3983c52015e2c))
* **ego-browser:** support active runtime helpers ([#320](https://github.com/vanducng/skills/issues/320)) ([a12c300](https://github.com/vanducng/skills/commit/a12c3008fc2df32bc188d556f1d36c3a18d15ae2))
* **git:** treat pending pr checks as retry and prefer --body-file ([#427](https://github.com/vanducng/skills/issues/427)) ([8d05845](https://github.com/vanducng/skills/commit/8d05845a0c8577601f21514135e371814d744085))
* **herd-worktree,ego-browser:** document worktree-isolation Bash guard ([#409](https://github.com/vanducng/skills/issues/409)) ([337e025](https://github.com/vanducng/skills/commit/337e025d747b4ca8e1a83af87b3bd5f48542e03d))
* **herd-worktree:** document vite manifest setup ([#233](https://github.com/vanducng/skills/issues/233)) ([beaae7a](https://github.com/vanducng/skills/commit/beaae7a4dcbea5844eafcf2001d14f7796ca8735))
* **herdr:** corrected license and repo after the 0.8.0 upstream changes ([#393](https://github.com/vanducng/skills/issues/393)) ([aab1aaf](https://github.com/vanducng/skills/commit/aab1aafc8c9ca7f084ebbe0e462c97f11e9a743b))
* **hooks:** anchor umbrella at cwd when no git root ([#261](https://github.com/vanducng/skills/issues/261)) ([bd56b5f](https://github.com/vanducng/skills/commit/bd56b5f8428d094840c403a2a5a23e7d712db5bb))
* **hooks:** emit Codex-compatible UserPromptSubmit output ([77e1f75](https://github.com/vanducng/skills/commit/77e1f7575318218dc94918e96b70f7227c5c8d26))
* **hooks:** resolve merge-guard repo from the command, not just session cwd ([11d46ae](https://github.com/vanducng/skills/commit/11d46ae3271d45b2609a447e43852090282badae))
* **hooks:** stop scout-block false-positives; keep deep-mode agent schemas minimal ([#279](https://github.com/vanducng/skills/issues/279)) ([69a75ce](https://github.com/vanducng/skills/commit/69a75ce6a107da85e62df57e9200f024be5e8346))
* **jira,miudb:** clarify short-flag doc gaps found by skill audit ([#371](https://github.com/vanducng/skills/issues/371)) ([b31c7f2](https://github.com/vanducng/skills/commit/b31c7f2c2b6115c9343f97b6923b106cf1f62827))
* **jira:** document issue-create hang risk despite --no-input ([#384](https://github.com/vanducng/skills/issues/384)) ([7e1776b](https://github.com/vanducng/skills/commit/7e1776b3d024bf26ef8d175a5846237585636b3f))
* let codex diagrams skip openrouter key ([f72d927](https://github.com/vanducng/skills/commit/f72d927b58db72e4df21c7554ceecd9aafe205a0))
* **miucr,voice-agent:** close skill-audit trigger and timeout gaps ([#391](https://github.com/vanducng/skills/issues/391)) ([e1c2956](https://github.com/vanducng/skills/commit/e1c2956fd471e116ea278e1fe0be54b94db276df))
* **miucr:** document the self-approval dead end on your own PR ([a5eb111](https://github.com/vanducng/skills/commit/a5eb111a262072f9c1feb0940d50db4edde63022))
* **miucr:** example context_files -&gt; AGENTS.md (drop dangling docs/architecture.md) ([591eb94](https://github.com/vanducng/skills/commit/591eb948cbd8577583d3c4fb91d84ad07c8dea1e))
* **observability:** corrected recent skill error audits ([#297](https://github.com/vanducng/skills/issues/297)) ([a50575f](https://github.com/vanducng/skills/commit/a50575f2475b9b0fa6ca9898104420b222511e24))
* reject stray diagram lines ([15632d7](https://github.com/vanducng/skills/commit/15632d761c91bb626bd0bbfad72c6dcf8c97ae59))
* **ship:** add staging as a recognized ship target in the description ([#356](https://github.com/vanducng/skills/issues/356)) ([06c60d6](https://github.com/vanducng/skills/commit/06c60d6c5b4b75a4d34fda7a1665f34737712ee1))
* **ship:** block merge on active reviewers ([#396](https://github.com/vanducng/skills/issues/396)) ([f36382c](https://github.com/vanducng/skills/commit/f36382c0ba50651a4ff4b2bcb656bc2a8efe38b2))
* **ship:** resolve every review thread, not just the actionable ones ([e62bc55](https://github.com/vanducng/skills/commit/e62bc554c5d607931400171cc389a111e3b8bb16))
* **skill-audit:** stop misattributing unrecognized Skill calls to prior skill ([a760bfc](https://github.com/vanducng/skills/commit/a760bfc95afd4023273cc25015c640e739148297))
* **skills:** normalized frontmatter, cross-refs, and descriptions ([#420](https://github.com/vanducng/skills/issues/420)) ([c83d21b](https://github.com/vanducng/skills/commit/c83d21b2dbaa9c28215170af774e787e7787d5f1))
* **tech-docs:** keep header search clickable ([#354](https://github.com/vanducng/skills/issues/354)) ([4b9418f](https://github.com/vanducng/skills/commit/4b9418fdcc057236dba670f0854160920918b916))
* **tech-docs:** scope search trigger sizing ([#352](https://github.com/vanducng/skills/issues/352)) ([0cdd412](https://github.com/vanducng/skills/commit/0cdd4122ea6871bc68c2484f070e615c654e2cf2))
* **vd-cli:** document secret-safe hook deployment ([#328](https://github.com/vanducng/skills/issues/328)) ([5b69843](https://github.com/vanducng/skills/commit/5b69843c19161900118581ddb7cea52743be32fe))
* **voice-agent:** clarified saved login authentication ([#318](https://github.com/vanducng/skills/issues/318)) ([a2bf71d](https://github.com/vanducng/skills/commit/a2bf71d27e8b334e5f4057063588969832501541))
* **worktree:** document detach before removing base-branch checkout ([#240](https://github.com/vanducng/skills/issues/240)) ([85e4ef2](https://github.com/vanducng/skills/commit/85e4ef23ba589d83373d319d4b90e39fbbac026f))
* **worktree:** document dirty remove branch cleanup ([#236](https://github.com/vanducng/skills/issues/236)) ([44f3f45](https://github.com/vanducng/skills/commit/44f3f4590121a630b3f871a12ff90c034e576085))
* **worktree:** document the base-branch squat that blocks the main checkout ([e4537e9](https://github.com/vanducng/skills/commit/e4537e990018acd451ca9e2b88e6dec2c5d11206))

## [1.6.0](https://github.com/vanducng/skills/compare/v1.5.0...v1.6.0) (2026-08-18)


### Features

* add codex-workflow skill ([8af7632](https://github.com/vanducng/skills/commit/8af7632fc1b958ab27e02e017928f20eb92e5b5c))
* add interview skill and wire it into the delivery spine ([9ed9be9](https://github.com/vanducng/skills/commit/9ed9be9540b88ec318cede62850d25e2e6459d7b))
* add skill-audit skill ([#286](https://github.com/vanducng/skills/issues/286)) ([77e2152](https://github.com/vanducng/skills/commit/77e21522915f99a5991c112f2a4fa4ea7420ba02))
* add zero-tech-debt and code-refactor-review skills ([#369](https://github.com/vanducng/skills/issues/369)) ([d32acfe](https://github.com/vanducng/skills/commit/d32acfe2942127e93d33a75ba61b85fe843eb140))
* added diagram skill ([3e66cdc](https://github.com/vanducng/skills/commit/3e66cdc0ecf000c27bc34350c73d71409fbb42d1))
* **agent-readiness:** score and remediate a repo's readiness for AI agents ([#381](https://github.com/vanducng/skills/issues/381)) ([4ade8ef](https://github.com/vanducng/skills/commit/4ade8ef164a955b57ce72e7c870166d9378244f5))
* **agents:** track Claude Code subagent definitions beside the Codex TOMLs ([#290](https://github.com/vanducng/skills/issues/290)) ([5ac4084](https://github.com/vanducng/skills/commit/5ac4084995ac8c42b3b0f1e8c791cae795fb50d6))
* **aws:** add AWS CLI operations skill ([#323](https://github.com/vanducng/skills/issues/323)) ([46fb15f](https://github.com/vanducng/skills/commit/46fb15f53c9dd3c61497e8d9aeb9c95cb52e9aea))
* **braze:** add Braze CLI operations skill ([#362](https://github.com/vanducng/skills/issues/362)) ([97a1217](https://github.com/vanducng/skills/commit/97a12175007924cf63c3eaa6fd4cf0e0d2362c94))
* **braze:** documented persistent login ([#364](https://github.com/vanducng/skills/issues/364)) ([4a7b2f0](https://github.com/vanducng/skills/commit/4a7b2f0db1e8ff987e47232f3bfca50e63990810))
* **braze:** guide interactive login and retries ([#366](https://github.com/vanducng/skills/issues/366)) ([089bc69](https://github.com/vanducng/skills/commit/089bc69fb6e4e79e0d9e63ee5e9c421a2032e00d))
* **browser:** added ego-browser and teardown guidance ([#306](https://github.com/vanducng/skills/issues/306)) ([06ea5e6](https://github.com/vanducng/skills/commit/06ea5e6e1488a7461dc01f8f65172cabe99da5bf))
* consolidate golang micro-skills and adopt devops with literal triggers ([#280](https://github.com/vanducng/skills/issues/280)) ([b1acebc](https://github.com/vanducng/skills/commit/b1acebc735145febadac1404fc9efce579e04e01))
* **diagram:** support workbench visuals and reference images ([5e9cae9](https://github.com/vanducng/skills/commit/5e9cae949e31157df473982ebdd0eedbbe9dab7d))
* **ego-browser:** add google-sheets learning for reliable cell writes ([7c1bb8d](https://github.com/vanducng/skills/commit/7c1bb8d7e28e2f7437bce5ba2c7a1fe5bafe89ba))
* **ego-browser:** confirm completed space cleanup ([#310](https://github.com/vanducng/skills/issues/310)) ([47fadb5](https://github.com/vanducng/skills/commit/47fadb57c2249754acb3b183a0a0d1cbd70e2673))
* **graphify:** track graphify v0.8.49 ([#270](https://github.com/vanducng/skills/issues/270)) ([d0b738c](https://github.com/vanducng/skills/commit/d0b738c3900a431187f14fd63821d6ecf13537f7))
* **hooks:** add Grok notify and dual-format tool envelopes ([#407](https://github.com/vanducng/skills/issues/407)) ([42af969](https://github.com/vanducng/skills/commit/42af969db6aee3706cb59bffd9e8a4e25e147034))
* **hooks:** name Herdr panes from first prompt ([#330](https://github.com/vanducng/skills/issues/330)) ([771e739](https://github.com/vanducng/skills/commit/771e739655da55a0fea41d344312c42020c156ef))
* **hooks:** ported all hooks to Python and fixed dual-runtime skill gaps ([#276](https://github.com/vanducng/skills/issues/276)) ([6f1e7cf](https://github.com/vanducng/skills/commit/6f1e7cfc7e5886f77a0abcf99a0ddf24ad00e21f))
* **hooks:** traced Claude Code, Codex, and pi sessions to Langfuse ([#375](https://github.com/vanducng/skills/issues/375)) ([0fd6c85](https://github.com/vanducng/skills/commit/0fd6c85ac191e80057d85b226a2c5fb410ec384b))
* **issue-invoice:** monthly hourly invoicing from PRs and tickets ([#386](https://github.com/vanducng/skills/issues/386)) ([da4df9a](https://github.com/vanducng/skills/commit/da4df9a68b40575e0e3eb3011792d71a517ea39d))
* **jira:** add local project rule profiles ([#278](https://github.com/vanducng/skills/issues/278)) ([662bbbe](https://github.com/vanducng/skills/commit/662bbbe8799c33527be0e059d5aeff1b69ef8b1d))
* **jira:** support inline image comments ([#340](https://github.com/vanducng/skills/issues/340)) ([ac3495c](https://github.com/vanducng/skills/commit/ac3495c159e1cd68445cd8427e77cf5b6d66c968))
* **miucr:** document --mode review|checks reporter ([4daf4e6](https://github.com/vanducng/skills/commit/4daf4e63de0a4127084a7b1482a4925d9e1239c8))
* **miucr:** document --walkthrough-diagram + --min-severity + the review walkthrough ([5f17cbe](https://github.com/vanducng/skills/commit/5f17cbe6a3360c30f58b13bc876187a869fe6042))
* **miucr:** document -o sarif/pretty, --filter-mode, --sarif-out ([38caaae](https://github.com/vanducng/skills/commit/38caaaed058c108e00c7d681c331d188fa4c1e00))
* **miucr:** document [review] category_urls (rule-link) ([bfd56d7](https://github.com/vanducng/skills/commit/bfd56d78842eaf237f24a4eb82f92714e6afd38f))
* **miucr:** document codex model config + summary blocks + incremental + stack rules ([e564767](https://github.com/vanducng/skills/commit/e5647676919e2b40b64e8f5976cba5d906af980b))
* **miucr:** document finding title + rule grounding in the output contract ([750b8d2](https://github.com/vanducng/skills/commit/750b8d2375dc78dc6a341b3363df5bfe5fe81d9a))
* **miucr:** document hybrid PR review loop ([6ef1de4](https://github.com/vanducng/skills/commit/6ef1de4341950a0e001af002785f3abc1f8723a1))
* **miucr:** document miucr history (list/show/prune) + --no-save ([d0a87dc](https://github.com/vanducng/skills/commit/d0a87dc6ad629d13e7f366d25e978de932c501ee))
* **miucr:** document miucr upgrade command ([1a4aeea](https://github.com/vanducng/skills/commit/1a4aeea2e53b466f20856c95445601ac14432f2c))
* **miucr:** document review -v/-q progress flags ([7748674](https://github.com/vanducng/skills/commit/7748674daf12a31094059e2dcb16cf676c75fb19))
* **miucr:** init OAuth auth method + cleaner UX ([1880206](https://github.com/vanducng/skills/commit/1880206d940265a054a2a25d7acde9ce5a6e9149))
* **skill-creator:** add skill for authoring agent-ready skills ([#379](https://github.com/vanducng/skills/issues/379)) ([1b41dd1](https://github.com/vanducng/skills/commit/1b41dd117a5f4abedb76f908e55728cb4eee9cbd))
* **skill:** add a local data-science EDA skill ([#274](https://github.com/vanducng/skills/issues/274)) ([d462536](https://github.com/vanducng/skills/commit/d4625366f5e3cf98283e7af96ebe092737c79a1e))
* **skill:** improve Retell mutation guidance ([#358](https://github.com/vanducng/skills/issues/358)) ([15eca14](https://github.com/vanducng/skills/commit/15eca14388468a4365bc3b805b86e59fc1c5c5a9))
* **skills:** add cli-ts and voice-agent skills ([#316](https://github.com/vanducng/skills/issues/316)) ([11f0ab2](https://github.com/vanducng/skills/commit/11f0ab2681447f05c32a31a829e826596ae833e6))
* **skills:** add tech-docs skill ([#349](https://github.com/vanducng/skills/issues/349)) ([e18fd00](https://github.com/vanducng/skills/commit/e18fd00b02fdbe8533900417b51782ccdb4746e8))
* **skills:** added AWS and voice-agent operations ([#335](https://github.com/vanducng/skills/issues/335)) ([4323abd](https://github.com/vanducng/skills/commit/4323abd4ce13e34c0d4ecaf14e28b25fce1cb363))
* **smartsheet:** added safe CLI operator skill ([#345](https://github.com/vanducng/skills/issues/345)) ([1aba150](https://github.com/vanducng/skills/commit/1aba1500a3d9ca88a99eb5b1c5fc8e7d7418d79f))
* source-control Codex subagent definitions under agents/ ([04079e0](https://github.com/vanducng/skills/commit/04079e022584bbcedbcf015a091f3c8018833243))
* standardize local browser driving on agent-browser over CDP ([#304](https://github.com/vanducng/skills/issues/304)) ([51405ee](https://github.com/vanducng/skills/commit/51405eea5042875acdab85a3c3105ca83849aead))
* **superwhisper-cli:** add transcript workflow skill ([#301](https://github.com/vanducng/skills/issues/301)) ([7e77dbe](https://github.com/vanducng/skills/commit/7e77dbe099b97b5434c293900321287c610911c6))
* **superwhisper:** expand dictation diagnostics ([#404](https://github.com/vanducng/skills/issues/404)) ([e9e287e](https://github.com/vanducng/skills/commit/e9e287e3a0af46fbfa10ee847e300651d4564481))
* **tldraw-offline:** added verified artifact workflow ([#295](https://github.com/vanducng/skills/issues/295)) ([d2bd7fe](https://github.com/vanducng/skills/commit/d2bd7fe5510f3a0b778477eaf4d8d7adf57d4d83))
* **vd-cli:** add skill for the vd CLI — vendoring + agent observability ([#293](https://github.com/vanducng/skills/issues/293)) ([3e40715](https://github.com/vanducng/skills/commit/3e40715921f1a3946ac3c7539c2d20459f251ab5))
* **voice-agent:** added environment tag routing ([#332](https://github.com/vanducng/skills/issues/332)) ([0499b70](https://github.com/vanducng/skills/commit/0499b702e5e8a79ba06d22f5dc42e21d5f68100f))
* **workbench:** producer skills auto-claim a feature instead of scratch ([#263](https://github.com/vanducng/skills/issues/263)) ([bdfda7c](https://github.com/vanducng/skills/commit/bdfda7c38d350b89c6601210ab3c63d680a7e6d1))
* **worktree:** hand off Laravel Herd setup ([d5cd0f0](https://github.com/vanducng/skills/commit/d5cd0f0e82b16850b2e7df9c7e7928c6c30dfbd4))
* **worktree:** rename Herdr panes after create ([#308](https://github.com/vanducng/skills/issues/308)) ([cc8ad7e](https://github.com/vanducng/skills/commit/cc8ad7e9961ac56fc1c698808d5bd4a966e168f9))


### Bug Fixes

* **agents:** route Codex subagents to surviving skills after catalog collapse ([#287](https://github.com/vanducng/skills/issues/287)) ([99391de](https://github.com/vanducng/skills/commit/99391de4a24fb39023d4cb7ebb1aa7d20654925d))
* ban claude session links in PRs; document herd-worktree scout-block collision ([#299](https://github.com/vanducng/skills/issues/299)) ([05b54ba](https://github.com/vanducng/skills/commit/05b54babeda0c625c3a86a82c0fdc7ccf8587ca6))
* **braze:** document file-only credential resolution and array flag trap ([ba17413](https://github.com/vanducng/skills/commit/ba17413ac7dc9cc32e74c01baf50db97dae4958f))
* **cli-ts:** harden automated release guidance ([#322](https://github.com/vanducng/skills/issues/322)) ([f254cb5](https://github.com/vanducng/skills/commit/f254cb589603470910544ab46b33986c0ef5a0ad))
* **cli-ts:** harden npm audit triage ([#337](https://github.com/vanducng/skills/issues/337)) ([4edc4fe](https://github.com/vanducng/skills/commit/4edc4fe8d8561b1b8ff8111ae161ca4556f27853))
* **cli-ts:** make provider folders conditional ([#360](https://github.com/vanducng/skills/issues/360)) ([7a983a6](https://github.com/vanducng/skills/commit/7a983a610fad143fb513f0b79de25bbd549afdc6))
* **cook:** resolve relative .workbench plan paths from linked worktrees ([#284](https://github.com/vanducng/skills/issues/284)) ([0de9b66](https://github.com/vanducng/skills/commit/0de9b661f07b0aff83fcfaed50e589545d6b3e8b))
* **debug:** require causal proof before confirmation ([#326](https://github.com/vanducng/skills/issues/326)) ([e1e390f](https://github.com/vanducng/skills/commit/e1e390fd08c0d2f50d3d1dd2d8dc14246c1fa69b))
* **diagram:** allowed codex PNG without OpenRouter key ([cca93b8](https://github.com/vanducng/skills/commit/cca93b8f71d2548696dde92904d69119d63997c5))
* **diagram:** rejected stray generated lines ([a95d0c3](https://github.com/vanducng/skills/commit/a95d0c369fa282f57c7d27fb89aeecb4e4f2a7bc))
* **docs:** center navigation shell ([#343](https://github.com/vanducng/skills/issues/343)) ([375a3ce](https://github.com/vanducng/skills/commit/375a3ce5e06b763008e78a3ec372ce1dea1d11d2))
* **docs:** restore shell spacing ([#346](https://github.com/vanducng/skills/issues/346)) ([14cfa3b](https://github.com/vanducng/skills/commit/14cfa3b0e7931ab913ec9b65c8e8e9757383ccab))
* **docs:** restore Starlight layout ([#341](https://github.com/vanducng/skills/issues/341)) ([10d9748](https://github.com/vanducng/skills/commit/10d974879d67eb0205e0a869d8d3983c52015e2c))
* **ego-browser:** support active runtime helpers ([#320](https://github.com/vanducng/skills/issues/320)) ([a12c300](https://github.com/vanducng/skills/commit/a12c3008fc2df32bc188d556f1d36c3a18d15ae2))
* **git:** treat pending pr checks as retry and prefer --body-file ([#427](https://github.com/vanducng/skills/issues/427)) ([8d05845](https://github.com/vanducng/skills/commit/8d05845a0c8577601f21514135e371814d744085))
* **herd-worktree,ego-browser:** document worktree-isolation Bash guard ([#409](https://github.com/vanducng/skills/issues/409)) ([337e025](https://github.com/vanducng/skills/commit/337e025d747b4ca8e1a83af87b3bd5f48542e03d))
* **herd-worktree:** document vite manifest setup ([#233](https://github.com/vanducng/skills/issues/233)) ([beaae7a](https://github.com/vanducng/skills/commit/beaae7a4dcbea5844eafcf2001d14f7796ca8735))
* **herdr:** corrected license and repo after the 0.8.0 upstream changes ([#393](https://github.com/vanducng/skills/issues/393)) ([aab1aaf](https://github.com/vanducng/skills/commit/aab1aafc8c9ca7f084ebbe0e462c97f11e9a743b))
* **hooks:** anchor umbrella at cwd when no git root ([#261](https://github.com/vanducng/skills/issues/261)) ([bd56b5f](https://github.com/vanducng/skills/commit/bd56b5f8428d094840c403a2a5a23e7d712db5bb))
* **hooks:** emit Codex-compatible UserPromptSubmit output ([77e1f75](https://github.com/vanducng/skills/commit/77e1f7575318218dc94918e96b70f7227c5c8d26))
* **hooks:** resolve merge-guard repo from the command, not just session cwd ([11d46ae](https://github.com/vanducng/skills/commit/11d46ae3271d45b2609a447e43852090282badae))
* **hooks:** stop scout-block false-positives; keep deep-mode agent schemas minimal ([#279](https://github.com/vanducng/skills/issues/279)) ([69a75ce](https://github.com/vanducng/skills/commit/69a75ce6a107da85e62df57e9200f024be5e8346))
* **jira,miudb:** clarify short-flag doc gaps found by skill audit ([#371](https://github.com/vanducng/skills/issues/371)) ([b31c7f2](https://github.com/vanducng/skills/commit/b31c7f2c2b6115c9343f97b6923b106cf1f62827))
* **jira:** document issue-create hang risk despite --no-input ([#384](https://github.com/vanducng/skills/issues/384)) ([7e1776b](https://github.com/vanducng/skills/commit/7e1776b3d024bf26ef8d175a5846237585636b3f))
* let codex diagrams skip openrouter key ([f72d927](https://github.com/vanducng/skills/commit/f72d927b58db72e4df21c7554ceecd9aafe205a0))
* **miucr,voice-agent:** close skill-audit trigger and timeout gaps ([#391](https://github.com/vanducng/skills/issues/391)) ([e1c2956](https://github.com/vanducng/skills/commit/e1c2956fd471e116ea278e1fe0be54b94db276df))
* **miucr:** document the self-approval dead end on your own PR ([a5eb111](https://github.com/vanducng/skills/commit/a5eb111a262072f9c1feb0940d50db4edde63022))
* **miucr:** example context_files -&gt; AGENTS.md (drop dangling docs/architecture.md) ([591eb94](https://github.com/vanducng/skills/commit/591eb948cbd8577583d3c4fb91d84ad07c8dea1e))
* **observability:** corrected recent skill error audits ([#297](https://github.com/vanducng/skills/issues/297)) ([a50575f](https://github.com/vanducng/skills/commit/a50575f2475b9b0fa6ca9898104420b222511e24))
* reject stray diagram lines ([15632d7](https://github.com/vanducng/skills/commit/15632d761c91bb626bd0bbfad72c6dcf8c97ae59))
* **ship:** add staging as a recognized ship target in the description ([#356](https://github.com/vanducng/skills/issues/356)) ([06c60d6](https://github.com/vanducng/skills/commit/06c60d6c5b4b75a4d34fda7a1665f34737712ee1))
* **ship:** block merge on active reviewers ([#396](https://github.com/vanducng/skills/issues/396)) ([f36382c](https://github.com/vanducng/skills/commit/f36382c0ba50651a4ff4b2bcb656bc2a8efe38b2))
* **ship:** resolve every review thread, not just the actionable ones ([e62bc55](https://github.com/vanducng/skills/commit/e62bc554c5d607931400171cc389a111e3b8bb16))
* **skill-audit:** stop misattributing unrecognized Skill calls to prior skill ([a760bfc](https://github.com/vanducng/skills/commit/a760bfc95afd4023273cc25015c640e739148297))
* **skills:** normalized frontmatter, cross-refs, and descriptions ([#420](https://github.com/vanducng/skills/issues/420)) ([c83d21b](https://github.com/vanducng/skills/commit/c83d21b2dbaa9c28215170af774e787e7787d5f1))
* **tech-docs:** keep header search clickable ([#354](https://github.com/vanducng/skills/issues/354)) ([4b9418f](https://github.com/vanducng/skills/commit/4b9418fdcc057236dba670f0854160920918b916))
* **tech-docs:** scope search trigger sizing ([#352](https://github.com/vanducng/skills/issues/352)) ([0cdd412](https://github.com/vanducng/skills/commit/0cdd4122ea6871bc68c2484f070e615c654e2cf2))
* **vd-cli:** document secret-safe hook deployment ([#328](https://github.com/vanducng/skills/issues/328)) ([5b69843](https://github.com/vanducng/skills/commit/5b69843c19161900118581ddb7cea52743be32fe))
* **voice-agent:** clarified saved login authentication ([#318](https://github.com/vanducng/skills/issues/318)) ([a2bf71d](https://github.com/vanducng/skills/commit/a2bf71d27e8b334e5f4057063588969832501541))
* **worktree:** document detach before removing base-branch checkout ([#240](https://github.com/vanducng/skills/issues/240)) ([85e4ef2](https://github.com/vanducng/skills/commit/85e4ef23ba589d83373d319d4b90e39fbbac026f))
* **worktree:** document dirty remove branch cleanup ([#236](https://github.com/vanducng/skills/issues/236)) ([44f3f45](https://github.com/vanducng/skills/commit/44f3f4590121a630b3f871a12ff90c034e576085))
* **worktree:** document the base-branch squat that blocks the main checkout ([e4537e9](https://github.com/vanducng/skills/commit/e4537e990018acd451ca9e2b88e6dec2c5d11206))

## [1.5.0](https://github.com/vanducng/skills/compare/v1.4.0...v1.5.0) (2026-08-18)


### Features

* add codex-workflow skill ([8af7632](https://github.com/vanducng/skills/commit/8af7632fc1b958ab27e02e017928f20eb92e5b5c))
* add interview skill and wire it into the delivery spine ([9ed9be9](https://github.com/vanducng/skills/commit/9ed9be9540b88ec318cede62850d25e2e6459d7b))
* add skill-audit skill ([#286](https://github.com/vanducng/skills/issues/286)) ([77e2152](https://github.com/vanducng/skills/commit/77e21522915f99a5991c112f2a4fa4ea7420ba02))
* add zero-tech-debt and code-refactor-review skills ([#369](https://github.com/vanducng/skills/issues/369)) ([d32acfe](https://github.com/vanducng/skills/commit/d32acfe2942127e93d33a75ba61b85fe843eb140))
* added diagram skill ([3e66cdc](https://github.com/vanducng/skills/commit/3e66cdc0ecf000c27bc34350c73d71409fbb42d1))
* **agent-readiness:** score and remediate a repo's readiness for AI agents ([#381](https://github.com/vanducng/skills/issues/381)) ([4ade8ef](https://github.com/vanducng/skills/commit/4ade8ef164a955b57ce72e7c870166d9378244f5))
* **agents:** track Claude Code subagent definitions beside the Codex TOMLs ([#290](https://github.com/vanducng/skills/issues/290)) ([5ac4084](https://github.com/vanducng/skills/commit/5ac4084995ac8c42b3b0f1e8c791cae795fb50d6))
* **aws:** add AWS CLI operations skill ([#323](https://github.com/vanducng/skills/issues/323)) ([46fb15f](https://github.com/vanducng/skills/commit/46fb15f53c9dd3c61497e8d9aeb9c95cb52e9aea))
* **braze:** add Braze CLI operations skill ([#362](https://github.com/vanducng/skills/issues/362)) ([97a1217](https://github.com/vanducng/skills/commit/97a12175007924cf63c3eaa6fd4cf0e0d2362c94))
* **braze:** documented persistent login ([#364](https://github.com/vanducng/skills/issues/364)) ([4a7b2f0](https://github.com/vanducng/skills/commit/4a7b2f0db1e8ff987e47232f3bfca50e63990810))
* **braze:** guide interactive login and retries ([#366](https://github.com/vanducng/skills/issues/366)) ([089bc69](https://github.com/vanducng/skills/commit/089bc69fb6e4e79e0d9e63ee5e9c421a2032e00d))
* **browser:** added ego-browser and teardown guidance ([#306](https://github.com/vanducng/skills/issues/306)) ([06ea5e6](https://github.com/vanducng/skills/commit/06ea5e6e1488a7461dc01f8f65172cabe99da5bf))
* consolidate golang micro-skills and adopt devops with literal triggers ([#280](https://github.com/vanducng/skills/issues/280)) ([b1acebc](https://github.com/vanducng/skills/commit/b1acebc735145febadac1404fc9efce579e04e01))
* **diagram:** support workbench visuals and reference images ([5e9cae9](https://github.com/vanducng/skills/commit/5e9cae949e31157df473982ebdd0eedbbe9dab7d))
* **ego-browser:** add google-sheets learning for reliable cell writes ([7c1bb8d](https://github.com/vanducng/skills/commit/7c1bb8d7e28e2f7437bce5ba2c7a1fe5bafe89ba))
* **ego-browser:** confirm completed space cleanup ([#310](https://github.com/vanducng/skills/issues/310)) ([47fadb5](https://github.com/vanducng/skills/commit/47fadb57c2249754acb3b183a0a0d1cbd70e2673))
* **graphify:** track graphify v0.8.49 ([#270](https://github.com/vanducng/skills/issues/270)) ([d0b738c](https://github.com/vanducng/skills/commit/d0b738c3900a431187f14fd63821d6ecf13537f7))
* **hooks:** add Grok notify and dual-format tool envelopes ([#407](https://github.com/vanducng/skills/issues/407)) ([42af969](https://github.com/vanducng/skills/commit/42af969db6aee3706cb59bffd9e8a4e25e147034))
* **hooks:** name Herdr panes from first prompt ([#330](https://github.com/vanducng/skills/issues/330)) ([771e739](https://github.com/vanducng/skills/commit/771e739655da55a0fea41d344312c42020c156ef))
* **hooks:** ported all hooks to Python and fixed dual-runtime skill gaps ([#276](https://github.com/vanducng/skills/issues/276)) ([6f1e7cf](https://github.com/vanducng/skills/commit/6f1e7cfc7e5886f77a0abcf99a0ddf24ad00e21f))
* **hooks:** traced Claude Code, Codex, and pi sessions to Langfuse ([#375](https://github.com/vanducng/skills/issues/375)) ([0fd6c85](https://github.com/vanducng/skills/commit/0fd6c85ac191e80057d85b226a2c5fb410ec384b))
* **issue-invoice:** monthly hourly invoicing from PRs and tickets ([#386](https://github.com/vanducng/skills/issues/386)) ([da4df9a](https://github.com/vanducng/skills/commit/da4df9a68b40575e0e3eb3011792d71a517ea39d))
* **jira:** add local project rule profiles ([#278](https://github.com/vanducng/skills/issues/278)) ([662bbbe](https://github.com/vanducng/skills/commit/662bbbe8799c33527be0e059d5aeff1b69ef8b1d))
* **jira:** support inline image comments ([#340](https://github.com/vanducng/skills/issues/340)) ([ac3495c](https://github.com/vanducng/skills/commit/ac3495c159e1cd68445cd8427e77cf5b6d66c968))
* **miucr:** add miucr skill for miu-cr v0.11.0 ([784d1e4](https://github.com/vanducng/skills/commit/784d1e4fd90d8753f8d8f77b62eef5d3872ec553))
* **miucr:** document --mode review|checks reporter ([4daf4e6](https://github.com/vanducng/skills/commit/4daf4e63de0a4127084a7b1482a4925d9e1239c8))
* **miucr:** document --walkthrough-diagram + --min-severity + the review walkthrough ([5f17cbe](https://github.com/vanducng/skills/commit/5f17cbe6a3360c30f58b13bc876187a869fe6042))
* **miucr:** document -o sarif/pretty, --filter-mode, --sarif-out ([38caaae](https://github.com/vanducng/skills/commit/38caaaed058c108e00c7d681c331d188fa4c1e00))
* **miucr:** document [review] category_urls (rule-link) ([bfd56d7](https://github.com/vanducng/skills/commit/bfd56d78842eaf237f24a4eb82f92714e6afd38f))
* **miucr:** document codex model config + summary blocks + incremental + stack rules ([e564767](https://github.com/vanducng/skills/commit/e5647676919e2b40b64e8f5976cba5d906af980b))
* **miucr:** document finding title + rule grounding in the output contract ([750b8d2](https://github.com/vanducng/skills/commit/750b8d2375dc78dc6a341b3363df5bfe5fe81d9a))
* **miucr:** document hybrid PR review loop ([6ef1de4](https://github.com/vanducng/skills/commit/6ef1de4341950a0e001af002785f3abc1f8723a1))
* **miucr:** document miucr history (list/show/prune) + --no-save ([d0a87dc](https://github.com/vanducng/skills/commit/d0a87dc6ad629d13e7f366d25e978de932c501ee))
* **miucr:** document miucr upgrade command ([1a4aeea](https://github.com/vanducng/skills/commit/1a4aeea2e53b466f20856c95445601ac14432f2c))
* **miucr:** document review -v/-q progress flags ([7748674](https://github.com/vanducng/skills/commit/7748674daf12a31094059e2dcb16cf676c75fb19))
* **miucr:** init OAuth auth method + cleaner UX ([1880206](https://github.com/vanducng/skills/commit/1880206d940265a054a2a25d7acde9ce5a6e9149))
* **skill-creator:** add skill for authoring agent-ready skills ([#379](https://github.com/vanducng/skills/issues/379)) ([1b41dd1](https://github.com/vanducng/skills/commit/1b41dd117a5f4abedb76f908e55728cb4eee9cbd))
* **skill:** add a local data-science EDA skill ([#274](https://github.com/vanducng/skills/issues/274)) ([d462536](https://github.com/vanducng/skills/commit/d4625366f5e3cf98283e7af96ebe092737c79a1e))
* **skill:** improve Retell mutation guidance ([#358](https://github.com/vanducng/skills/issues/358)) ([15eca14](https://github.com/vanducng/skills/commit/15eca14388468a4365bc3b805b86e59fc1c5c5a9))
* **skills:** add cli-ts and voice-agent skills ([#316](https://github.com/vanducng/skills/issues/316)) ([11f0ab2](https://github.com/vanducng/skills/commit/11f0ab2681447f05c32a31a829e826596ae833e6))
* **skills:** add tech-docs skill ([#349](https://github.com/vanducng/skills/issues/349)) ([e18fd00](https://github.com/vanducng/skills/commit/e18fd00b02fdbe8533900417b51782ccdb4746e8))
* **skills:** added AWS and voice-agent operations ([#335](https://github.com/vanducng/skills/issues/335)) ([4323abd](https://github.com/vanducng/skills/commit/4323abd4ce13e34c0d4ecaf14e28b25fce1cb363))
* **smartsheet:** added safe CLI operator skill ([#345](https://github.com/vanducng/skills/issues/345)) ([1aba150](https://github.com/vanducng/skills/commit/1aba1500a3d9ca88a99eb5b1c5fc8e7d7418d79f))
* source-control Codex subagent definitions under agents/ ([04079e0](https://github.com/vanducng/skills/commit/04079e022584bbcedbcf015a091f3c8018833243))
* standardize local browser driving on agent-browser over CDP ([#304](https://github.com/vanducng/skills/issues/304)) ([51405ee](https://github.com/vanducng/skills/commit/51405eea5042875acdab85a3c3105ca83849aead))
* **superwhisper-cli:** add transcript workflow skill ([#301](https://github.com/vanducng/skills/issues/301)) ([7e77dbe](https://github.com/vanducng/skills/commit/7e77dbe099b97b5434c293900321287c610911c6))
* **superwhisper:** expand dictation diagnostics ([#404](https://github.com/vanducng/skills/issues/404)) ([e9e287e](https://github.com/vanducng/skills/commit/e9e287e3a0af46fbfa10ee847e300651d4564481))
* **tldraw-offline:** added verified artifact workflow ([#295](https://github.com/vanducng/skills/issues/295)) ([d2bd7fe](https://github.com/vanducng/skills/commit/d2bd7fe5510f3a0b778477eaf4d8d7adf57d4d83))
* **vd-cli:** add skill for the vd CLI — vendoring + agent observability ([#293](https://github.com/vanducng/skills/issues/293)) ([3e40715](https://github.com/vanducng/skills/commit/3e40715921f1a3946ac3c7539c2d20459f251ab5))
* **voice-agent:** added environment tag routing ([#332](https://github.com/vanducng/skills/issues/332)) ([0499b70](https://github.com/vanducng/skills/commit/0499b702e5e8a79ba06d22f5dc42e21d5f68100f))
* **workbench:** producer skills auto-claim a feature instead of scratch ([#263](https://github.com/vanducng/skills/issues/263)) ([bdfda7c](https://github.com/vanducng/skills/commit/bdfda7c38d350b89c6601210ab3c63d680a7e6d1))
* **worktree:** hand off Laravel Herd setup ([d5cd0f0](https://github.com/vanducng/skills/commit/d5cd0f0e82b16850b2e7df9c7e7928c6c30dfbd4))
* **worktree:** rename Herdr panes after create ([#308](https://github.com/vanducng/skills/issues/308)) ([cc8ad7e](https://github.com/vanducng/skills/commit/cc8ad7e9961ac56fc1c698808d5bd4a966e168f9))


### Bug Fixes

* **agents:** route Codex subagents to surviving skills after catalog collapse ([#287](https://github.com/vanducng/skills/issues/287)) ([99391de](https://github.com/vanducng/skills/commit/99391de4a24fb39023d4cb7ebb1aa7d20654925d))
* ban claude session links in PRs; document herd-worktree scout-block collision ([#299](https://github.com/vanducng/skills/issues/299)) ([05b54ba](https://github.com/vanducng/skills/commit/05b54babeda0c625c3a86a82c0fdc7ccf8587ca6))
* **braze:** document file-only credential resolution and array flag trap ([ba17413](https://github.com/vanducng/skills/commit/ba17413ac7dc9cc32e74c01baf50db97dae4958f))
* **cli-ts:** harden automated release guidance ([#322](https://github.com/vanducng/skills/issues/322)) ([f254cb5](https://github.com/vanducng/skills/commit/f254cb589603470910544ab46b33986c0ef5a0ad))
* **cli-ts:** harden npm audit triage ([#337](https://github.com/vanducng/skills/issues/337)) ([4edc4fe](https://github.com/vanducng/skills/commit/4edc4fe8d8561b1b8ff8111ae161ca4556f27853))
* **cli-ts:** make provider folders conditional ([#360](https://github.com/vanducng/skills/issues/360)) ([7a983a6](https://github.com/vanducng/skills/commit/7a983a610fad143fb513f0b79de25bbd549afdc6))
* **cook:** resolve relative .workbench plan paths from linked worktrees ([#284](https://github.com/vanducng/skills/issues/284)) ([0de9b66](https://github.com/vanducng/skills/commit/0de9b661f07b0aff83fcfaed50e589545d6b3e8b))
* **debug:** require causal proof before confirmation ([#326](https://github.com/vanducng/skills/issues/326)) ([e1e390f](https://github.com/vanducng/skills/commit/e1e390fd08c0d2f50d3d1dd2d8dc14246c1fa69b))
* **diagram:** allowed codex PNG without OpenRouter key ([cca93b8](https://github.com/vanducng/skills/commit/cca93b8f71d2548696dde92904d69119d63997c5))
* **diagram:** rejected stray generated lines ([a95d0c3](https://github.com/vanducng/skills/commit/a95d0c369fa282f57c7d27fb89aeecb4e4f2a7bc))
* **docs:** center navigation shell ([#343](https://github.com/vanducng/skills/issues/343)) ([375a3ce](https://github.com/vanducng/skills/commit/375a3ce5e06b763008e78a3ec372ce1dea1d11d2))
* **docs:** restore shell spacing ([#346](https://github.com/vanducng/skills/issues/346)) ([14cfa3b](https://github.com/vanducng/skills/commit/14cfa3b0e7931ab913ec9b65c8e8e9757383ccab))
* **docs:** restore Starlight layout ([#341](https://github.com/vanducng/skills/issues/341)) ([10d9748](https://github.com/vanducng/skills/commit/10d974879d67eb0205e0a869d8d3983c52015e2c))
* **ego-browser:** support active runtime helpers ([#320](https://github.com/vanducng/skills/issues/320)) ([a12c300](https://github.com/vanducng/skills/commit/a12c3008fc2df32bc188d556f1d36c3a18d15ae2))
* **herd-worktree,ego-browser:** document worktree-isolation Bash guard ([#409](https://github.com/vanducng/skills/issues/409)) ([337e025](https://github.com/vanducng/skills/commit/337e025d747b4ca8e1a83af87b3bd5f48542e03d))
* **herd-worktree:** document vite manifest setup ([#233](https://github.com/vanducng/skills/issues/233)) ([beaae7a](https://github.com/vanducng/skills/commit/beaae7a4dcbea5844eafcf2001d14f7796ca8735))
* **herdr:** corrected license and repo after the 0.8.0 upstream changes ([#393](https://github.com/vanducng/skills/issues/393)) ([aab1aaf](https://github.com/vanducng/skills/commit/aab1aafc8c9ca7f084ebbe0e462c97f11e9a743b))
* **hooks:** anchor umbrella at cwd when no git root ([#261](https://github.com/vanducng/skills/issues/261)) ([bd56b5f](https://github.com/vanducng/skills/commit/bd56b5f8428d094840c403a2a5a23e7d712db5bb))
* **hooks:** emit Codex-compatible UserPromptSubmit output ([77e1f75](https://github.com/vanducng/skills/commit/77e1f7575318218dc94918e96b70f7227c5c8d26))
* **hooks:** resolve merge-guard repo from the command, not just session cwd ([11d46ae](https://github.com/vanducng/skills/commit/11d46ae3271d45b2609a447e43852090282badae))
* **hooks:** stop scout-block false-positives; keep deep-mode agent schemas minimal ([#279](https://github.com/vanducng/skills/issues/279)) ([69a75ce](https://github.com/vanducng/skills/commit/69a75ce6a107da85e62df57e9200f024be5e8346))
* **jira,miudb:** clarify short-flag doc gaps found by skill audit ([#371](https://github.com/vanducng/skills/issues/371)) ([b31c7f2](https://github.com/vanducng/skills/commit/b31c7f2c2b6115c9343f97b6923b106cf1f62827))
* **jira:** document issue-create hang risk despite --no-input ([#384](https://github.com/vanducng/skills/issues/384)) ([7e1776b](https://github.com/vanducng/skills/commit/7e1776b3d024bf26ef8d175a5846237585636b3f))
* let codex diagrams skip openrouter key ([f72d927](https://github.com/vanducng/skills/commit/f72d927b58db72e4df21c7554ceecd9aafe205a0))
* **miucr,voice-agent:** close skill-audit trigger and timeout gaps ([#391](https://github.com/vanducng/skills/issues/391)) ([e1c2956](https://github.com/vanducng/skills/commit/e1c2956fd471e116ea278e1fe0be54b94db276df))
* **miucr:** document the self-approval dead end on your own PR ([a5eb111](https://github.com/vanducng/skills/commit/a5eb111a262072f9c1feb0940d50db4edde63022))
* **miucr:** example context_files -&gt; AGENTS.md (drop dangling docs/architecture.md) ([591eb94](https://github.com/vanducng/skills/commit/591eb948cbd8577583d3c4fb91d84ad07c8dea1e))
* **observability:** corrected recent skill error audits ([#297](https://github.com/vanducng/skills/issues/297)) ([a50575f](https://github.com/vanducng/skills/commit/a50575f2475b9b0fa6ca9898104420b222511e24))
* reject stray diagram lines ([15632d7](https://github.com/vanducng/skills/commit/15632d761c91bb626bd0bbfad72c6dcf8c97ae59))
* **ship:** add staging as a recognized ship target in the description ([#356](https://github.com/vanducng/skills/issues/356)) ([06c60d6](https://github.com/vanducng/skills/commit/06c60d6c5b4b75a4d34fda7a1665f34737712ee1))
* **ship:** block merge on active reviewers ([#396](https://github.com/vanducng/skills/issues/396)) ([f36382c](https://github.com/vanducng/skills/commit/f36382c0ba50651a4ff4b2bcb656bc2a8efe38b2))
* **ship:** resolve every review thread, not just the actionable ones ([e62bc55](https://github.com/vanducng/skills/commit/e62bc554c5d607931400171cc389a111e3b8bb16))
* **skill-audit:** stop misattributing unrecognized Skill calls to prior skill ([a760bfc](https://github.com/vanducng/skills/commit/a760bfc95afd4023273cc25015c640e739148297))
* **skills:** normalized frontmatter, cross-refs, and descriptions ([#420](https://github.com/vanducng/skills/issues/420)) ([c83d21b](https://github.com/vanducng/skills/commit/c83d21b2dbaa9c28215170af774e787e7787d5f1))
* **tech-docs:** keep header search clickable ([#354](https://github.com/vanducng/skills/issues/354)) ([4b9418f](https://github.com/vanducng/skills/commit/4b9418fdcc057236dba670f0854160920918b916))
* **tech-docs:** scope search trigger sizing ([#352](https://github.com/vanducng/skills/issues/352)) ([0cdd412](https://github.com/vanducng/skills/commit/0cdd4122ea6871bc68c2484f070e615c654e2cf2))
* **vd-cli:** document secret-safe hook deployment ([#328](https://github.com/vanducng/skills/issues/328)) ([5b69843](https://github.com/vanducng/skills/commit/5b69843c19161900118581ddb7cea52743be32fe))
* **voice-agent:** clarified saved login authentication ([#318](https://github.com/vanducng/skills/issues/318)) ([a2bf71d](https://github.com/vanducng/skills/commit/a2bf71d27e8b334e5f4057063588969832501541))
* **worktree:** document detach before removing base-branch checkout ([#240](https://github.com/vanducng/skills/issues/240)) ([85e4ef2](https://github.com/vanducng/skills/commit/85e4ef23ba589d83373d319d4b90e39fbbac026f))
* **worktree:** document dirty remove branch cleanup ([#236](https://github.com/vanducng/skills/issues/236)) ([44f3f45](https://github.com/vanducng/skills/commit/44f3f4590121a630b3f871a12ff90c034e576085))
* **worktree:** document the base-branch squat that blocks the main checkout ([e4537e9](https://github.com/vanducng/skills/commit/e4537e990018acd451ca9e2b88e6dec2c5d11206))

## [1.4.0](https://github.com/vanducng/skills/compare/v1.3.0...v1.4.0) (2026-08-18)


### Features

* add codex-workflow skill ([8af7632](https://github.com/vanducng/skills/commit/8af7632fc1b958ab27e02e017928f20eb92e5b5c))
* add herd-worktree skill (Laravel + Herd Pro worktrees) ([3f862b9](https://github.com/vanducng/skills/commit/3f862b90f43c9e3d12340bb78456d5bf8266f3b4))
* add skill-audit skill ([#286](https://github.com/vanducng/skills/issues/286)) ([77e2152](https://github.com/vanducng/skills/commit/77e21522915f99a5991c112f2a4fa4ea7420ba02))
* add zero-tech-debt and code-refactor-review skills ([#369](https://github.com/vanducng/skills/issues/369)) ([d32acfe](https://github.com/vanducng/skills/commit/d32acfe2942127e93d33a75ba61b85fe843eb140))
* added diagram skill ([3e66cdc](https://github.com/vanducng/skills/commit/3e66cdc0ecf000c27bc34350c73d71409fbb42d1))
* **agent-readiness:** score and remediate a repo's readiness for AI agents ([#381](https://github.com/vanducng/skills/issues/381)) ([4ade8ef](https://github.com/vanducng/skills/commit/4ade8ef164a955b57ce72e7c870166d9378244f5))
* **agents:** track Claude Code subagent definitions beside the Codex TOMLs ([#290](https://github.com/vanducng/skills/issues/290)) ([5ac4084](https://github.com/vanducng/skills/commit/5ac4084995ac8c42b3b0f1e8c791cae795fb50d6))
* **aws:** add AWS CLI operations skill ([#323](https://github.com/vanducng/skills/issues/323)) ([46fb15f](https://github.com/vanducng/skills/commit/46fb15f53c9dd3c61497e8d9aeb9c95cb52e9aea))
* **braze:** add Braze CLI operations skill ([#362](https://github.com/vanducng/skills/issues/362)) ([97a1217](https://github.com/vanducng/skills/commit/97a12175007924cf63c3eaa6fd4cf0e0d2362c94))
* **braze:** documented persistent login ([#364](https://github.com/vanducng/skills/issues/364)) ([4a7b2f0](https://github.com/vanducng/skills/commit/4a7b2f0db1e8ff987e47232f3bfca50e63990810))
* **braze:** guide interactive login and retries ([#366](https://github.com/vanducng/skills/issues/366)) ([089bc69](https://github.com/vanducng/skills/commit/089bc69fb6e4e79e0d9e63ee5e9c421a2032e00d))
* **browser:** added ego-browser and teardown guidance ([#306](https://github.com/vanducng/skills/issues/306)) ([06ea5e6](https://github.com/vanducng/skills/commit/06ea5e6e1488a7461dc01f8f65172cabe99da5bf))
* consolidate golang micro-skills and adopt devops with literal triggers ([#280](https://github.com/vanducng/skills/issues/280)) ([b1acebc](https://github.com/vanducng/skills/commit/b1acebc735145febadac1404fc9efce579e04e01))
* **diagram:** support workbench visuals and reference images ([5e9cae9](https://github.com/vanducng/skills/commit/5e9cae949e31157df473982ebdd0eedbbe9dab7d))
* **ego-browser:** add google-sheets learning for reliable cell writes ([7c1bb8d](https://github.com/vanducng/skills/commit/7c1bb8d7e28e2f7437bce5ba2c7a1fe5bafe89ba))
* **ego-browser:** confirm completed space cleanup ([#310](https://github.com/vanducng/skills/issues/310)) ([47fadb5](https://github.com/vanducng/skills/commit/47fadb57c2249754acb3b183a0a0d1cbd70e2673))
* **graphify:** track graphify v0.8.49 ([#270](https://github.com/vanducng/skills/issues/270)) ([d0b738c](https://github.com/vanducng/skills/commit/d0b738c3900a431187f14fd63821d6ecf13537f7))
* **hooks:** add Grok notify and dual-format tool envelopes ([#407](https://github.com/vanducng/skills/issues/407)) ([42af969](https://github.com/vanducng/skills/commit/42af969db6aee3706cb59bffd9e8a4e25e147034))
* **hooks:** name Herdr panes from first prompt ([#330](https://github.com/vanducng/skills/issues/330)) ([771e739](https://github.com/vanducng/skills/commit/771e739655da55a0fea41d344312c42020c156ef))
* **hooks:** ported all hooks to Python and fixed dual-runtime skill gaps ([#276](https://github.com/vanducng/skills/issues/276)) ([6f1e7cf](https://github.com/vanducng/skills/commit/6f1e7cfc7e5886f77a0abcf99a0ddf24ad00e21f))
* **hooks:** traced Claude Code, Codex, and pi sessions to Langfuse ([#375](https://github.com/vanducng/skills/issues/375)) ([0fd6c85](https://github.com/vanducng/skills/commit/0fd6c85ac191e80057d85b226a2c5fb410ec384b))
* **issue-invoice:** monthly hourly invoicing from PRs and tickets ([#386](https://github.com/vanducng/skills/issues/386)) ([da4df9a](https://github.com/vanducng/skills/commit/da4df9a68b40575e0e3eb3011792d71a517ea39d))
* **jira:** add local project rule profiles ([#278](https://github.com/vanducng/skills/issues/278)) ([662bbbe](https://github.com/vanducng/skills/commit/662bbbe8799c33527be0e059d5aeff1b69ef8b1d))
* **jira:** support inline image comments ([#340](https://github.com/vanducng/skills/issues/340)) ([ac3495c](https://github.com/vanducng/skills/commit/ac3495c159e1cd68445cd8427e77cf5b6d66c968))
* **miucr:** add miucr skill for miu-cr v0.11.0 ([784d1e4](https://github.com/vanducng/skills/commit/784d1e4fd90d8753f8d8f77b62eef5d3872ec553))
* **miucr:** document --mode review|checks reporter ([4daf4e6](https://github.com/vanducng/skills/commit/4daf4e63de0a4127084a7b1482a4925d9e1239c8))
* **miucr:** document --walkthrough-diagram + --min-severity + the review walkthrough ([5f17cbe](https://github.com/vanducng/skills/commit/5f17cbe6a3360c30f58b13bc876187a869fe6042))
* **miucr:** document -o sarif/pretty, --filter-mode, --sarif-out ([38caaae](https://github.com/vanducng/skills/commit/38caaaed058c108e00c7d681c331d188fa4c1e00))
* **miucr:** document [review] category_urls (rule-link) ([bfd56d7](https://github.com/vanducng/skills/commit/bfd56d78842eaf237f24a4eb82f92714e6afd38f))
* **miucr:** document codex model config + summary blocks + incremental + stack rules ([e564767](https://github.com/vanducng/skills/commit/e5647676919e2b40b64e8f5976cba5d906af980b))
* **miucr:** document finding title + rule grounding in the output contract ([750b8d2](https://github.com/vanducng/skills/commit/750b8d2375dc78dc6a341b3363df5bfe5fe81d9a))
* **miucr:** document hybrid PR review loop ([6ef1de4](https://github.com/vanducng/skills/commit/6ef1de4341950a0e001af002785f3abc1f8723a1))
* **miucr:** document miucr history (list/show/prune) + --no-save ([d0a87dc](https://github.com/vanducng/skills/commit/d0a87dc6ad629d13e7f366d25e978de932c501ee))
* **miucr:** document miucr upgrade command ([1a4aeea](https://github.com/vanducng/skills/commit/1a4aeea2e53b466f20856c95445601ac14432f2c))
* **miucr:** document review -v/-q progress flags ([7748674](https://github.com/vanducng/skills/commit/7748674daf12a31094059e2dcb16cf676c75fb19))
* **miucr:** init OAuth auth method + cleaner UX ([1880206](https://github.com/vanducng/skills/commit/1880206d940265a054a2a25d7acde9ce5a6e9149))
* **skill-creator:** add skill for authoring agent-ready skills ([#379](https://github.com/vanducng/skills/issues/379)) ([1b41dd1](https://github.com/vanducng/skills/commit/1b41dd117a5f4abedb76f908e55728cb4eee9cbd))
* **skill:** add a local data-science EDA skill ([#274](https://github.com/vanducng/skills/issues/274)) ([d462536](https://github.com/vanducng/skills/commit/d4625366f5e3cf98283e7af96ebe092737c79a1e))
* **skill:** improve Retell mutation guidance ([#358](https://github.com/vanducng/skills/issues/358)) ([15eca14](https://github.com/vanducng/skills/commit/15eca14388468a4365bc3b805b86e59fc1c5c5a9))
* **skills:** add cli-ts and voice-agent skills ([#316](https://github.com/vanducng/skills/issues/316)) ([11f0ab2](https://github.com/vanducng/skills/commit/11f0ab2681447f05c32a31a829e826596ae833e6))
* **skills:** add tech-docs skill ([#349](https://github.com/vanducng/skills/issues/349)) ([e18fd00](https://github.com/vanducng/skills/commit/e18fd00b02fdbe8533900417b51782ccdb4746e8))
* **skills:** added AWS and voice-agent operations ([#335](https://github.com/vanducng/skills/issues/335)) ([4323abd](https://github.com/vanducng/skills/commit/4323abd4ce13e34c0d4ecaf14e28b25fce1cb363))
* **smartsheet:** added safe CLI operator skill ([#345](https://github.com/vanducng/skills/issues/345)) ([1aba150](https://github.com/vanducng/skills/commit/1aba1500a3d9ca88a99eb5b1c5fc8e7d7418d79f))
* source-control Codex subagent definitions under agents/ ([04079e0](https://github.com/vanducng/skills/commit/04079e022584bbcedbcf015a091f3c8018833243))
* standardize local browser driving on agent-browser over CDP ([#304](https://github.com/vanducng/skills/issues/304)) ([51405ee](https://github.com/vanducng/skills/commit/51405eea5042875acdab85a3c3105ca83849aead))
* **superwhisper-cli:** add transcript workflow skill ([#301](https://github.com/vanducng/skills/issues/301)) ([7e77dbe](https://github.com/vanducng/skills/commit/7e77dbe099b97b5434c293900321287c610911c6))
* **superwhisper:** expand dictation diagnostics ([#404](https://github.com/vanducng/skills/issues/404)) ([e9e287e](https://github.com/vanducng/skills/commit/e9e287e3a0af46fbfa10ee847e300651d4564481))
* **tldraw-offline:** added verified artifact workflow ([#295](https://github.com/vanducng/skills/issues/295)) ([d2bd7fe](https://github.com/vanducng/skills/commit/d2bd7fe5510f3a0b778477eaf4d8d7adf57d4d83))
* **vd-cli:** add skill for the vd CLI — vendoring + agent observability ([#293](https://github.com/vanducng/skills/issues/293)) ([3e40715](https://github.com/vanducng/skills/commit/3e40715921f1a3946ac3c7539c2d20459f251ab5))
* **voice-agent:** added environment tag routing ([#332](https://github.com/vanducng/skills/issues/332)) ([0499b70](https://github.com/vanducng/skills/commit/0499b702e5e8a79ba06d22f5dc42e21d5f68100f))
* **workbench:** producer skills auto-claim a feature instead of scratch ([#263](https://github.com/vanducng/skills/issues/263)) ([bdfda7c](https://github.com/vanducng/skills/commit/bdfda7c38d350b89c6601210ab3c63d680a7e6d1))
* **worktree:** hand off Laravel Herd setup ([d5cd0f0](https://github.com/vanducng/skills/commit/d5cd0f0e82b16850b2e7df9c7e7928c6c30dfbd4))
* **worktree:** rename Herdr panes after create ([#308](https://github.com/vanducng/skills/issues/308)) ([cc8ad7e](https://github.com/vanducng/skills/commit/cc8ad7e9961ac56fc1c698808d5bd4a966e168f9))


### Bug Fixes

* **agents:** route Codex subagents to surviving skills after catalog collapse ([#287](https://github.com/vanducng/skills/issues/287)) ([99391de](https://github.com/vanducng/skills/commit/99391de4a24fb39023d4cb7ebb1aa7d20654925d))
* ban claude session links in PRs; document herd-worktree scout-block collision ([#299](https://github.com/vanducng/skills/issues/299)) ([05b54ba](https://github.com/vanducng/skills/commit/05b54babeda0c625c3a86a82c0fdc7ccf8587ca6))
* **braze:** document file-only credential resolution and array flag trap ([ba17413](https://github.com/vanducng/skills/commit/ba17413ac7dc9cc32e74c01baf50db97dae4958f))
* **cli-ts:** harden automated release guidance ([#322](https://github.com/vanducng/skills/issues/322)) ([f254cb5](https://github.com/vanducng/skills/commit/f254cb589603470910544ab46b33986c0ef5a0ad))
* **cli-ts:** harden npm audit triage ([#337](https://github.com/vanducng/skills/issues/337)) ([4edc4fe](https://github.com/vanducng/skills/commit/4edc4fe8d8561b1b8ff8111ae161ca4556f27853))
* **cli-ts:** make provider folders conditional ([#360](https://github.com/vanducng/skills/issues/360)) ([7a983a6](https://github.com/vanducng/skills/commit/7a983a610fad143fb513f0b79de25bbd549afdc6))
* **cook:** resolve relative .workbench plan paths from linked worktrees ([#284](https://github.com/vanducng/skills/issues/284)) ([0de9b66](https://github.com/vanducng/skills/commit/0de9b661f07b0aff83fcfaed50e589545d6b3e8b))
* **debug:** require causal proof before confirmation ([#326](https://github.com/vanducng/skills/issues/326)) ([e1e390f](https://github.com/vanducng/skills/commit/e1e390fd08c0d2f50d3d1dd2d8dc14246c1fa69b))
* **diagram:** allowed codex PNG without OpenRouter key ([cca93b8](https://github.com/vanducng/skills/commit/cca93b8f71d2548696dde92904d69119d63997c5))
* **diagram:** clarify docs asset workflow ([f9801ed](https://github.com/vanducng/skills/commit/f9801ed68d3e954ee7ae78dfdaa045a1906dff40))
* **diagram:** rejected stray generated lines ([a95d0c3](https://github.com/vanducng/skills/commit/a95d0c369fa282f57c7d27fb89aeecb4e4f2a7bc))
* **docs:** allow explicit agent guidance updates ([#225](https://github.com/vanducng/skills/issues/225)) ([8754b93](https://github.com/vanducng/skills/commit/8754b93ccbaeca37b4e6cbca153e68b776dc363c))
* **docs:** center navigation shell ([#343](https://github.com/vanducng/skills/issues/343)) ([375a3ce](https://github.com/vanducng/skills/commit/375a3ce5e06b763008e78a3ec372ce1dea1d11d2))
* **docs:** restore shell spacing ([#346](https://github.com/vanducng/skills/issues/346)) ([14cfa3b](https://github.com/vanducng/skills/commit/14cfa3b0e7931ab913ec9b65c8e8e9757383ccab))
* **docs:** restore Starlight layout ([#341](https://github.com/vanducng/skills/issues/341)) ([10d9748](https://github.com/vanducng/skills/commit/10d974879d67eb0205e0a869d8d3983c52015e2c))
* **ego-browser:** support active runtime helpers ([#320](https://github.com/vanducng/skills/issues/320)) ([a12c300](https://github.com/vanducng/skills/commit/a12c3008fc2df32bc188d556f1d36c3a18d15ae2))
* **herd-worktree,ego-browser:** document worktree-isolation Bash guard ([#409](https://github.com/vanducng/skills/issues/409)) ([337e025](https://github.com/vanducng/skills/commit/337e025d747b4ca8e1a83af87b3bd5f48542e03d))
* **herd-worktree:** document vite manifest setup ([#233](https://github.com/vanducng/skills/issues/233)) ([beaae7a](https://github.com/vanducng/skills/commit/beaae7a4dcbea5844eafcf2001d14f7796ca8735))
* **herdr:** corrected license and repo after the 0.8.0 upstream changes ([#393](https://github.com/vanducng/skills/issues/393)) ([aab1aaf](https://github.com/vanducng/skills/commit/aab1aafc8c9ca7f084ebbe0e462c97f11e9a743b))
* **hooks:** anchor umbrella at cwd when no git root ([#261](https://github.com/vanducng/skills/issues/261)) ([bd56b5f](https://github.com/vanducng/skills/commit/bd56b5f8428d094840c403a2a5a23e7d712db5bb))
* **hooks:** emit Codex-compatible UserPromptSubmit output ([77e1f75](https://github.com/vanducng/skills/commit/77e1f7575318218dc94918e96b70f7227c5c8d26))
* **hooks:** resolve merge-guard repo from the command, not just session cwd ([11d46ae](https://github.com/vanducng/skills/commit/11d46ae3271d45b2609a447e43852090282badae))
* **hooks:** stop scout-block false-positives; keep deep-mode agent schemas minimal ([#279](https://github.com/vanducng/skills/issues/279)) ([69a75ce](https://github.com/vanducng/skills/commit/69a75ce6a107da85e62df57e9200f024be5e8346))
* **jira,miudb:** clarify short-flag doc gaps found by skill audit ([#371](https://github.com/vanducng/skills/issues/371)) ([b31c7f2](https://github.com/vanducng/skills/commit/b31c7f2c2b6115c9343f97b6923b106cf1f62827))
* **jira:** document issue-create hang risk despite --no-input ([#384](https://github.com/vanducng/skills/issues/384)) ([7e1776b](https://github.com/vanducng/skills/commit/7e1776b3d024bf26ef8d175a5846237585636b3f))
* let codex diagrams skip openrouter key ([f72d927](https://github.com/vanducng/skills/commit/f72d927b58db72e4df21c7554ceecd9aafe205a0))
* **miucr,voice-agent:** close skill-audit trigger and timeout gaps ([#391](https://github.com/vanducng/skills/issues/391)) ([e1c2956](https://github.com/vanducng/skills/commit/e1c2956fd471e116ea278e1fe0be54b94db276df))
* **miucr:** document the self-approval dead end on your own PR ([a5eb111](https://github.com/vanducng/skills/commit/a5eb111a262072f9c1feb0940d50db4edde63022))
* **miucr:** example context_files -&gt; AGENTS.md (drop dangling docs/architecture.md) ([591eb94](https://github.com/vanducng/skills/commit/591eb948cbd8577583d3c4fb91d84ad07c8dea1e))
* **observability:** corrected recent skill error audits ([#297](https://github.com/vanducng/skills/issues/297)) ([a50575f](https://github.com/vanducng/skills/commit/a50575f2475b9b0fa6ca9898104420b222511e24))
* reject stray diagram lines ([15632d7](https://github.com/vanducng/skills/commit/15632d761c91bb626bd0bbfad72c6dcf8c97ae59))
* **ship:** add staging as a recognized ship target in the description ([#356](https://github.com/vanducng/skills/issues/356)) ([06c60d6](https://github.com/vanducng/skills/commit/06c60d6c5b4b75a4d34fda7a1665f34737712ee1))
* **ship:** block merge on active reviewers ([#396](https://github.com/vanducng/skills/issues/396)) ([f36382c](https://github.com/vanducng/skills/commit/f36382c0ba50651a4ff4b2bcb656bc2a8efe38b2))
* **ship:** resolve every review thread, not just the actionable ones ([e62bc55](https://github.com/vanducng/skills/commit/e62bc554c5d607931400171cc389a111e3b8bb16))
* **skill-audit:** stop misattributing unrecognized Skill calls to prior skill ([a760bfc](https://github.com/vanducng/skills/commit/a760bfc95afd4023273cc25015c640e739148297))
* **skills:** normalized frontmatter, cross-refs, and descriptions ([#420](https://github.com/vanducng/skills/issues/420)) ([c83d21b](https://github.com/vanducng/skills/commit/c83d21b2dbaa9c28215170af774e787e7787d5f1))
* **tech-docs:** keep header search clickable ([#354](https://github.com/vanducng/skills/issues/354)) ([4b9418f](https://github.com/vanducng/skills/commit/4b9418fdcc057236dba670f0854160920918b916))
* **tech-docs:** scope search trigger sizing ([#352](https://github.com/vanducng/skills/issues/352)) ([0cdd412](https://github.com/vanducng/skills/commit/0cdd4122ea6871bc68c2484f070e615c654e2cf2))
* **vd-cli:** document secret-safe hook deployment ([#328](https://github.com/vanducng/skills/issues/328)) ([5b69843](https://github.com/vanducng/skills/commit/5b69843c19161900118581ddb7cea52743be32fe))
* **voice-agent:** clarified saved login authentication ([#318](https://github.com/vanducng/skills/issues/318)) ([a2bf71d](https://github.com/vanducng/skills/commit/a2bf71d27e8b334e5f4057063588969832501541))
* **worktree:** document detach before removing base-branch checkout ([#240](https://github.com/vanducng/skills/issues/240)) ([85e4ef2](https://github.com/vanducng/skills/commit/85e4ef23ba589d83373d319d4b90e39fbbac026f))
* **worktree:** document dirty remove branch cleanup ([#236](https://github.com/vanducng/skills/issues/236)) ([44f3f45](https://github.com/vanducng/skills/commit/44f3f4590121a630b3f871a12ff90c034e576085))
* **worktree:** document the base-branch squat that blocks the main checkout ([e4537e9](https://github.com/vanducng/skills/commit/e4537e990018acd451ca9e2b88e6dec2c5d11206))

## [1.3.0](https://github.com/vanducng/skills/compare/v1.2.0...v1.3.0) (2026-08-16)


### Features

* add codex-workflow skill ([8af7632](https://github.com/vanducng/skills/commit/8af7632fc1b958ab27e02e017928f20eb92e5b5c))
* add herd-worktree skill (Laravel + Herd Pro worktrees) ([3f862b9](https://github.com/vanducng/skills/commit/3f862b90f43c9e3d12340bb78456d5bf8266f3b4))
* add skill-audit skill ([#286](https://github.com/vanducng/skills/issues/286)) ([77e2152](https://github.com/vanducng/skills/commit/77e21522915f99a5991c112f2a4fa4ea7420ba02))
* add zero-tech-debt and code-refactor-review skills ([#369](https://github.com/vanducng/skills/issues/369)) ([d32acfe](https://github.com/vanducng/skills/commit/d32acfe2942127e93d33a75ba61b85fe843eb140))
* added diagram skill ([3e66cdc](https://github.com/vanducng/skills/commit/3e66cdc0ecf000c27bc34350c73d71409fbb42d1))
* **agent-readiness:** score and remediate a repo's readiness for AI agents ([#381](https://github.com/vanducng/skills/issues/381)) ([4ade8ef](https://github.com/vanducng/skills/commit/4ade8ef164a955b57ce72e7c870166d9378244f5))
* **agents:** track Claude Code subagent definitions beside the Codex TOMLs ([#290](https://github.com/vanducng/skills/issues/290)) ([5ac4084](https://github.com/vanducng/skills/commit/5ac4084995ac8c42b3b0f1e8c791cae795fb50d6))
* **aws:** add AWS CLI operations skill ([#323](https://github.com/vanducng/skills/issues/323)) ([46fb15f](https://github.com/vanducng/skills/commit/46fb15f53c9dd3c61497e8d9aeb9c95cb52e9aea))
* **braze:** add Braze CLI operations skill ([#362](https://github.com/vanducng/skills/issues/362)) ([97a1217](https://github.com/vanducng/skills/commit/97a12175007924cf63c3eaa6fd4cf0e0d2362c94))
* **braze:** documented persistent login ([#364](https://github.com/vanducng/skills/issues/364)) ([4a7b2f0](https://github.com/vanducng/skills/commit/4a7b2f0db1e8ff987e47232f3bfca50e63990810))
* **braze:** guide interactive login and retries ([#366](https://github.com/vanducng/skills/issues/366)) ([089bc69](https://github.com/vanducng/skills/commit/089bc69fb6e4e79e0d9e63ee5e9c421a2032e00d))
* **browser:** added ego-browser and teardown guidance ([#306](https://github.com/vanducng/skills/issues/306)) ([06ea5e6](https://github.com/vanducng/skills/commit/06ea5e6e1488a7461dc01f8f65172cabe99da5bf))
* consolidate golang micro-skills and adopt devops with literal triggers ([#280](https://github.com/vanducng/skills/issues/280)) ([b1acebc](https://github.com/vanducng/skills/commit/b1acebc735145febadac1404fc9efce579e04e01))
* **diagram:** support workbench visuals and reference images ([5e9cae9](https://github.com/vanducng/skills/commit/5e9cae949e31157df473982ebdd0eedbbe9dab7d))
* **ego-browser:** add google-sheets learning for reliable cell writes ([7c1bb8d](https://github.com/vanducng/skills/commit/7c1bb8d7e28e2f7437bce5ba2c7a1fe5bafe89ba))
* **ego-browser:** confirm completed space cleanup ([#310](https://github.com/vanducng/skills/issues/310)) ([47fadb5](https://github.com/vanducng/skills/commit/47fadb57c2249754acb3b183a0a0d1cbd70e2673))
* **graphify:** track graphify v0.8.49 ([#270](https://github.com/vanducng/skills/issues/270)) ([d0b738c](https://github.com/vanducng/skills/commit/d0b738c3900a431187f14fd63821d6ecf13537f7))
* **hooks:** add Grok notify and dual-format tool envelopes ([#407](https://github.com/vanducng/skills/issues/407)) ([42af969](https://github.com/vanducng/skills/commit/42af969db6aee3706cb59bffd9e8a4e25e147034))
* **hooks:** name Herdr panes from first prompt ([#330](https://github.com/vanducng/skills/issues/330)) ([771e739](https://github.com/vanducng/skills/commit/771e739655da55a0fea41d344312c42020c156ef))
* **hooks:** ported all hooks to Python and fixed dual-runtime skill gaps ([#276](https://github.com/vanducng/skills/issues/276)) ([6f1e7cf](https://github.com/vanducng/skills/commit/6f1e7cfc7e5886f77a0abcf99a0ddf24ad00e21f))
* **hooks:** registered Codex context hook ([#221](https://github.com/vanducng/skills/issues/221)) ([a868cfe](https://github.com/vanducng/skills/commit/a868cfe693067925bb18c68bd3f0cb586d63584e))
* **hooks:** traced Claude Code, Codex, and pi sessions to Langfuse ([#375](https://github.com/vanducng/skills/issues/375)) ([0fd6c85](https://github.com/vanducng/skills/commit/0fd6c85ac191e80057d85b226a2c5fb410ec384b))
* **issue-invoice:** monthly hourly invoicing from PRs and tickets ([#386](https://github.com/vanducng/skills/issues/386)) ([da4df9a](https://github.com/vanducng/skills/commit/da4df9a68b40575e0e3eb3011792d71a517ea39d))
* **jira:** add local project rule profiles ([#278](https://github.com/vanducng/skills/issues/278)) ([662bbbe](https://github.com/vanducng/skills/commit/662bbbe8799c33527be0e059d5aeff1b69ef8b1d))
* **jira:** support inline image comments ([#340](https://github.com/vanducng/skills/issues/340)) ([ac3495c](https://github.com/vanducng/skills/commit/ac3495c159e1cd68445cd8427e77cf5b6d66c968))
* **miucr:** add miucr skill for miu-cr v0.11.0 ([784d1e4](https://github.com/vanducng/skills/commit/784d1e4fd90d8753f8d8f77b62eef5d3872ec553))
* **miucr:** document --mode review|checks reporter ([4daf4e6](https://github.com/vanducng/skills/commit/4daf4e63de0a4127084a7b1482a4925d9e1239c8))
* **miucr:** document --walkthrough-diagram + --min-severity + the review walkthrough ([5f17cbe](https://github.com/vanducng/skills/commit/5f17cbe6a3360c30f58b13bc876187a869fe6042))
* **miucr:** document -o sarif/pretty, --filter-mode, --sarif-out ([38caaae](https://github.com/vanducng/skills/commit/38caaaed058c108e00c7d681c331d188fa4c1e00))
* **miucr:** document [review] category_urls (rule-link) ([bfd56d7](https://github.com/vanducng/skills/commit/bfd56d78842eaf237f24a4eb82f92714e6afd38f))
* **miucr:** document codex model config + summary blocks + incremental + stack rules ([e564767](https://github.com/vanducng/skills/commit/e5647676919e2b40b64e8f5976cba5d906af980b))
* **miucr:** document finding title + rule grounding in the output contract ([750b8d2](https://github.com/vanducng/skills/commit/750b8d2375dc78dc6a341b3363df5bfe5fe81d9a))
* **miucr:** document hybrid PR review loop ([6ef1de4](https://github.com/vanducng/skills/commit/6ef1de4341950a0e001af002785f3abc1f8723a1))
* **miucr:** document miucr history (list/show/prune) + --no-save ([d0a87dc](https://github.com/vanducng/skills/commit/d0a87dc6ad629d13e7f366d25e978de932c501ee))
* **miucr:** document miucr upgrade command ([1a4aeea](https://github.com/vanducng/skills/commit/1a4aeea2e53b466f20856c95445601ac14432f2c))
* **miucr:** document review -v/-q progress flags ([7748674](https://github.com/vanducng/skills/commit/7748674daf12a31094059e2dcb16cf676c75fb19))
* **miucr:** init OAuth auth method + cleaner UX ([1880206](https://github.com/vanducng/skills/commit/1880206d940265a054a2a25d7acde9ce5a6e9149))
* **skill-creator:** add skill for authoring agent-ready skills ([#379](https://github.com/vanducng/skills/issues/379)) ([1b41dd1](https://github.com/vanducng/skills/commit/1b41dd117a5f4abedb76f908e55728cb4eee9cbd))
* **skill:** add a local data-science EDA skill ([#274](https://github.com/vanducng/skills/issues/274)) ([d462536](https://github.com/vanducng/skills/commit/d4625366f5e3cf98283e7af96ebe092737c79a1e))
* **skill:** improve Retell mutation guidance ([#358](https://github.com/vanducng/skills/issues/358)) ([15eca14](https://github.com/vanducng/skills/commit/15eca14388468a4365bc3b805b86e59fc1c5c5a9))
* **skills:** add cli-ts and voice-agent skills ([#316](https://github.com/vanducng/skills/issues/316)) ([11f0ab2](https://github.com/vanducng/skills/commit/11f0ab2681447f05c32a31a829e826596ae833e6))
* **skills:** add tech-docs skill ([#349](https://github.com/vanducng/skills/issues/349)) ([e18fd00](https://github.com/vanducng/skills/commit/e18fd00b02fdbe8533900417b51782ccdb4746e8))
* **skills:** added AWS and voice-agent operations ([#335](https://github.com/vanducng/skills/issues/335)) ([4323abd](https://github.com/vanducng/skills/commit/4323abd4ce13e34c0d4ecaf14e28b25fce1cb363))
* **smartsheet:** added safe CLI operator skill ([#345](https://github.com/vanducng/skills/issues/345)) ([1aba150](https://github.com/vanducng/skills/commit/1aba1500a3d9ca88a99eb5b1c5fc8e7d7418d79f))
* source-control Codex subagent definitions under agents/ ([04079e0](https://github.com/vanducng/skills/commit/04079e022584bbcedbcf015a091f3c8018833243))
* standardize local browser driving on agent-browser over CDP ([#304](https://github.com/vanducng/skills/issues/304)) ([51405ee](https://github.com/vanducng/skills/commit/51405eea5042875acdab85a3c3105ca83849aead))
* **superwhisper-cli:** add transcript workflow skill ([#301](https://github.com/vanducng/skills/issues/301)) ([7e77dbe](https://github.com/vanducng/skills/commit/7e77dbe099b97b5434c293900321287c610911c6))
* **superwhisper:** expand dictation diagnostics ([#404](https://github.com/vanducng/skills/issues/404)) ([e9e287e](https://github.com/vanducng/skills/commit/e9e287e3a0af46fbfa10ee847e300651d4564481))
* **tldraw-offline:** added verified artifact workflow ([#295](https://github.com/vanducng/skills/issues/295)) ([d2bd7fe](https://github.com/vanducng/skills/commit/d2bd7fe5510f3a0b778477eaf4d8d7adf57d4d83))
* **vd-cli:** add skill for the vd CLI — vendoring + agent observability ([#293](https://github.com/vanducng/skills/issues/293)) ([3e40715](https://github.com/vanducng/skills/commit/3e40715921f1a3946ac3c7539c2d20459f251ab5))
* **voice-agent:** added environment tag routing ([#332](https://github.com/vanducng/skills/issues/332)) ([0499b70](https://github.com/vanducng/skills/commit/0499b702e5e8a79ba06d22f5dc42e21d5f68100f))
* **workbench:** producer skills auto-claim a feature instead of scratch ([#263](https://github.com/vanducng/skills/issues/263)) ([bdfda7c](https://github.com/vanducng/skills/commit/bdfda7c38d350b89c6601210ab3c63d680a7e6d1))
* **worktree:** hand off Laravel Herd setup ([d5cd0f0](https://github.com/vanducng/skills/commit/d5cd0f0e82b16850b2e7df9c7e7928c6c30dfbd4))
* **worktree:** rename Herdr panes after create ([#308](https://github.com/vanducng/skills/issues/308)) ([cc8ad7e](https://github.com/vanducng/skills/commit/cc8ad7e9961ac56fc1c698808d5bd4a966e168f9))


### Bug Fixes

* **agents:** route Codex subagents to surviving skills after catalog collapse ([#287](https://github.com/vanducng/skills/issues/287)) ([99391de](https://github.com/vanducng/skills/commit/99391de4a24fb39023d4cb7ebb1aa7d20654925d))
* ban claude session links in PRs; document herd-worktree scout-block collision ([#299](https://github.com/vanducng/skills/issues/299)) ([05b54ba](https://github.com/vanducng/skills/commit/05b54babeda0c625c3a86a82c0fdc7ccf8587ca6))
* **braze:** document file-only credential resolution and array flag trap ([ba17413](https://github.com/vanducng/skills/commit/ba17413ac7dc9cc32e74c01baf50db97dae4958f))
* **cli-ts:** harden automated release guidance ([#322](https://github.com/vanducng/skills/issues/322)) ([f254cb5](https://github.com/vanducng/skills/commit/f254cb589603470910544ab46b33986c0ef5a0ad))
* **cli-ts:** harden npm audit triage ([#337](https://github.com/vanducng/skills/issues/337)) ([4edc4fe](https://github.com/vanducng/skills/commit/4edc4fe8d8561b1b8ff8111ae161ca4556f27853))
* **cli-ts:** make provider folders conditional ([#360](https://github.com/vanducng/skills/issues/360)) ([7a983a6](https://github.com/vanducng/skills/commit/7a983a610fad143fb513f0b79de25bbd549afdc6))
* **cook:** resolve relative .workbench plan paths from linked worktrees ([#284](https://github.com/vanducng/skills/issues/284)) ([0de9b66](https://github.com/vanducng/skills/commit/0de9b661f07b0aff83fcfaed50e589545d6b3e8b))
* **debug:** require causal proof before confirmation ([#326](https://github.com/vanducng/skills/issues/326)) ([e1e390f](https://github.com/vanducng/skills/commit/e1e390fd08c0d2f50d3d1dd2d8dc14246c1fa69b))
* **diagram:** allowed codex PNG without OpenRouter key ([cca93b8](https://github.com/vanducng/skills/commit/cca93b8f71d2548696dde92904d69119d63997c5))
* **diagram:** clarify docs asset workflow ([f9801ed](https://github.com/vanducng/skills/commit/f9801ed68d3e954ee7ae78dfdaa045a1906dff40))
* **diagram:** rejected stray generated lines ([a95d0c3](https://github.com/vanducng/skills/commit/a95d0c369fa282f57c7d27fb89aeecb4e4f2a7bc))
* **docs:** allow explicit agent guidance updates ([#225](https://github.com/vanducng/skills/issues/225)) ([8754b93](https://github.com/vanducng/skills/commit/8754b93ccbaeca37b4e6cbca153e68b776dc363c))
* **docs:** center navigation shell ([#343](https://github.com/vanducng/skills/issues/343)) ([375a3ce](https://github.com/vanducng/skills/commit/375a3ce5e06b763008e78a3ec372ce1dea1d11d2))
* **docs:** restore shell spacing ([#346](https://github.com/vanducng/skills/issues/346)) ([14cfa3b](https://github.com/vanducng/skills/commit/14cfa3b0e7931ab913ec9b65c8e8e9757383ccab))
* **docs:** restore Starlight layout ([#341](https://github.com/vanducng/skills/issues/341)) ([10d9748](https://github.com/vanducng/skills/commit/10d974879d67eb0205e0a869d8d3983c52015e2c))
* **ego-browser:** support active runtime helpers ([#320](https://github.com/vanducng/skills/issues/320)) ([a12c300](https://github.com/vanducng/skills/commit/a12c3008fc2df32bc188d556f1d36c3a18d15ae2))
* **herd-worktree,ego-browser:** document worktree-isolation Bash guard ([#409](https://github.com/vanducng/skills/issues/409)) ([337e025](https://github.com/vanducng/skills/commit/337e025d747b4ca8e1a83af87b3bd5f48542e03d))
* **herd-worktree:** document vite manifest setup ([#233](https://github.com/vanducng/skills/issues/233)) ([beaae7a](https://github.com/vanducng/skills/commit/beaae7a4dcbea5844eafcf2001d14f7796ca8735))
* **herdr:** corrected license and repo after the 0.8.0 upstream changes ([#393](https://github.com/vanducng/skills/issues/393)) ([aab1aaf](https://github.com/vanducng/skills/commit/aab1aafc8c9ca7f084ebbe0e462c97f11e9a743b))
* **hooks:** anchor umbrella at cwd when no git root ([#261](https://github.com/vanducng/skills/issues/261)) ([bd56b5f](https://github.com/vanducng/skills/commit/bd56b5f8428d094840c403a2a5a23e7d712db5bb))
* **hooks:** emit Codex-compatible UserPromptSubmit output ([77e1f75](https://github.com/vanducng/skills/commit/77e1f7575318218dc94918e96b70f7227c5c8d26))
* **hooks:** resolve merge-guard repo from the command, not just session cwd ([11d46ae](https://github.com/vanducng/skills/commit/11d46ae3271d45b2609a447e43852090282badae))
* **hooks:** stop scout-block false-positives; keep deep-mode agent schemas minimal ([#279](https://github.com/vanducng/skills/issues/279)) ([69a75ce](https://github.com/vanducng/skills/commit/69a75ce6a107da85e62df57e9200f024be5e8346))
* **jira,miudb:** clarify short-flag doc gaps found by skill audit ([#371](https://github.com/vanducng/skills/issues/371)) ([b31c7f2](https://github.com/vanducng/skills/commit/b31c7f2c2b6115c9343f97b6923b106cf1f62827))
* **jira:** document issue-create hang risk despite --no-input ([#384](https://github.com/vanducng/skills/issues/384)) ([7e1776b](https://github.com/vanducng/skills/commit/7e1776b3d024bf26ef8d175a5846237585636b3f))
* let codex diagrams skip openrouter key ([f72d927](https://github.com/vanducng/skills/commit/f72d927b58db72e4df21c7554ceecd9aafe205a0))
* **miucr,voice-agent:** close skill-audit trigger and timeout gaps ([#391](https://github.com/vanducng/skills/issues/391)) ([e1c2956](https://github.com/vanducng/skills/commit/e1c2956fd471e116ea278e1fe0be54b94db276df))
* **miucr:** document the self-approval dead end on your own PR ([a5eb111](https://github.com/vanducng/skills/commit/a5eb111a262072f9c1feb0940d50db4edde63022))
* **miucr:** example context_files -&gt; AGENTS.md (drop dangling docs/architecture.md) ([591eb94](https://github.com/vanducng/skills/commit/591eb948cbd8577583d3c4fb91d84ad07c8dea1e))
* **observability:** corrected recent skill error audits ([#297](https://github.com/vanducng/skills/issues/297)) ([a50575f](https://github.com/vanducng/skills/commit/a50575f2475b9b0fa6ca9898104420b222511e24))
* reject stray diagram lines ([15632d7](https://github.com/vanducng/skills/commit/15632d761c91bb626bd0bbfad72c6dcf8c97ae59))
* **ship:** add staging as a recognized ship target in the description ([#356](https://github.com/vanducng/skills/issues/356)) ([06c60d6](https://github.com/vanducng/skills/commit/06c60d6c5b4b75a4d34fda7a1665f34737712ee1))
* **ship:** block merge on active reviewers ([#396](https://github.com/vanducng/skills/issues/396)) ([f36382c](https://github.com/vanducng/skills/commit/f36382c0ba50651a4ff4b2bcb656bc2a8efe38b2))
* **ship:** resolve every review thread, not just the actionable ones ([e62bc55](https://github.com/vanducng/skills/commit/e62bc554c5d607931400171cc389a111e3b8bb16))
* **skill-audit:** stop misattributing unrecognized Skill calls to prior skill ([a760bfc](https://github.com/vanducng/skills/commit/a760bfc95afd4023273cc25015c640e739148297))
* **tech-docs:** keep header search clickable ([#354](https://github.com/vanducng/skills/issues/354)) ([4b9418f](https://github.com/vanducng/skills/commit/4b9418fdcc057236dba670f0854160920918b916))
* **tech-docs:** scope search trigger sizing ([#352](https://github.com/vanducng/skills/issues/352)) ([0cdd412](https://github.com/vanducng/skills/commit/0cdd4122ea6871bc68c2484f070e615c654e2cf2))
* **vd-cli:** document secret-safe hook deployment ([#328](https://github.com/vanducng/skills/issues/328)) ([5b69843](https://github.com/vanducng/skills/commit/5b69843c19161900118581ddb7cea52743be32fe))
* **voice-agent:** clarified saved login authentication ([#318](https://github.com/vanducng/skills/issues/318)) ([a2bf71d](https://github.com/vanducng/skills/commit/a2bf71d27e8b334e5f4057063588969832501541))
* **worktree:** document detach before removing base-branch checkout ([#240](https://github.com/vanducng/skills/issues/240)) ([85e4ef2](https://github.com/vanducng/skills/commit/85e4ef23ba589d83373d319d4b90e39fbbac026f))
* **worktree:** document dirty remove branch cleanup ([#236](https://github.com/vanducng/skills/issues/236)) ([44f3f45](https://github.com/vanducng/skills/commit/44f3f4590121a630b3f871a12ff90c034e576085))
* **worktree:** document the base-branch squat that blocks the main checkout ([e4537e9](https://github.com/vanducng/skills/commit/e4537e990018acd451ca9e2b88e6dec2c5d11206))

## [1.2.0](https://github.com/vanducng/skills/compare/v1.1.0...v1.2.0) (2026-08-13)


### Features

* add codex-workflow skill ([8af7632](https://github.com/vanducng/skills/commit/8af7632fc1b958ab27e02e017928f20eb92e5b5c))
* add graphify knowledge-graph skill ([f3eb6b5](https://github.com/vanducng/skills/commit/f3eb6b539808aa7b2fb9978f0a0191d498532d72))
* add herd-worktree skill (Laravel + Herd Pro worktrees) ([3f862b9](https://github.com/vanducng/skills/commit/3f862b90f43c9e3d12340bb78456d5bf8266f3b4))
* add skill-audit skill ([#286](https://github.com/vanducng/skills/issues/286)) ([77e2152](https://github.com/vanducng/skills/commit/77e21522915f99a5991c112f2a4fa4ea7420ba02))
* add zero-tech-debt and code-refactor-review skills ([#369](https://github.com/vanducng/skills/issues/369)) ([d32acfe](https://github.com/vanducng/skills/commit/d32acfe2942127e93d33a75ba61b85fe843eb140))
* **agent-readiness:** score and remediate a repo's readiness for AI agents ([#381](https://github.com/vanducng/skills/issues/381)) ([4ade8ef](https://github.com/vanducng/skills/commit/4ade8ef164a955b57ce72e7c870166d9378244f5))
* **agents:** track Claude Code subagent definitions beside the Codex TOMLs ([#290](https://github.com/vanducng/skills/issues/290)) ([5ac4084](https://github.com/vanducng/skills/commit/5ac4084995ac8c42b3b0f1e8c791cae795fb50d6))
* **aws:** add AWS CLI operations skill ([#323](https://github.com/vanducng/skills/issues/323)) ([46fb15f](https://github.com/vanducng/skills/commit/46fb15f53c9dd3c61497e8d9aeb9c95cb52e9aea))
* **braze:** add Braze CLI operations skill ([#362](https://github.com/vanducng/skills/issues/362)) ([97a1217](https://github.com/vanducng/skills/commit/97a12175007924cf63c3eaa6fd4cf0e0d2362c94))
* **braze:** documented persistent login ([#364](https://github.com/vanducng/skills/issues/364)) ([4a7b2f0](https://github.com/vanducng/skills/commit/4a7b2f0db1e8ff987e47232f3bfca50e63990810))
* **braze:** guide interactive login and retries ([#366](https://github.com/vanducng/skills/issues/366)) ([089bc69](https://github.com/vanducng/skills/commit/089bc69fb6e4e79e0d9e63ee5e9c421a2032e00d))
* **browser:** added ego-browser and teardown guidance ([#306](https://github.com/vanducng/skills/issues/306)) ([06ea5e6](https://github.com/vanducng/skills/commit/06ea5e6e1488a7461dc01f8f65172cabe99da5bf))
* consolidate golang micro-skills and adopt devops with literal triggers ([#280](https://github.com/vanducng/skills/issues/280)) ([b1acebc](https://github.com/vanducng/skills/commit/b1acebc735145febadac1404fc9efce579e04e01))
* **diagram:** support workbench visuals and reference images ([5e9cae9](https://github.com/vanducng/skills/commit/5e9cae949e31157df473982ebdd0eedbbe9dab7d))
* **ego-browser:** add google-sheets learning for reliable cell writes ([7c1bb8d](https://github.com/vanducng/skills/commit/7c1bb8d7e28e2f7437bce5ba2c7a1fe5bafe89ba))
* **ego-browser:** confirm completed space cleanup ([#310](https://github.com/vanducng/skills/issues/310)) ([47fadb5](https://github.com/vanducng/skills/commit/47fadb57c2249754acb3b183a0a0d1cbd70e2673))
* **graphify:** track graphify v0.8.49 ([#270](https://github.com/vanducng/skills/issues/270)) ([d0b738c](https://github.com/vanducng/skills/commit/d0b738c3900a431187f14fd63821d6ecf13537f7))
* **hooks:** add Grok notify and dual-format tool envelopes ([#407](https://github.com/vanducng/skills/issues/407)) ([42af969](https://github.com/vanducng/skills/commit/42af969db6aee3706cb59bffd9e8a4e25e147034))
* **hooks:** name Herdr panes from first prompt ([#330](https://github.com/vanducng/skills/issues/330)) ([771e739](https://github.com/vanducng/skills/commit/771e739655da55a0fea41d344312c42020c156ef))
* **hooks:** ported all hooks to Python and fixed dual-runtime skill gaps ([#276](https://github.com/vanducng/skills/issues/276)) ([6f1e7cf](https://github.com/vanducng/skills/commit/6f1e7cfc7e5886f77a0abcf99a0ddf24ad00e21f))
* **hooks:** registered Codex context hook ([#221](https://github.com/vanducng/skills/issues/221)) ([a868cfe](https://github.com/vanducng/skills/commit/a868cfe693067925bb18c68bd3f0cb586d63584e))
* **hooks:** traced Claude Code, Codex, and pi sessions to Langfuse ([#375](https://github.com/vanducng/skills/issues/375)) ([0fd6c85](https://github.com/vanducng/skills/commit/0fd6c85ac191e80057d85b226a2c5fb410ec384b))
* **issue-invoice:** monthly hourly invoicing from PRs and tickets ([#386](https://github.com/vanducng/skills/issues/386)) ([da4df9a](https://github.com/vanducng/skills/commit/da4df9a68b40575e0e3eb3011792d71a517ea39d))
* **jira:** add local project rule profiles ([#278](https://github.com/vanducng/skills/issues/278)) ([662bbbe](https://github.com/vanducng/skills/commit/662bbbe8799c33527be0e059d5aeff1b69ef8b1d))
* **jira:** support inline image comments ([#340](https://github.com/vanducng/skills/issues/340)) ([ac3495c](https://github.com/vanducng/skills/commit/ac3495c159e1cd68445cd8427e77cf5b6d66c968))
* **miucr:** add miucr skill for miu-cr v0.11.0 ([784d1e4](https://github.com/vanducng/skills/commit/784d1e4fd90d8753f8d8f77b62eef5d3872ec553))
* **miucr:** document --mode review|checks reporter ([4daf4e6](https://github.com/vanducng/skills/commit/4daf4e63de0a4127084a7b1482a4925d9e1239c8))
* **miucr:** document --walkthrough-diagram + --min-severity + the review walkthrough ([5f17cbe](https://github.com/vanducng/skills/commit/5f17cbe6a3360c30f58b13bc876187a869fe6042))
* **miucr:** document -o sarif/pretty, --filter-mode, --sarif-out ([38caaae](https://github.com/vanducng/skills/commit/38caaaed058c108e00c7d681c331d188fa4c1e00))
* **miucr:** document [review] category_urls (rule-link) ([bfd56d7](https://github.com/vanducng/skills/commit/bfd56d78842eaf237f24a4eb82f92714e6afd38f))
* **miucr:** document codex model config + summary blocks + incremental + stack rules ([e564767](https://github.com/vanducng/skills/commit/e5647676919e2b40b64e8f5976cba5d906af980b))
* **miucr:** document finding title + rule grounding in the output contract ([750b8d2](https://github.com/vanducng/skills/commit/750b8d2375dc78dc6a341b3363df5bfe5fe81d9a))
* **miucr:** document hybrid PR review loop ([6ef1de4](https://github.com/vanducng/skills/commit/6ef1de4341950a0e001af002785f3abc1f8723a1))
* **miucr:** document miucr history (list/show/prune) + --no-save ([d0a87dc](https://github.com/vanducng/skills/commit/d0a87dc6ad629d13e7f366d25e978de932c501ee))
* **miucr:** document miucr upgrade command ([1a4aeea](https://github.com/vanducng/skills/commit/1a4aeea2e53b466f20856c95445601ac14432f2c))
* **miucr:** document review -v/-q progress flags ([7748674](https://github.com/vanducng/skills/commit/7748674daf12a31094059e2dcb16cf676c75fb19))
* **miucr:** init OAuth auth method + cleaner UX ([1880206](https://github.com/vanducng/skills/commit/1880206d940265a054a2a25d7acde9ce5a6e9149))
* **skill-creator:** add skill for authoring agent-ready skills ([#379](https://github.com/vanducng/skills/issues/379)) ([1b41dd1](https://github.com/vanducng/skills/commit/1b41dd117a5f4abedb76f908e55728cb4eee9cbd))
* **skill:** add a local data-science EDA skill ([#274](https://github.com/vanducng/skills/issues/274)) ([d462536](https://github.com/vanducng/skills/commit/d4625366f5e3cf98283e7af96ebe092737c79a1e))
* **skill:** improve Retell mutation guidance ([#358](https://github.com/vanducng/skills/issues/358)) ([15eca14](https://github.com/vanducng/skills/commit/15eca14388468a4365bc3b805b86e59fc1c5c5a9))
* **skills:** add cli-ts and voice-agent skills ([#316](https://github.com/vanducng/skills/issues/316)) ([11f0ab2](https://github.com/vanducng/skills/commit/11f0ab2681447f05c32a31a829e826596ae833e6))
* **skills:** add tech-docs skill ([#349](https://github.com/vanducng/skills/issues/349)) ([e18fd00](https://github.com/vanducng/skills/commit/e18fd00b02fdbe8533900417b51782ccdb4746e8))
* **skills:** added AWS and voice-agent operations ([#335](https://github.com/vanducng/skills/issues/335)) ([4323abd](https://github.com/vanducng/skills/commit/4323abd4ce13e34c0d4ecaf14e28b25fce1cb363))
* **smartsheet:** added safe CLI operator skill ([#345](https://github.com/vanducng/skills/issues/345)) ([1aba150](https://github.com/vanducng/skills/commit/1aba1500a3d9ca88a99eb5b1c5fc8e7d7418d79f))
* source-control Codex subagent definitions under agents/ ([04079e0](https://github.com/vanducng/skills/commit/04079e022584bbcedbcf015a091f3c8018833243))
* standardize local browser driving on agent-browser over CDP ([#304](https://github.com/vanducng/skills/issues/304)) ([51405ee](https://github.com/vanducng/skills/commit/51405eea5042875acdab85a3c3105ca83849aead))
* **superwhisper-cli:** add transcript workflow skill ([#301](https://github.com/vanducng/skills/issues/301)) ([7e77dbe](https://github.com/vanducng/skills/commit/7e77dbe099b97b5434c293900321287c610911c6))
* **superwhisper:** expand dictation diagnostics ([#404](https://github.com/vanducng/skills/issues/404)) ([e9e287e](https://github.com/vanducng/skills/commit/e9e287e3a0af46fbfa10ee847e300651d4564481))
* **tldraw-offline:** added verified artifact workflow ([#295](https://github.com/vanducng/skills/issues/295)) ([d2bd7fe](https://github.com/vanducng/skills/commit/d2bd7fe5510f3a0b778477eaf4d8d7adf57d4d83))
* **vd-cli:** add skill for the vd CLI — vendoring + agent observability ([#293](https://github.com/vanducng/skills/issues/293)) ([3e40715](https://github.com/vanducng/skills/commit/3e40715921f1a3946ac3c7539c2d20459f251ab5))
* **voice-agent:** added environment tag routing ([#332](https://github.com/vanducng/skills/issues/332)) ([0499b70](https://github.com/vanducng/skills/commit/0499b702e5e8a79ba06d22f5dc42e21d5f68100f))
* **workbench:** producer skills auto-claim a feature instead of scratch ([#263](https://github.com/vanducng/skills/issues/263)) ([bdfda7c](https://github.com/vanducng/skills/commit/bdfda7c38d350b89c6601210ab3c63d680a7e6d1))
* **worktree:** hand off Laravel Herd setup ([d5cd0f0](https://github.com/vanducng/skills/commit/d5cd0f0e82b16850b2e7df9c7e7928c6c30dfbd4))
* **worktree:** rename Herdr panes after create ([#308](https://github.com/vanducng/skills/issues/308)) ([cc8ad7e](https://github.com/vanducng/skills/commit/cc8ad7e9961ac56fc1c698808d5bd4a966e168f9))


### Bug Fixes

* **agents:** route Codex subagents to surviving skills after catalog collapse ([#287](https://github.com/vanducng/skills/issues/287)) ([99391de](https://github.com/vanducng/skills/commit/99391de4a24fb39023d4cb7ebb1aa7d20654925d))
* ban claude session links in PRs; document herd-worktree scout-block collision ([#299](https://github.com/vanducng/skills/issues/299)) ([05b54ba](https://github.com/vanducng/skills/commit/05b54babeda0c625c3a86a82c0fdc7ccf8587ca6))
* **braze:** document file-only credential resolution and array flag trap ([ba17413](https://github.com/vanducng/skills/commit/ba17413ac7dc9cc32e74c01baf50db97dae4958f))
* **cli-ts:** harden automated release guidance ([#322](https://github.com/vanducng/skills/issues/322)) ([f254cb5](https://github.com/vanducng/skills/commit/f254cb589603470910544ab46b33986c0ef5a0ad))
* **cli-ts:** harden npm audit triage ([#337](https://github.com/vanducng/skills/issues/337)) ([4edc4fe](https://github.com/vanducng/skills/commit/4edc4fe8d8561b1b8ff8111ae161ca4556f27853))
* **cli-ts:** make provider folders conditional ([#360](https://github.com/vanducng/skills/issues/360)) ([7a983a6](https://github.com/vanducng/skills/commit/7a983a610fad143fb513f0b79de25bbd549afdc6))
* **cook:** resolve relative .workbench plan paths from linked worktrees ([#284](https://github.com/vanducng/skills/issues/284)) ([0de9b66](https://github.com/vanducng/skills/commit/0de9b661f07b0aff83fcfaed50e589545d6b3e8b))
* **debug:** require causal proof before confirmation ([#326](https://github.com/vanducng/skills/issues/326)) ([e1e390f](https://github.com/vanducng/skills/commit/e1e390fd08c0d2f50d3d1dd2d8dc14246c1fa69b))
* **diagram:** allowed codex PNG without OpenRouter key ([cca93b8](https://github.com/vanducng/skills/commit/cca93b8f71d2548696dde92904d69119d63997c5))
* **diagram:** clarify docs asset workflow ([f9801ed](https://github.com/vanducng/skills/commit/f9801ed68d3e954ee7ae78dfdaa045a1906dff40))
* **diagram:** rejected stray generated lines ([a95d0c3](https://github.com/vanducng/skills/commit/a95d0c369fa282f57c7d27fb89aeecb4e4f2a7bc))
* **docs:** allow explicit agent guidance updates ([#225](https://github.com/vanducng/skills/issues/225)) ([8754b93](https://github.com/vanducng/skills/commit/8754b93ccbaeca37b4e6cbca153e68b776dc363c))
* **docs:** center navigation shell ([#343](https://github.com/vanducng/skills/issues/343)) ([375a3ce](https://github.com/vanducng/skills/commit/375a3ce5e06b763008e78a3ec372ce1dea1d11d2))
* **docs:** restore shell spacing ([#346](https://github.com/vanducng/skills/issues/346)) ([14cfa3b](https://github.com/vanducng/skills/commit/14cfa3b0e7931ab913ec9b65c8e8e9757383ccab))
* **docs:** restore Starlight layout ([#341](https://github.com/vanducng/skills/issues/341)) ([10d9748](https://github.com/vanducng/skills/commit/10d974879d67eb0205e0a869d8d3983c52015e2c))
* **ego-browser:** support active runtime helpers ([#320](https://github.com/vanducng/skills/issues/320)) ([a12c300](https://github.com/vanducng/skills/commit/a12c3008fc2df32bc188d556f1d36c3a18d15ae2))
* **herd-worktree,ego-browser:** document worktree-isolation Bash guard ([#409](https://github.com/vanducng/skills/issues/409)) ([337e025](https://github.com/vanducng/skills/commit/337e025d747b4ca8e1a83af87b3bd5f48542e03d))
* **herd-worktree:** document vite manifest setup ([#233](https://github.com/vanducng/skills/issues/233)) ([beaae7a](https://github.com/vanducng/skills/commit/beaae7a4dcbea5844eafcf2001d14f7796ca8735))
* **herdr:** corrected license and repo after the 0.8.0 upstream changes ([#393](https://github.com/vanducng/skills/issues/393)) ([aab1aaf](https://github.com/vanducng/skills/commit/aab1aafc8c9ca7f084ebbe0e462c97f11e9a743b))
* **hooks:** anchor .workbench to project, not a stray $HOME repo ([#218](https://github.com/vanducng/skills/issues/218)) ([758bd7d](https://github.com/vanducng/skills/commit/758bd7d6b4f5818817061845d22f3534fd1897d7))
* **hooks:** anchor umbrella at cwd when no git root ([#261](https://github.com/vanducng/skills/issues/261)) ([bd56b5f](https://github.com/vanducng/skills/commit/bd56b5f8428d094840c403a2a5a23e7d712db5bb))
* **hooks:** emit Codex-compatible UserPromptSubmit output ([77e1f75](https://github.com/vanducng/skills/commit/77e1f7575318218dc94918e96b70f7227c5c8d26))
* **hooks:** resolve merge-guard repo from the command, not just session cwd ([11d46ae](https://github.com/vanducng/skills/commit/11d46ae3271d45b2609a447e43852090282badae))
* **hooks:** stop scout-block false-positives; keep deep-mode agent schemas minimal ([#279](https://github.com/vanducng/skills/issues/279)) ([69a75ce](https://github.com/vanducng/skills/commit/69a75ce6a107da85e62df57e9200f024be5e8346))
* **jira,miudb:** clarify short-flag doc gaps found by skill audit ([#371](https://github.com/vanducng/skills/issues/371)) ([b31c7f2](https://github.com/vanducng/skills/commit/b31c7f2c2b6115c9343f97b6923b106cf1f62827))
* **jira:** document issue-create hang risk despite --no-input ([#384](https://github.com/vanducng/skills/issues/384)) ([7e1776b](https://github.com/vanducng/skills/commit/7e1776b3d024bf26ef8d175a5846237585636b3f))
* let codex diagrams skip openrouter key ([f72d927](https://github.com/vanducng/skills/commit/f72d927b58db72e4df21c7554ceecd9aafe205a0))
* **miucr,voice-agent:** close skill-audit trigger and timeout gaps ([#391](https://github.com/vanducng/skills/issues/391)) ([e1c2956](https://github.com/vanducng/skills/commit/e1c2956fd471e116ea278e1fe0be54b94db276df))
* **miucr:** document the self-approval dead end on your own PR ([a5eb111](https://github.com/vanducng/skills/commit/a5eb111a262072f9c1feb0940d50db4edde63022))
* **miucr:** example context_files -&gt; AGENTS.md (drop dangling docs/architecture.md) ([591eb94](https://github.com/vanducng/skills/commit/591eb948cbd8577583d3c4fb91d84ad07c8dea1e))
* **observability:** corrected recent skill error audits ([#297](https://github.com/vanducng/skills/issues/297)) ([a50575f](https://github.com/vanducng/skills/commit/a50575f2475b9b0fa6ca9898104420b222511e24))
* reject stray diagram lines ([15632d7](https://github.com/vanducng/skills/commit/15632d761c91bb626bd0bbfad72c6dcf8c97ae59))
* **ship:** add staging as a recognized ship target in the description ([#356](https://github.com/vanducng/skills/issues/356)) ([06c60d6](https://github.com/vanducng/skills/commit/06c60d6c5b4b75a4d34fda7a1665f34737712ee1))
* **ship:** block merge on active reviewers ([#396](https://github.com/vanducng/skills/issues/396)) ([f36382c](https://github.com/vanducng/skills/commit/f36382c0ba50651a4ff4b2bcb656bc2a8efe38b2))
* **ship:** resolve every review thread, not just the actionable ones ([e62bc55](https://github.com/vanducng/skills/commit/e62bc554c5d607931400171cc389a111e3b8bb16))
* **skill-audit:** stop misattributing unrecognized Skill calls to prior skill ([a760bfc](https://github.com/vanducng/skills/commit/a760bfc95afd4023273cc25015c640e739148297))
* **tech-docs:** keep header search clickable ([#354](https://github.com/vanducng/skills/issues/354)) ([4b9418f](https://github.com/vanducng/skills/commit/4b9418fdcc057236dba670f0854160920918b916))
* **tech-docs:** scope search trigger sizing ([#352](https://github.com/vanducng/skills/issues/352)) ([0cdd412](https://github.com/vanducng/skills/commit/0cdd4122ea6871bc68c2484f070e615c654e2cf2))
* **vd-cli:** document secret-safe hook deployment ([#328](https://github.com/vanducng/skills/issues/328)) ([5b69843](https://github.com/vanducng/skills/commit/5b69843c19161900118581ddb7cea52743be32fe))
* **voice-agent:** clarified saved login authentication ([#318](https://github.com/vanducng/skills/issues/318)) ([a2bf71d](https://github.com/vanducng/skills/commit/a2bf71d27e8b334e5f4057063588969832501541))
* **worktree:** document detach before removing base-branch checkout ([#240](https://github.com/vanducng/skills/issues/240)) ([85e4ef2](https://github.com/vanducng/skills/commit/85e4ef23ba589d83373d319d4b90e39fbbac026f))
* **worktree:** document dirty remove branch cleanup ([#236](https://github.com/vanducng/skills/issues/236)) ([44f3f45](https://github.com/vanducng/skills/commit/44f3f4590121a630b3f871a12ff90c034e576085))
* **worktree:** document the base-branch squat that blocks the main checkout ([e4537e9](https://github.com/vanducng/skills/commit/e4537e990018acd451ca9e2b88e6dec2c5d11206))

## [1.1.0](https://github.com/vanducng/skills/compare/v1.0.0...v1.1.0) (2026-08-12)


### Features

* add codex-workflow skill ([8af7632](https://github.com/vanducng/skills/commit/8af7632fc1b958ab27e02e017928f20eb92e5b5c))
* add graphify knowledge-graph skill ([f3eb6b5](https://github.com/vanducng/skills/commit/f3eb6b539808aa7b2fb9978f0a0191d498532d72))
* add herd-worktree skill (Laravel + Herd Pro worktrees) ([3f862b9](https://github.com/vanducng/skills/commit/3f862b90f43c9e3d12340bb78456d5bf8266f3b4))
* add skill-audit skill ([#286](https://github.com/vanducng/skills/issues/286)) ([77e2152](https://github.com/vanducng/skills/commit/77e21522915f99a5991c112f2a4fa4ea7420ba02))
* add zero-tech-debt and code-refactor-review skills ([#369](https://github.com/vanducng/skills/issues/369)) ([d32acfe](https://github.com/vanducng/skills/commit/d32acfe2942127e93d33a75ba61b85fe843eb140))
* **agent-readiness:** score and remediate a repo's readiness for AI agents ([#381](https://github.com/vanducng/skills/issues/381)) ([4ade8ef](https://github.com/vanducng/skills/commit/4ade8ef164a955b57ce72e7c870166d9378244f5))
* **agents:** track Claude Code subagent definitions beside the Codex TOMLs ([#290](https://github.com/vanducng/skills/issues/290)) ([5ac4084](https://github.com/vanducng/skills/commit/5ac4084995ac8c42b3b0f1e8c791cae795fb50d6))
* **aws:** add AWS CLI operations skill ([#323](https://github.com/vanducng/skills/issues/323)) ([46fb15f](https://github.com/vanducng/skills/commit/46fb15f53c9dd3c61497e8d9aeb9c95cb52e9aea))
* **braze:** add Braze CLI operations skill ([#362](https://github.com/vanducng/skills/issues/362)) ([97a1217](https://github.com/vanducng/skills/commit/97a12175007924cf63c3eaa6fd4cf0e0d2362c94))
* **braze:** documented persistent login ([#364](https://github.com/vanducng/skills/issues/364)) ([4a7b2f0](https://github.com/vanducng/skills/commit/4a7b2f0db1e8ff987e47232f3bfca50e63990810))
* **braze:** guide interactive login and retries ([#366](https://github.com/vanducng/skills/issues/366)) ([089bc69](https://github.com/vanducng/skills/commit/089bc69fb6e4e79e0d9e63ee5e9c421a2032e00d))
* **browser:** added ego-browser and teardown guidance ([#306](https://github.com/vanducng/skills/issues/306)) ([06ea5e6](https://github.com/vanducng/skills/commit/06ea5e6e1488a7461dc01f8f65172cabe99da5bf))
* consolidate golang micro-skills and adopt devops with literal triggers ([#280](https://github.com/vanducng/skills/issues/280)) ([b1acebc](https://github.com/vanducng/skills/commit/b1acebc735145febadac1404fc9efce579e04e01))
* **diagram:** support workbench visuals and reference images ([5e9cae9](https://github.com/vanducng/skills/commit/5e9cae949e31157df473982ebdd0eedbbe9dab7d))
* **ego-browser:** add google-sheets learning for reliable cell writes ([7c1bb8d](https://github.com/vanducng/skills/commit/7c1bb8d7e28e2f7437bce5ba2c7a1fe5bafe89ba))
* **ego-browser:** confirm completed space cleanup ([#310](https://github.com/vanducng/skills/issues/310)) ([47fadb5](https://github.com/vanducng/skills/commit/47fadb57c2249754acb3b183a0a0d1cbd70e2673))
* **graphify:** track graphify v0.8.49 ([#270](https://github.com/vanducng/skills/issues/270)) ([d0b738c](https://github.com/vanducng/skills/commit/d0b738c3900a431187f14fd63821d6ecf13537f7))
* **hooks:** add Grok notify and dual-format tool envelopes ([#407](https://github.com/vanducng/skills/issues/407)) ([42af969](https://github.com/vanducng/skills/commit/42af969db6aee3706cb59bffd9e8a4e25e147034))
* **hooks:** name Herdr panes from first prompt ([#330](https://github.com/vanducng/skills/issues/330)) ([771e739](https://github.com/vanducng/skills/commit/771e739655da55a0fea41d344312c42020c156ef))
* **hooks:** ported all hooks to Python and fixed dual-runtime skill gaps ([#276](https://github.com/vanducng/skills/issues/276)) ([6f1e7cf](https://github.com/vanducng/skills/commit/6f1e7cfc7e5886f77a0abcf99a0ddf24ad00e21f))
* **hooks:** registered Codex context hook ([#221](https://github.com/vanducng/skills/issues/221)) ([a868cfe](https://github.com/vanducng/skills/commit/a868cfe693067925bb18c68bd3f0cb586d63584e))
* **hooks:** route needs-you/turn-complete sounds through agent-notify ([d6d1905](https://github.com/vanducng/skills/commit/d6d19054038d2760f911af0fd3719281efe02785))
* **hooks:** traced Claude Code, Codex, and pi sessions to Langfuse ([#375](https://github.com/vanducng/skills/issues/375)) ([0fd6c85](https://github.com/vanducng/skills/commit/0fd6c85ac191e80057d85b226a2c5fb410ec384b))
* **issue-invoice:** monthly hourly invoicing from PRs and tickets ([#386](https://github.com/vanducng/skills/issues/386)) ([da4df9a](https://github.com/vanducng/skills/commit/da4df9a68b40575e0e3eb3011792d71a517ea39d))
* **jira:** add local project rule profiles ([#278](https://github.com/vanducng/skills/issues/278)) ([662bbbe](https://github.com/vanducng/skills/commit/662bbbe8799c33527be0e059d5aeff1b69ef8b1d))
* **jira:** support inline image comments ([#340](https://github.com/vanducng/skills/issues/340)) ([ac3495c](https://github.com/vanducng/skills/commit/ac3495c159e1cd68445cd8427e77cf5b6d66c968))
* **miucr:** add miucr skill for miu-cr v0.11.0 ([784d1e4](https://github.com/vanducng/skills/commit/784d1e4fd90d8753f8d8f77b62eef5d3872ec553))
* **miucr:** document --mode review|checks reporter ([4daf4e6](https://github.com/vanducng/skills/commit/4daf4e63de0a4127084a7b1482a4925d9e1239c8))
* **miucr:** document --walkthrough-diagram + --min-severity + the review walkthrough ([5f17cbe](https://github.com/vanducng/skills/commit/5f17cbe6a3360c30f58b13bc876187a869fe6042))
* **miucr:** document -o sarif/pretty, --filter-mode, --sarif-out ([38caaae](https://github.com/vanducng/skills/commit/38caaaed058c108e00c7d681c331d188fa4c1e00))
* **miucr:** document [review] category_urls (rule-link) ([bfd56d7](https://github.com/vanducng/skills/commit/bfd56d78842eaf237f24a4eb82f92714e6afd38f))
* **miucr:** document codex model config + summary blocks + incremental + stack rules ([e564767](https://github.com/vanducng/skills/commit/e5647676919e2b40b64e8f5976cba5d906af980b))
* **miucr:** document finding title + rule grounding in the output contract ([750b8d2](https://github.com/vanducng/skills/commit/750b8d2375dc78dc6a341b3363df5bfe5fe81d9a))
* **miucr:** document hybrid PR review loop ([6ef1de4](https://github.com/vanducng/skills/commit/6ef1de4341950a0e001af002785f3abc1f8723a1))
* **miucr:** document miucr history (list/show/prune) + --no-save ([d0a87dc](https://github.com/vanducng/skills/commit/d0a87dc6ad629d13e7f366d25e978de932c501ee))
* **miucr:** document miucr upgrade command ([1a4aeea](https://github.com/vanducng/skills/commit/1a4aeea2e53b466f20856c95445601ac14432f2c))
* **miucr:** document review -v/-q progress flags ([7748674](https://github.com/vanducng/skills/commit/7748674daf12a31094059e2dcb16cf676c75fb19))
* **miucr:** init OAuth auth method + cleaner UX ([1880206](https://github.com/vanducng/skills/commit/1880206d940265a054a2a25d7acde9ce5a6e9149))
* **skill-creator:** add skill for authoring agent-ready skills ([#379](https://github.com/vanducng/skills/issues/379)) ([1b41dd1](https://github.com/vanducng/skills/commit/1b41dd117a5f4abedb76f908e55728cb4eee9cbd))
* **skill:** add a local data-science EDA skill ([#274](https://github.com/vanducng/skills/issues/274)) ([d462536](https://github.com/vanducng/skills/commit/d4625366f5e3cf98283e7af96ebe092737c79a1e))
* **skill:** improve Retell mutation guidance ([#358](https://github.com/vanducng/skills/issues/358)) ([15eca14](https://github.com/vanducng/skills/commit/15eca14388468a4365bc3b805b86e59fc1c5c5a9))
* **skills:** add cli-ts and voice-agent skills ([#316](https://github.com/vanducng/skills/issues/316)) ([11f0ab2](https://github.com/vanducng/skills/commit/11f0ab2681447f05c32a31a829e826596ae833e6))
* **skills:** add tech-docs skill ([#349](https://github.com/vanducng/skills/issues/349)) ([e18fd00](https://github.com/vanducng/skills/commit/e18fd00b02fdbe8533900417b51782ccdb4746e8))
* **skills:** added AWS and voice-agent operations ([#335](https://github.com/vanducng/skills/issues/335)) ([4323abd](https://github.com/vanducng/skills/commit/4323abd4ce13e34c0d4ecaf14e28b25fce1cb363))
* **smartsheet:** added safe CLI operator skill ([#345](https://github.com/vanducng/skills/issues/345)) ([1aba150](https://github.com/vanducng/skills/commit/1aba1500a3d9ca88a99eb5b1c5fc8e7d7418d79f))
* source-control Codex subagent definitions under agents/ ([04079e0](https://github.com/vanducng/skills/commit/04079e022584bbcedbcf015a091f3c8018833243))
* standardize local browser driving on agent-browser over CDP ([#304](https://github.com/vanducng/skills/issues/304)) ([51405ee](https://github.com/vanducng/skills/commit/51405eea5042875acdab85a3c3105ca83849aead))
* **superwhisper-cli:** add transcript workflow skill ([#301](https://github.com/vanducng/skills/issues/301)) ([7e77dbe](https://github.com/vanducng/skills/commit/7e77dbe099b97b5434c293900321287c610911c6))
* **superwhisper:** expand dictation diagnostics ([#404](https://github.com/vanducng/skills/issues/404)) ([e9e287e](https://github.com/vanducng/skills/commit/e9e287e3a0af46fbfa10ee847e300651d4564481))
* **tldraw-offline:** added verified artifact workflow ([#295](https://github.com/vanducng/skills/issues/295)) ([d2bd7fe](https://github.com/vanducng/skills/commit/d2bd7fe5510f3a0b778477eaf4d8d7adf57d4d83))
* **vd-cli:** add skill for the vd CLI — vendoring + agent observability ([#293](https://github.com/vanducng/skills/issues/293)) ([3e40715](https://github.com/vanducng/skills/commit/3e40715921f1a3946ac3c7539c2d20459f251ab5))
* **voice-agent:** added environment tag routing ([#332](https://github.com/vanducng/skills/issues/332)) ([0499b70](https://github.com/vanducng/skills/commit/0499b702e5e8a79ba06d22f5dc42e21d5f68100f))
* **workbench:** producer skills auto-claim a feature instead of scratch ([#263](https://github.com/vanducng/skills/issues/263)) ([bdfda7c](https://github.com/vanducng/skills/commit/bdfda7c38d350b89c6601210ab3c63d680a7e6d1))
* **worktree:** hand off Laravel Herd setup ([d5cd0f0](https://github.com/vanducng/skills/commit/d5cd0f0e82b16850b2e7df9c7e7928c6c30dfbd4))
* **worktree:** rename Herdr panes after create ([#308](https://github.com/vanducng/skills/issues/308)) ([cc8ad7e](https://github.com/vanducng/skills/commit/cc8ad7e9961ac56fc1c698808d5bd4a966e168f9))


### Bug Fixes

* **agents:** route Codex subagents to surviving skills after catalog collapse ([#287](https://github.com/vanducng/skills/issues/287)) ([99391de](https://github.com/vanducng/skills/commit/99391de4a24fb39023d4cb7ebb1aa7d20654925d))
* ban claude session links in PRs; document herd-worktree scout-block collision ([#299](https://github.com/vanducng/skills/issues/299)) ([05b54ba](https://github.com/vanducng/skills/commit/05b54babeda0c625c3a86a82c0fdc7ccf8587ca6))
* **braze:** document file-only credential resolution and array flag trap ([ba17413](https://github.com/vanducng/skills/commit/ba17413ac7dc9cc32e74c01baf50db97dae4958f))
* **cli-ts:** harden automated release guidance ([#322](https://github.com/vanducng/skills/issues/322)) ([f254cb5](https://github.com/vanducng/skills/commit/f254cb589603470910544ab46b33986c0ef5a0ad))
* **cli-ts:** harden npm audit triage ([#337](https://github.com/vanducng/skills/issues/337)) ([4edc4fe](https://github.com/vanducng/skills/commit/4edc4fe8d8561b1b8ff8111ae161ca4556f27853))
* **cli-ts:** make provider folders conditional ([#360](https://github.com/vanducng/skills/issues/360)) ([7a983a6](https://github.com/vanducng/skills/commit/7a983a610fad143fb513f0b79de25bbd549afdc6))
* **cook:** resolve relative .workbench plan paths from linked worktrees ([#284](https://github.com/vanducng/skills/issues/284)) ([0de9b66](https://github.com/vanducng/skills/commit/0de9b661f07b0aff83fcfaed50e589545d6b3e8b))
* **debug:** require causal proof before confirmation ([#326](https://github.com/vanducng/skills/issues/326)) ([e1e390f](https://github.com/vanducng/skills/commit/e1e390fd08c0d2f50d3d1dd2d8dc14246c1fa69b))
* **diagram:** allowed codex PNG without OpenRouter key ([cca93b8](https://github.com/vanducng/skills/commit/cca93b8f71d2548696dde92904d69119d63997c5))
* **diagram:** clarify docs asset workflow ([f9801ed](https://github.com/vanducng/skills/commit/f9801ed68d3e954ee7ae78dfdaa045a1906dff40))
* **diagram:** rejected stray generated lines ([a95d0c3](https://github.com/vanducng/skills/commit/a95d0c369fa282f57c7d27fb89aeecb4e4f2a7bc))
* **docs:** allow explicit agent guidance updates ([#225](https://github.com/vanducng/skills/issues/225)) ([8754b93](https://github.com/vanducng/skills/commit/8754b93ccbaeca37b4e6cbca153e68b776dc363c))
* **docs:** center navigation shell ([#343](https://github.com/vanducng/skills/issues/343)) ([375a3ce](https://github.com/vanducng/skills/commit/375a3ce5e06b763008e78a3ec372ce1dea1d11d2))
* **docs:** restore shell spacing ([#346](https://github.com/vanducng/skills/issues/346)) ([14cfa3b](https://github.com/vanducng/skills/commit/14cfa3b0e7931ab913ec9b65c8e8e9757383ccab))
* **docs:** restore Starlight layout ([#341](https://github.com/vanducng/skills/issues/341)) ([10d9748](https://github.com/vanducng/skills/commit/10d974879d67eb0205e0a869d8d3983c52015e2c))
* **ego-browser:** support active runtime helpers ([#320](https://github.com/vanducng/skills/issues/320)) ([a12c300](https://github.com/vanducng/skills/commit/a12c3008fc2df32bc188d556f1d36c3a18d15ae2))
* **herd-worktree:** document vite manifest setup ([#233](https://github.com/vanducng/skills/issues/233)) ([beaae7a](https://github.com/vanducng/skills/commit/beaae7a4dcbea5844eafcf2001d14f7796ca8735))
* **herdr:** corrected license and repo after the 0.8.0 upstream changes ([#393](https://github.com/vanducng/skills/issues/393)) ([aab1aaf](https://github.com/vanducng/skills/commit/aab1aafc8c9ca7f084ebbe0e462c97f11e9a743b))
* **hooks:** anchor .workbench to project, not a stray $HOME repo ([#218](https://github.com/vanducng/skills/issues/218)) ([758bd7d](https://github.com/vanducng/skills/commit/758bd7d6b4f5818817061845d22f3534fd1897d7))
* **hooks:** anchor umbrella at cwd when no git root ([#261](https://github.com/vanducng/skills/issues/261)) ([bd56b5f](https://github.com/vanducng/skills/commit/bd56b5f8428d094840c403a2a5a23e7d712db5bb))
* **hooks:** emit Codex-compatible UserPromptSubmit output ([77e1f75](https://github.com/vanducng/skills/commit/77e1f7575318218dc94918e96b70f7227c5c8d26))
* **hooks:** fan out agent-notify Telegram to multiple chat ids ([6790dc0](https://github.com/vanducng/skills/commit/6790dc0428e0e3c57b6e7d5097ae28e0b69b9baa))
* **hooks:** resolve merge-guard repo from the command, not just session cwd ([11d46ae](https://github.com/vanducng/skills/commit/11d46ae3271d45b2609a447e43852090282badae))
* **hooks:** stop scout-block false-positives; keep deep-mode agent schemas minimal ([#279](https://github.com/vanducng/skills/issues/279)) ([69a75ce](https://github.com/vanducng/skills/commit/69a75ce6a107da85e62df57e9200f024be5e8346))
* **hooks:** suppress per-turn Telegram turn-complete pings by default ([cf1d15a](https://github.com/vanducng/skills/commit/cf1d15af9245ef2ae808620bc8d7b060969db2f2))
* **jira,miudb:** clarify short-flag doc gaps found by skill audit ([#371](https://github.com/vanducng/skills/issues/371)) ([b31c7f2](https://github.com/vanducng/skills/commit/b31c7f2c2b6115c9343f97b6923b106cf1f62827))
* **jira:** document issue-create hang risk despite --no-input ([#384](https://github.com/vanducng/skills/issues/384)) ([7e1776b](https://github.com/vanducng/skills/commit/7e1776b3d024bf26ef8d175a5846237585636b3f))
* let codex diagrams skip openrouter key ([f72d927](https://github.com/vanducng/skills/commit/f72d927b58db72e4df21c7554ceecd9aafe205a0))
* **miucr,voice-agent:** close skill-audit trigger and timeout gaps ([#391](https://github.com/vanducng/skills/issues/391)) ([e1c2956](https://github.com/vanducng/skills/commit/e1c2956fd471e116ea278e1fe0be54b94db276df))
* **miucr:** document the self-approval dead end on your own PR ([a5eb111](https://github.com/vanducng/skills/commit/a5eb111a262072f9c1feb0940d50db4edde63022))
* **miucr:** example context_files -&gt; AGENTS.md (drop dangling docs/architecture.md) ([591eb94](https://github.com/vanducng/skills/commit/591eb948cbd8577583d3c4fb91d84ad07c8dea1e))
* **observability:** corrected recent skill error audits ([#297](https://github.com/vanducng/skills/issues/297)) ([a50575f](https://github.com/vanducng/skills/commit/a50575f2475b9b0fa6ca9898104420b222511e24))
* reject stray diagram lines ([15632d7](https://github.com/vanducng/skills/commit/15632d761c91bb626bd0bbfad72c6dcf8c97ae59))
* **ship:** add staging as a recognized ship target in the description ([#356](https://github.com/vanducng/skills/issues/356)) ([06c60d6](https://github.com/vanducng/skills/commit/06c60d6c5b4b75a4d34fda7a1665f34737712ee1))
* **ship:** block merge on active reviewers ([#396](https://github.com/vanducng/skills/issues/396)) ([f36382c](https://github.com/vanducng/skills/commit/f36382c0ba50651a4ff4b2bcb656bc2a8efe38b2))
* **ship:** resolve every review thread, not just the actionable ones ([e62bc55](https://github.com/vanducng/skills/commit/e62bc554c5d607931400171cc389a111e3b8bb16))
* **skill-audit:** stop misattributing unrecognized Skill calls to prior skill ([a760bfc](https://github.com/vanducng/skills/commit/a760bfc95afd4023273cc25015c640e739148297))
* **tech-docs:** keep header search clickable ([#354](https://github.com/vanducng/skills/issues/354)) ([4b9418f](https://github.com/vanducng/skills/commit/4b9418fdcc057236dba670f0854160920918b916))
* **tech-docs:** scope search trigger sizing ([#352](https://github.com/vanducng/skills/issues/352)) ([0cdd412](https://github.com/vanducng/skills/commit/0cdd4122ea6871bc68c2484f070e615c654e2cf2))
* **vd-cli:** document secret-safe hook deployment ([#328](https://github.com/vanducng/skills/issues/328)) ([5b69843](https://github.com/vanducng/skills/commit/5b69843c19161900118581ddb7cea52743be32fe))
* **voice-agent:** clarified saved login authentication ([#318](https://github.com/vanducng/skills/issues/318)) ([a2bf71d](https://github.com/vanducng/skills/commit/a2bf71d27e8b334e5f4057063588969832501541))
* **worktree:** document detach before removing base-branch checkout ([#240](https://github.com/vanducng/skills/issues/240)) ([85e4ef2](https://github.com/vanducng/skills/commit/85e4ef23ba589d83373d319d4b90e39fbbac026f))
* **worktree:** document dirty remove branch cleanup ([#236](https://github.com/vanducng/skills/issues/236)) ([44f3f45](https://github.com/vanducng/skills/commit/44f3f4590121a630b3f871a12ff90c034e576085))
* **worktree:** document the base-branch squat that blocks the main checkout ([e4537e9](https://github.com/vanducng/skills/commit/e4537e990018acd451ca9e2b88e6dec2c5d11206))

## [1.0.0](https://github.com/vanducng/skills/compare/v0.43.0...v1.0.0) (2026-08-12)


### ⚠ BREAKING CHANGES

* **uiuxdesign:** skill renamed webdesign -> uiuxdesign

### Features

* add codex-workflow skill ([8af7632](https://github.com/vanducng/skills/commit/8af7632fc1b958ab27e02e017928f20eb92e5b5c))
* add graphify knowledge-graph skill ([f3eb6b5](https://github.com/vanducng/skills/commit/f3eb6b539808aa7b2fb9978f0a0191d498532d72))
* add herd-worktree skill (Laravel + Herd Pro worktrees) ([3f862b9](https://github.com/vanducng/skills/commit/3f862b90f43c9e3d12340bb78456d5bf8266f3b4))
* add last30days research skill (tracked from mvanhorn/last30days-skill) ([03074da](https://github.com/vanducng/skills/commit/03074da2c46a47e13bd588d0f677887a161b3038))
* add open-code-review skill (tracked from alibaba/open-code-review) ([#181](https://github.com/vanducng/skills/issues/181)) ([05e5ced](https://github.com/vanducng/skills/commit/05e5ced4e7f7d3d1eae59dcec45c0a21835a0e5c))
* add promo skills and resizable file-browser sidebar ([e7c142b](https://github.com/vanducng/skills/commit/e7c142be5fe8cee26c419c12806d6098aecd4750))
* add skill-audit skill ([#286](https://github.com/vanducng/skills/issues/286)) ([77e2152](https://github.com/vanducng/skills/commit/77e21522915f99a5991c112f2a4fa4ea7420ba02))
* add zero-tech-debt and code-refactor-review skills ([#369](https://github.com/vanducng/skills/issues/369)) ([d32acfe](https://github.com/vanducng/skills/commit/d32acfe2942127e93d33a75ba61b85fe843eb140))
* **agent-readiness:** score and remediate a repo's readiness for AI agents ([#381](https://github.com/vanducng/skills/issues/381)) ([4ade8ef](https://github.com/vanducng/skills/commit/4ade8ef164a955b57ce72e7c870166d9378244f5))
* **agents:** track Claude Code subagent definitions beside the Codex TOMLs ([#290](https://github.com/vanducng/skills/issues/290)) ([5ac4084](https://github.com/vanducng/skills/commit/5ac4084995ac8c42b3b0f1e8c791cae795fb50d6))
* **aws:** add AWS CLI operations skill ([#323](https://github.com/vanducng/skills/issues/323)) ([46fb15f](https://github.com/vanducng/skills/commit/46fb15f53c9dd3c61497e8d9aeb9c95cb52e9aea))
* **braze:** add Braze CLI operations skill ([#362](https://github.com/vanducng/skills/issues/362)) ([97a1217](https://github.com/vanducng/skills/commit/97a12175007924cf63c3eaa6fd4cf0e0d2362c94))
* **braze:** documented persistent login ([#364](https://github.com/vanducng/skills/issues/364)) ([4a7b2f0](https://github.com/vanducng/skills/commit/4a7b2f0db1e8ff987e47232f3bfca50e63990810))
* **braze:** guide interactive login and retries ([#366](https://github.com/vanducng/skills/issues/366)) ([089bc69](https://github.com/vanducng/skills/commit/089bc69fb6e4e79e0d9e63ee5e9c421a2032e00d))
* **browser:** added ego-browser and teardown guidance ([#306](https://github.com/vanducng/skills/issues/306)) ([06ea5e6](https://github.com/vanducng/skills/commit/06ea5e6e1488a7461dc01f8f65172cabe99da5bf))
* **code-review:** add codex-adapted review prompt ([#179](https://github.com/vanducng/skills/issues/179)) ([1b1a633](https://github.com/vanducng/skills/commit/1b1a633ad194df78abf5ffb5219b1ed4e3ca1e2b))
* consolidate golang micro-skills and adopt devops with literal triggers ([#280](https://github.com/vanducng/skills/issues/280)) ([b1acebc](https://github.com/vanducng/skills/commit/b1acebc735145febadac1404fc9efce579e04e01))
* **cook:** shared eval-dod runner for the goal gate ([#175](https://github.com/vanducng/skills/issues/175)) ([054439a](https://github.com/vanducng/skills/commit/054439a1c9835dff4ee509a76019915ed9cc412c))
* **dbdesign:** validate DBML with dbdocs before finishing a design ([464c98f](https://github.com/vanducng/skills/commit/464c98fb339a51bf0a08cf596c4ffcf64e460668))
* **devlog:** materialize vault posts and covers ([#189](https://github.com/vanducng/skills/issues/189)) ([d588e2b](https://github.com/vanducng/skills/commit/d588e2b2374233dc0b8a41ece94603fe0a4dc2fa))
* **diagram:** support workbench visuals and reference images ([5e9cae9](https://github.com/vanducng/skills/commit/5e9cae949e31157df473982ebdd0eedbbe9dab7d))
* **ego-browser:** add google-sheets learning for reliable cell writes ([7c1bb8d](https://github.com/vanducng/skills/commit/7c1bb8d7e28e2f7437bce5ba2c7a1fe5bafe89ba))
* **ego-browser:** confirm completed space cleanup ([#310](https://github.com/vanducng/skills/issues/310)) ([47fadb5](https://github.com/vanducng/skills/commit/47fadb57c2249754acb3b183a0a0d1cbd70e2673))
* feature-first .workbench — workbench skill + producer one-lining + CI gate ([#206](https://github.com/vanducng/skills/issues/206)) ([55fdabe](https://github.com/vanducng/skills/commit/55fdabe95e564a7df1ca1f31b2c58e2a1580a9f9))
* **graphify:** track graphify v0.8.49 ([#270](https://github.com/vanducng/skills/issues/270)) ([d0b738c](https://github.com/vanducng/skills/commit/d0b738c3900a431187f14fd63821d6ecf13537f7))
* **hooks:** add agent-notify + pr-merge-guard, managed via vd manifest ([e0e0d78](https://github.com/vanducng/skills/commit/e0e0d78e14bc32056bddc571e43b931ffed158e4))
* **hooks:** Codex icon 🟢→🔵 for clearer contrast with Claude 🟠 ([f601898](https://github.com/vanducng/skills/commit/f60189851cbc1dae74cf888ecc2a60b4ee5161ae))
* **hooks:** distinct agent icons — Claude 🟠, Codex 🟢 ([48a3fd2](https://github.com/vanducng/skills/commit/48a3fd2d74daa8694dbafb1dfd10c9e1c5c6f4c3))
* **hooks:** expandable blockquote preview for agent-notify ([f91b33c](https://github.com/vanducng/skills/commit/f91b33c571c4c51b8f31780046683e0b11f8437c))
* **hooks:** extend preview cap 700→3500 chars for longer expandable quotes ([c471cc1](https://github.com/vanducng/skills/commit/c471cc1da097d11cb3b317f22e28ad0d3c80fe9f))
* **hooks:** include tmux pane index in location (session:window:pane) ([c1c7b52](https://github.com/vanducng/skills/commit/c1c7b52ae78f01c1fe9bc6573922fa360a4db865))
* **hooks:** name Herdr panes from first prompt ([#330](https://github.com/vanducng/skills/issues/330)) ([771e739](https://github.com/vanducng/skills/commit/771e739655da55a0fea41d344312c42020c156ef))
* **hooks:** ported all hooks to Python and fixed dual-runtime skill gaps ([#276](https://github.com/vanducng/skills/issues/276)) ([6f1e7cf](https://github.com/vanducng/skills/commit/6f1e7cfc7e5886f77a0abcf99a0ddf24ad00e21f))
* **hooks:** preserve line breaks in preview; update README for 🟠/🔵 icons ([85d78e4](https://github.com/vanducng/skills/commit/85d78e4847f375536e51ee16357530e58f9cb827))
* **hooks:** registered Codex context hook ([#221](https://github.com/vanducng/skills/issues/221)) ([a868cfe](https://github.com/vanducng/skills/commit/a868cfe693067925bb18c68bd3f0cb586d63584e))
* **hooks:** route needs-you/turn-complete sounds through agent-notify ([d6d1905](https://github.com/vanducng/skills/commit/d6d19054038d2760f911af0fd3719281efe02785))
* **hooks:** traced Claude Code, Codex, and pi sessions to Langfuse ([#375](https://github.com/vanducng/skills/issues/375)) ([0fd6c85](https://github.com/vanducng/skills/commit/0fd6c85ac191e80057d85b226a2c5fb410ec384b))
* **hooks:** wire codex.notify so Codex shares the managed agent-notify copy ([ab7f625](https://github.com/vanducng/skills/commit/ab7f625f23fbd44e0c3dd664ef2b54b1d8b3c237))
* **issue-invoice:** monthly hourly invoicing from PRs and tickets ([#386](https://github.com/vanducng/skills/issues/386)) ([da4df9a](https://github.com/vanducng/skills/commit/da4df9a68b40575e0e3eb3011792d71a517ea39d))
* **jira:** add local project rule profiles ([#278](https://github.com/vanducng/skills/issues/278)) ([662bbbe](https://github.com/vanducng/skills/commit/662bbbe8799c33527be0e059d5aeff1b69ef8b1d))
* **jira:** support inline image comments ([#340](https://github.com/vanducng/skills/issues/340)) ([ac3495c](https://github.com/vanducng/skills/commit/ac3495c159e1cd68445cd8427e77cf5b6d66c968))
* **miucr:** add miucr skill for miu-cr v0.11.0 ([784d1e4](https://github.com/vanducng/skills/commit/784d1e4fd90d8753f8d8f77b62eef5d3872ec553))
* **miucr:** document --mode review|checks reporter ([4daf4e6](https://github.com/vanducng/skills/commit/4daf4e63de0a4127084a7b1482a4925d9e1239c8))
* **miucr:** document --walkthrough-diagram + --min-severity + the review walkthrough ([5f17cbe](https://github.com/vanducng/skills/commit/5f17cbe6a3360c30f58b13bc876187a869fe6042))
* **miucr:** document -o sarif/pretty, --filter-mode, --sarif-out ([38caaae](https://github.com/vanducng/skills/commit/38caaaed058c108e00c7d681c331d188fa4c1e00))
* **miucr:** document [review] category_urls (rule-link) ([bfd56d7](https://github.com/vanducng/skills/commit/bfd56d78842eaf237f24a4eb82f92714e6afd38f))
* **miucr:** document codex model config + summary blocks + incremental + stack rules ([e564767](https://github.com/vanducng/skills/commit/e5647676919e2b40b64e8f5976cba5d906af980b))
* **miucr:** document finding title + rule grounding in the output contract ([750b8d2](https://github.com/vanducng/skills/commit/750b8d2375dc78dc6a341b3363df5bfe5fe81d9a))
* **miucr:** document hybrid PR review loop ([6ef1de4](https://github.com/vanducng/skills/commit/6ef1de4341950a0e001af002785f3abc1f8723a1))
* **miucr:** document miucr history (list/show/prune) + --no-save ([d0a87dc](https://github.com/vanducng/skills/commit/d0a87dc6ad629d13e7f366d25e978de932c501ee))
* **miucr:** document miucr upgrade command ([1a4aeea](https://github.com/vanducng/skills/commit/1a4aeea2e53b466f20856c95445601ac14432f2c))
* **miucr:** document review -v/-q progress flags ([7748674](https://github.com/vanducng/skills/commit/7748674daf12a31094059e2dcb16cf676c75fb19))
* **miucr:** init OAuth auth method + cleaner UX ([1880206](https://github.com/vanducng/skills/commit/1880206d940265a054a2a25d7acde9ce5a6e9149))
* **plan,cook:** typed Definition of Done + cook final goal gate ([#173](https://github.com/vanducng/skills/issues/173)) ([b56e569](https://github.com/vanducng/skills/commit/b56e5697638aeb9fe3248898fdd66f41fdb44d99))
* **ship:** flag non-releasing commit types + Release-As force ([#171](https://github.com/vanducng/skills/issues/171)) ([620a914](https://github.com/vanducng/skills/commit/620a9142757a1b6220eb0d52cc5b1b1ab0f4af4f))
* **skill-creator:** add skill for authoring agent-ready skills ([#379](https://github.com/vanducng/skills/issues/379)) ([1b41dd1](https://github.com/vanducng/skills/commit/1b41dd117a5f4abedb76f908e55728cb4eee9cbd))
* **skill-evolve:** add session-driven skill-improvement skill ([3192fb6](https://github.com/vanducng/skills/commit/3192fb6438fbf46fb5011cccbcc542271cbd15b1))
* **skill:** add a local data-science EDA skill ([#274](https://github.com/vanducng/skills/issues/274)) ([d462536](https://github.com/vanducng/skills/commit/d4625366f5e3cf98283e7af96ebe092737c79a1e))
* **skill:** improve Retell mutation guidance ([#358](https://github.com/vanducng/skills/issues/358)) ([15eca14](https://github.com/vanducng/skills/commit/15eca14388468a4365bc3b805b86e59fc1c5c5a9))
* **skills:** add cli-ts and voice-agent skills ([#316](https://github.com/vanducng/skills/issues/316)) ([11f0ab2](https://github.com/vanducng/skills/commit/11f0ab2681447f05c32a31a829e826596ae833e6))
* **skills:** add tech-docs skill ([#349](https://github.com/vanducng/skills/issues/349)) ([e18fd00](https://github.com/vanducng/skills/commit/e18fd00b02fdbe8533900417b51782ccdb4746e8))
* **skills:** added AWS and voice-agent operations ([#335](https://github.com/vanducng/skills/issues/335)) ([4323abd](https://github.com/vanducng/skills/commit/4323abd4ce13e34c0d4ecaf14e28b25fce1cb363))
* **skills:** nest reports in one folder per feature ([a2752d8](https://github.com/vanducng/skills/commit/a2752d8718c898ffe6953e659bc6fe92a25d7755))
* **smartsheet:** added safe CLI operator skill ([#345](https://github.com/vanducng/skills/issues/345)) ([1aba150](https://github.com/vanducng/skills/commit/1aba1500a3d9ca88a99eb5b1c5fc8e7d7418d79f))
* source-control Codex subagent definitions under agents/ ([04079e0](https://github.com/vanducng/skills/commit/04079e022584bbcedbcf015a091f3c8018833243))
* standardize local browser driving on agent-browser over CDP ([#304](https://github.com/vanducng/skills/issues/304)) ([51405ee](https://github.com/vanducng/skills/commit/51405eea5042875acdab85a3c3105ca83849aead))
* **superwhisper-cli:** add transcript workflow skill ([#301](https://github.com/vanducng/skills/issues/301)) ([7e77dbe](https://github.com/vanducng/skills/commit/7e77dbe099b97b5434c293900321287c610911c6))
* **superwhisper:** expand dictation diagnostics ([#404](https://github.com/vanducng/skills/issues/404)) ([e9e287e](https://github.com/vanducng/skills/commit/e9e287e3a0af46fbfa10ee847e300651d4564481))
* **tldraw-offline:** added verified artifact workflow ([#295](https://github.com/vanducng/skills/issues/295)) ([d2bd7fe](https://github.com/vanducng/skills/commit/d2bd7fe5510f3a0b778477eaf4d8d7adf57d4d83))
* **vd-cli:** add skill for the vd CLI — vendoring + agent observability ([#293](https://github.com/vanducng/skills/issues/293)) ([3e40715](https://github.com/vanducng/skills/commit/3e40715921f1a3946ac3c7539c2d20459f251ab5))
* **voice-agent:** added environment tag routing ([#332](https://github.com/vanducng/skills/issues/332)) ([0499b70](https://github.com/vanducng/skills/commit/0499b702e5e8a79ba06d22f5dc42e21d5f68100f))
* **workbench:** producer skills auto-claim a feature instead of scratch ([#263](https://github.com/vanducng/skills/issues/263)) ([bdfda7c](https://github.com/vanducng/skills/commit/bdfda7c38d350b89c6601210ab3c63d680a7e6d1))
* **worktree:** hand off Laravel Herd setup ([d5cd0f0](https://github.com/vanducng/skills/commit/d5cd0f0e82b16850b2e7df9c7e7928c6c30dfbd4))
* **worktree:** rename Herdr panes after create ([#308](https://github.com/vanducng/skills/issues/308)) ([cc8ad7e](https://github.com/vanducng/skills/commit/cc8ad7e9961ac56fc1c698808d5bd4a966e168f9))


### Bug Fixes

* **agent-browser:** correct screenshot path syntax; add animated-drawer capture recipe + troubleshooting ([346f80c](https://github.com/vanducng/skills/commit/346f80c9936033a6e39a30e94bbbd6c80e051cc4))
* **agent-browser:** correct viewport command and add static-render recipe ([e4c82ba](https://github.com/vanducng/skills/commit/e4c82bac2a6f61d9427f504eb5168e75f59dca37))
* **agents:** route Codex subagents to surviving skills after catalog collapse ([#287](https://github.com/vanducng/skills/issues/287)) ([99391de](https://github.com/vanducng/skills/commit/99391de4a24fb39023d4cb7ebb1aa7d20654925d))
* ban claude session links in PRs; document herd-worktree scout-block collision ([#299](https://github.com/vanducng/skills/issues/299)) ([05b54ba](https://github.com/vanducng/skills/commit/05b54babeda0c625c3a86a82c0fdc7ccf8587ca6))
* **braze:** document file-only credential resolution and array flag trap ([ba17413](https://github.com/vanducng/skills/commit/ba17413ac7dc9cc32e74c01baf50db97dae4958f))
* **cli-ts:** harden automated release guidance ([#322](https://github.com/vanducng/skills/issues/322)) ([f254cb5](https://github.com/vanducng/skills/commit/f254cb589603470910544ab46b33986c0ef5a0ad))
* **cli-ts:** harden npm audit triage ([#337](https://github.com/vanducng/skills/issues/337)) ([4edc4fe](https://github.com/vanducng/skills/commit/4edc4fe8d8561b1b8ff8111ae161ca4556f27853))
* **cli-ts:** make provider folders conditional ([#360](https://github.com/vanducng/skills/issues/360)) ([7a983a6](https://github.com/vanducng/skills/commit/7a983a610fad143fb513f0b79de25bbd549afdc6))
* **cook,plan:** resolve eval-dod runner across install roots ([#177](https://github.com/vanducng/skills/issues/177)) ([50cdf9f](https://github.com/vanducng/skills/commit/50cdf9f46d263771d02dea2292ef0633fd021fce))
* **cook:** resolve relative .workbench plan paths from linked worktrees ([#284](https://github.com/vanducng/skills/issues/284)) ([0de9b66](https://github.com/vanducng/skills/commit/0de9b661f07b0aff83fcfaed50e589545d6b3e8b))
* **debug:** require causal proof before confirmation ([#326](https://github.com/vanducng/skills/issues/326)) ([e1e390f](https://github.com/vanducng/skills/commit/e1e390fd08c0d2f50d3d1dd2d8dc14246c1fa69b))
* **diagram:** allowed codex PNG without OpenRouter key ([cca93b8](https://github.com/vanducng/skills/commit/cca93b8f71d2548696dde92904d69119d63997c5))
* **diagram:** clarify docs asset workflow ([f9801ed](https://github.com/vanducng/skills/commit/f9801ed68d3e954ee7ae78dfdaa045a1906dff40))
* **diagram:** rejected stray generated lines ([a95d0c3](https://github.com/vanducng/skills/commit/a95d0c369fa282f57c7d27fb89aeecb4e4f2a7bc))
* **docs:** allow explicit agent guidance updates ([#225](https://github.com/vanducng/skills/issues/225)) ([8754b93](https://github.com/vanducng/skills/commit/8754b93ccbaeca37b4e6cbca153e68b776dc363c))
* **docs:** center navigation shell ([#343](https://github.com/vanducng/skills/issues/343)) ([375a3ce](https://github.com/vanducng/skills/commit/375a3ce5e06b763008e78a3ec372ce1dea1d11d2))
* **docs:** restore shell spacing ([#346](https://github.com/vanducng/skills/issues/346)) ([14cfa3b](https://github.com/vanducng/skills/commit/14cfa3b0e7931ab913ec9b65c8e8e9757383ccab))
* **docs:** restore Starlight layout ([#341](https://github.com/vanducng/skills/issues/341)) ([10d9748](https://github.com/vanducng/skills/commit/10d974879d67eb0205e0a869d8d3983c52015e2c))
* **ego-browser:** support active runtime helpers ([#320](https://github.com/vanducng/skills/issues/320)) ([a12c300](https://github.com/vanducng/skills/commit/a12c3008fc2df32bc188d556f1d36c3a18d15ae2))
* **herd-worktree:** document vite manifest setup ([#233](https://github.com/vanducng/skills/issues/233)) ([beaae7a](https://github.com/vanducng/skills/commit/beaae7a4dcbea5844eafcf2001d14f7796ca8735))
* **herdr:** corrected license and repo after the 0.8.0 upstream changes ([#393](https://github.com/vanducng/skills/issues/393)) ([aab1aaf](https://github.com/vanducng/skills/commit/aab1aafc8c9ca7f084ebbe0e462c97f11e9a743b))
* **hooks:** anchor .workbench to project, not a stray $HOME repo ([#218](https://github.com/vanducng/skills/issues/218)) ([758bd7d](https://github.com/vanducng/skills/commit/758bd7d6b4f5818817061845d22f3534fd1897d7))
* **hooks:** anchor umbrella at cwd when no git root ([#261](https://github.com/vanducng/skills/issues/261)) ([bd56b5f](https://github.com/vanducng/skills/commit/bd56b5f8428d094840c403a2a5a23e7d712db5bb))
* **hooks:** emit Codex-compatible UserPromptSubmit output ([77e1f75](https://github.com/vanducng/skills/commit/77e1f7575318218dc94918e96b70f7227c5c8d26))
* **hooks:** fan out agent-notify Telegram to multiple chat ids ([6790dc0](https://github.com/vanducng/skills/commit/6790dc0428e0e3c57b6e7d5097ae28e0b69b9baa))
* **hooks:** resolve merge-guard repo from the command, not just session cwd ([11d46ae](https://github.com/vanducng/skills/commit/11d46ae3271d45b2609a447e43852090282badae))
* **hooks:** stop scout-block false-positives; keep deep-mode agent schemas minimal ([#279](https://github.com/vanducng/skills/issues/279)) ([69a75ce](https://github.com/vanducng/skills/commit/69a75ce6a107da85e62df57e9200f024be5e8346))
* **hooks:** suppress per-turn Telegram turn-complete pings by default ([cf1d15a](https://github.com/vanducng/skills/commit/cf1d15af9245ef2ae808620bc8d7b060969db2f2))
* **jira,miudb:** clarify short-flag doc gaps found by skill audit ([#371](https://github.com/vanducng/skills/issues/371)) ([b31c7f2](https://github.com/vanducng/skills/commit/b31c7f2c2b6115c9343f97b6923b106cf1f62827))
* **jira:** document issue-create hang risk despite --no-input ([#384](https://github.com/vanducng/skills/issues/384)) ([7e1776b](https://github.com/vanducng/skills/commit/7e1776b3d024bf26ef8d175a5846237585636b3f))
* let codex diagrams skip openrouter key ([f72d927](https://github.com/vanducng/skills/commit/f72d927b58db72e4df21c7554ceecd9aafe205a0))
* **miucr,voice-agent:** close skill-audit trigger and timeout gaps ([#391](https://github.com/vanducng/skills/issues/391)) ([e1c2956](https://github.com/vanducng/skills/commit/e1c2956fd471e116ea278e1fe0be54b94db276df))
* **miucr:** document the self-approval dead end on your own PR ([a5eb111](https://github.com/vanducng/skills/commit/a5eb111a262072f9c1feb0940d50db4edde63022))
* **miucr:** example context_files -&gt; AGENTS.md (drop dangling docs/architecture.md) ([591eb94](https://github.com/vanducng/skills/commit/591eb948cbd8577583d3c4fb91d84ad07c8dea1e))
* **observability:** corrected recent skill error audits ([#297](https://github.com/vanducng/skills/issues/297)) ([a50575f](https://github.com/vanducng/skills/commit/a50575f2475b9b0fa6ca9898104420b222511e24))
* reject stray diagram lines ([15632d7](https://github.com/vanducng/skills/commit/15632d761c91bb626bd0bbfad72c6dcf8c97ae59))
* remove outdated sqlit skill ([847a843](https://github.com/vanducng/skills/commit/847a843e38a814421eb1eb7261db9324eeb5988d))
* remove outdated sqlit skill ([f2747cd](https://github.com/vanducng/skills/commit/f2747cd628ef959a54df20f35353fe0ac49f2270))
* **ship:** add staging as a recognized ship target in the description ([#356](https://github.com/vanducng/skills/issues/356)) ([06c60d6](https://github.com/vanducng/skills/commit/06c60d6c5b4b75a4d34fda7a1665f34737712ee1))
* **ship:** block merge on active reviewers ([#396](https://github.com/vanducng/skills/issues/396)) ([f36382c](https://github.com/vanducng/skills/commit/f36382c0ba50651a4ff4b2bcb656bc2a8efe38b2))
* **ship:** re-check PR comments after CI green before merge ([#186](https://github.com/vanducng/skills/issues/186)) ([11b474f](https://github.com/vanducng/skills/commit/11b474fb3520d216aacee24d44f89ce5ee8dbad1))
* **ship:** resolve every review thread, not just the actionable ones ([e62bc55](https://github.com/vanducng/skills/commit/e62bc554c5d607931400171cc389a111e3b8bb16))
* **skill-audit:** stop misattributing unrecognized Skill calls to prior skill ([a760bfc](https://github.com/vanducng/skills/commit/a760bfc95afd4023273cc25015c640e739148297))
* **tech-docs:** keep header search clickable ([#354](https://github.com/vanducng/skills/issues/354)) ([4b9418f](https://github.com/vanducng/skills/commit/4b9418fdcc057236dba670f0854160920918b916))
* **tech-docs:** scope search trigger sizing ([#352](https://github.com/vanducng/skills/issues/352)) ([0cdd412](https://github.com/vanducng/skills/commit/0cdd4122ea6871bc68c2484f070e615c654e2cf2))
* **vd-cli:** document secret-safe hook deployment ([#328](https://github.com/vanducng/skills/issues/328)) ([5b69843](https://github.com/vanducng/skills/commit/5b69843c19161900118581ddb7cea52743be32fe))
* **voice-agent:** clarified saved login authentication ([#318](https://github.com/vanducng/skills/issues/318)) ([a2bf71d](https://github.com/vanducng/skills/commit/a2bf71d27e8b334e5f4057063588969832501541))
* **worktree:** document detach before removing base-branch checkout ([#240](https://github.com/vanducng/skills/issues/240)) ([85e4ef2](https://github.com/vanducng/skills/commit/85e4ef23ba589d83373d319d4b90e39fbbac026f))
* **worktree:** document dirty remove branch cleanup ([#236](https://github.com/vanducng/skills/issues/236)) ([44f3f45](https://github.com/vanducng/skills/commit/44f3f4590121a630b3f871a12ff90c034e576085))
* **worktree:** document the base-branch squat that blocks the main checkout ([e4537e9](https://github.com/vanducng/skills/commit/e4537e990018acd451ca9e2b88e6dec2c5d11206))


### Code Refactoring

* **uiuxdesign:** rename webdesign -&gt; uiuxdesign; fold design-quality (anti-slop + 9/10 render-score-refactor loop) ([4100cd2](https://github.com/vanducng/skills/commit/4100cd2b7dc42c34ecd8497e12d5af7954fde642))

## [0.43.0](https://github.com/vanducng/skills/compare/v1.53.0...v0.43.0) (2026-08-10)


### ⚠ BREAKING CHANGES

* **uiuxdesign:** skill renamed webdesign -> uiuxdesign

### Features

* add cnpg skill — create/operate CloudNativePG on k8s (cloud + self-hosted) ([#93](https://github.com/vanducng/skills/issues/93)) ([177ec31](https://github.com/vanducng/skills/commit/177ec3139bbefdeb272c2d79ca0b7b1e353dbac3))
* add code-review and browser-profile skills, sync upstream browser ([#47](https://github.com/vanducng/skills/issues/47)) ([c817083](https://github.com/vanducng/skills/commit/c817083380eea03f16fefe0f27b6ac7e185d2a0b))
* add codex-workflow skill ([8af7632](https://github.com/vanducng/skills/commit/8af7632fc1b958ab27e02e017928f20eb92e5b5c))
* add devlog skill ([#83](https://github.com/vanducng/skills/issues/83)) ([ec7aaae](https://github.com/vanducng/skills/commit/ec7aaae0d6fa0dc99abc33a13139b9b7d16bb877))
* add graphify knowledge-graph skill ([f3eb6b5](https://github.com/vanducng/skills/commit/f3eb6b539808aa7b2fb9978f0a0191d498532d72))
* add herd-worktree skill (Laravel + Herd Pro worktrees) ([3f862b9](https://github.com/vanducng/skills/commit/3f862b90f43c9e3d12340bb78456d5bf8266f3b4))
* add last30days research skill (tracked from mvanhorn/last30days-skill) ([03074da](https://github.com/vanducng/skills/commit/03074da2c46a47e13bd588d0f677887a161b3038))
* add open-code-review skill (tracked from alibaba/open-code-review) ([#181](https://github.com/vanducng/skills/issues/181)) ([05e5ced](https://github.com/vanducng/skills/commit/05e5ced4e7f7d3d1eae59dcec45c0a21835a0e5c))
* add promo skills and resizable file-browser sidebar ([e7c142b](https://github.com/vanducng/skills/commit/e7c142be5fe8cee26c419c12806d6098aecd4750))
* add skill-audit skill ([#286](https://github.com/vanducng/skills/issues/286)) ([77e2152](https://github.com/vanducng/skills/commit/77e21522915f99a5991c112f2a4fa4ea7420ba02))
* add ultracode skill — disciplined multi-agent orchestration ([#97](https://github.com/vanducng/skills/issues/97)) ([05f8dca](https://github.com/vanducng/skills/commit/05f8dca0debba85aa27f93b18fa4632c573502da))
* add web e2e testing skill family ([#157](https://github.com/vanducng/skills/issues/157)) ([68fc8f7](https://github.com/vanducng/skills/commit/68fc8f7d49c5922faa9e29d5bb21bee2759d88f6))
* add zero-tech-debt and code-refactor-review skills ([#369](https://github.com/vanducng/skills/issues/369)) ([d32acfe](https://github.com/vanducng/skills/commit/d32acfe2942127e93d33a75ba61b85fe843eb140))
* adopt .work/ artifact umbrella across skills ([#129](https://github.com/vanducng/skills/issues/129)) ([9c26280](https://github.com/vanducng/skills/commit/9c26280f351a21cf391aa046eadbe72a1745757f))
* adopt SDLC improvements from addyosmani/agent-skills ([#164](https://github.com/vanducng/skills/issues/164)) ([560f72b](https://github.com/vanducng/skills/commit/560f72bc1c8507a9179ec5f19ac10a639c272080))
* **agent-readiness:** score and remediate a repo's readiness for AI agents ([#381](https://github.com/vanducng/skills/issues/381)) ([4ade8ef](https://github.com/vanducng/skills/commit/4ade8ef164a955b57ce72e7c870166d9378244f5))
* **agents:** track Claude Code subagent definitions beside the Codex TOMLs ([#290](https://github.com/vanducng/skills/issues/290)) ([5ac4084](https://github.com/vanducng/skills/commit/5ac4084995ac8c42b3b0f1e8c791cae795fb50d6))
* **aws:** add AWS CLI operations skill ([#323](https://github.com/vanducng/skills/issues/323)) ([46fb15f](https://github.com/vanducng/skills/commit/46fb15f53c9dd3c61497e8d9aeb9c95cb52e9aea))
* **braze:** add Braze CLI operations skill ([#362](https://github.com/vanducng/skills/issues/362)) ([97a1217](https://github.com/vanducng/skills/commit/97a12175007924cf63c3eaa6fd4cf0e0d2362c94))
* **braze:** documented persistent login ([#364](https://github.com/vanducng/skills/issues/364)) ([4a7b2f0](https://github.com/vanducng/skills/commit/4a7b2f0db1e8ff987e47232f3bfca50e63990810))
* **braze:** guide interactive login and retries ([#366](https://github.com/vanducng/skills/issues/366)) ([089bc69](https://github.com/vanducng/skills/commit/089bc69fb6e4e79e0d9e63ee5e9c421a2032e00d))
* **browser:** added ego-browser and teardown guidance ([#306](https://github.com/vanducng/skills/issues/306)) ([06ea5e6](https://github.com/vanducng/skills/commit/06ea5e6e1488a7461dc01f8f65172cabe99da5bf))
* **ci:** auto-push release tag from release-please workflow ([400f3a3](https://github.com/vanducng/skills/commit/400f3a3484777e6f09f9ec3f4bdd6a170540126c))
* **cktovd:** added claudekit→vd-cli migration runbook skill ([#139](https://github.com/vanducng/skills/issues/139)) ([d80dd7d](https://github.com/vanducng/skills/commit/d80dd7d4f49aa797ac6d86028a96749349367d28))
* **code-review:** add codex-adapted review prompt ([#179](https://github.com/vanducng/skills/issues/179)) ([1b1a633](https://github.com/vanducng/skills/commit/1b1a633ad194df78abf5ffb5219b1ed4e3ca1e2b))
* consolidate golang micro-skills and adopt devops with literal triggers ([#280](https://github.com/vanducng/skills/issues/280)) ([b1acebc](https://github.com/vanducng/skills/commit/b1acebc735145febadac1404fc9efce579e04e01))
* **cook:** shared eval-dod runner for the goal gate ([#175](https://github.com/vanducng/skills/issues/175)) ([054439a](https://github.com/vanducng/skills/commit/054439a1c9835dff4ee509a76019915ed9cc412c))
* **dbdesign:** validate DBML with dbdocs before finishing a design ([464c98f](https://github.com/vanducng/skills/commit/464c98fb339a51bf0a08cf596c4ffcf64e460668))
* **devlog:** gather release versions for posts ([#117](https://github.com/vanducng/skills/issues/117)) ([7ac62aa](https://github.com/vanducng/skills/commit/7ac62aaf32de4c69031a9aaab344e2c5f93a1ed9))
* **devlog:** materialize vault posts and covers ([#189](https://github.com/vanducng/skills/issues/189)) ([d588e2b](https://github.com/vanducng/skills/commit/d588e2b2374233dc0b8a41ece94603fe0a4dc2fa))
* **diagram:** abbreviate ERD card row counts (K/M/B) + full count tooltip ([#110](https://github.com/vanducng/skills/issues/110)) ([181fb50](https://github.com/vanducng/skills/commit/181fb5080770dae12239aa8774036d9bade5feae))
* **diagram:** add codex (gpt-image-2) image provider, default for PNG ([f857291](https://github.com/vanducng/skills/commit/f857291d2b760ab32d07e76a01e8d243cc6fb011))
* **diagram:** add MySQL introspection to er_html.py ER generator ([#102](https://github.com/vanducng/skills/issues/102)) ([a78a966](https://github.com/vanducng/skills/commit/a78a96615a4c8c63875141e8a5ac6377bbe8c518))
* **diagram:** add versioned workflow artifacts ([5f8778b](https://github.com/vanducng/skills/commit/5f8778bdc149652216585fe3030dda533b981b1c))
* **diagram:** added versioned artifacts and release automation ([90ed657](https://github.com/vanducng/skills/commit/90ed6579d1097524f645c4bec15a2a2157c3d885))
* **diagram:** clamp ERD initial fit zoom for legible columns ([#115](https://github.com/vanducng/skills/issues/115)) ([61b3147](https://github.com/vanducng/skills/commit/61b314738c551c5f535b6e29effc5430fa968f6e))
* **diagram:** ERD 'Focus selected (hide others)' view mode ([#112](https://github.com/vanducng/skills/issues/112)) ([f099133](https://github.com/vanducng/skills/commit/f0991339949d45d0a96e26688f8ba0dbf76d3bd0))
* **diagram:** harden SVG layout contract + add critique-revise pass ([8ca937e](https://github.com/vanducng/skills/commit/8ca937e6b432fa31f3f1feb8e571ebee7ce1d6e6))
* **diagram:** interactive ERD generator + DBML interop (+ skill fixes) ([#94](https://github.com/vanducng/skills/issues/94)) ([4fa8492](https://github.com/vanducng/skills/commit/4fa8492958ab5c8b703c09c87911104bd1d0db4e))
* **diagram:** support workbench visuals and reference images ([5e9cae9](https://github.com/vanducng/skills/commit/5e9cae949e31157df473982ebdd0eedbbe9dab7d))
* **diagram:** two-pass --engine skeleton (YAML → layout → paint) ([#23](https://github.com/vanducng/skills/issues/23)) ([0b3bdfb](https://github.com/vanducng/skills/commit/0b3bdfb8bdf4f27895d08e1201aa6e91a3f133c5))
* **docs:** publish zensical docs site ([1cfda17](https://github.com/vanducng/skills/commit/1cfda17fa105fe737d0e68660e5f8b604e2b0484))
* **ego-browser:** add google-sheets learning for reliable cell writes ([7c1bb8d](https://github.com/vanducng/skills/commit/7c1bb8d7e28e2f7437bce5ba2c7a1fe5bafe89ba))
* **ego-browser:** confirm completed space cleanup ([#310](https://github.com/vanducng/skills/issues/310)) ([47fadb5](https://github.com/vanducng/skills/commit/47fadb57c2249754acb3b183a0a0d1cbd70e2673))
* **fastreact:** add FastAPI + React full-stack webapp skill ([761468a](https://github.com/vanducng/skills/commit/761468aed14dd4fb5c563e27bcfbac3e02d67546))
* **fastreact:** added AWS deployment guidance ([#136](https://github.com/vanducng/skills/issues/136)) ([aa516e2](https://github.com/vanducng/skills/commit/aa516e261699ee7e7b53612cdb3f2e7ebe84f0de))
* **fastreact:** multi-tenant Google JIT/pending + admin grant, dialog close, table min-height, login footer/version, clickable logo, right-side docs TOC, client-copy discipline ([0f8fd71](https://github.com/vanducng/skills/commit/0f8fd7152b41d8b46d22b70ec7e23d9745339fd9))
* **fastreact:** standardize audit columns + soft delete; internal support-workspace + tenant scoping patterns ([abea4f3](https://github.com/vanducng/skills/commit/abea4f3cb97506b95848e2f27408020bac30d901))
* feature-first .workbench — workbench skill + producer one-lining + CI gate ([#206](https://github.com/vanducng/skills/issues/206)) ([55fdabe](https://github.com/vanducng/skills/commit/55fdabe95e564a7df1ca1f31b2c58e2a1580a9f9))
* **file-browser:** collapse sidebar by default + URL-driven tree rebase ([#18](https://github.com/vanducng/skills/issues/18)) ([60c8020](https://github.com/vanducng/skills/commit/60c802058adf5444a84f965bcd66f96c1c081b01))
* **file-browser:** persist sidebar root, kill click flash, unify font + add code copy ([#24](https://github.com/vanducng/skills/issues/24)) ([4811b6f](https://github.com/vanducng/skills/commit/4811b6f61d29d91fed71a4d19ba8e6616bd2fdd0))
* **file-browser:** real PDF viewer + dense gallery + 2-page spread ([#28](https://github.com/vanducng/skills/issues/28)) ([866fbca](https://github.com/vanducng/skills/commit/866fbca45b8f78d0d42d2234cdf6b7b5b3687324))
* **file-browser:** recursive sidebar search + fix iframe nav recursion ([#25](https://github.com/vanducng/skills/issues/25)) ([124dbaa](https://github.com/vanducng/skills/commit/124dbaaac77e731d1a93b581261d077931dd0d8b))
* **file-browser:** render table files ([cbbd230](https://github.com/vanducng/skills/commit/cbbd2307e78c3824b1ce1bb85632ea7fa976656c))
* **file-browser:** rendered table files ([2451ea7](https://github.com/vanducng/skills/commit/2451ea7c65e0fdf8820a665d1a397e56169cfa88))
* **graphify:** track graphify v0.8.49 ([#270](https://github.com/vanducng/skills/issues/270)) ([d0b738c](https://github.com/vanducng/skills/commit/d0b738c3900a431187f14fd63821d6ecf13537f7))
* **gws:** add Google Workspace skill ([8bff8ca](https://github.com/vanducng/skills/commit/8bff8ca1b66163541eb4a26a3945c51fc320ad9a))
* **hooks:** add agent-notify + pr-merge-guard, managed via vd manifest ([e0e0d78](https://github.com/vanducng/skills/commit/e0e0d78e14bc32056bddc571e43b931ffed158e4))
* **hooks:** Codex icon 🟢→🔵 for clearer contrast with Claude 🟠 ([f601898](https://github.com/vanducng/skills/commit/f60189851cbc1dae74cf888ecc2a60b4ee5161ae))
* **hooks:** distinct agent icons — Claude 🟠, Codex 🟢 ([48a3fd2](https://github.com/vanducng/skills/commit/48a3fd2d74daa8694dbafb1dfd10c9e1c5c6f4c3))
* **hooks:** expandable blockquote preview for agent-notify ([f91b33c](https://github.com/vanducng/skills/commit/f91b33c571c4c51b8f31780046683e0b11f8437c))
* **hooks:** extend preview cap 700→3500 chars for longer expandable quotes ([c471cc1](https://github.com/vanducng/skills/commit/c471cc1da097d11cb3b317f22e28ad0d3c80fe9f))
* **hooks:** include tmux pane index in location (session:window:pane) ([c1c7b52](https://github.com/vanducng/skills/commit/c1c7b52ae78f01c1fe9bc6573922fa360a4db865))
* **hooks:** name Herdr panes from first prompt ([#330](https://github.com/vanducng/skills/issues/330)) ([771e739](https://github.com/vanducng/skills/commit/771e739655da55a0fea41d344312c42020c156ef))
* **hooks:** ported all hooks to Python and fixed dual-runtime skill gaps ([#276](https://github.com/vanducng/skills/issues/276)) ([6f1e7cf](https://github.com/vanducng/skills/commit/6f1e7cfc7e5886f77a0abcf99a0ddf24ad00e21f))
* **hooks:** preserve line breaks in preview; update README for 🟠/🔵 icons ([85d78e4](https://github.com/vanducng/skills/commit/85d78e4847f375536e51ee16357530e58f9cb827))
* **hooks:** registered Codex context hook ([#221](https://github.com/vanducng/skills/issues/221)) ([a868cfe](https://github.com/vanducng/skills/commit/a868cfe693067925bb18c68bd3f0cb586d63584e))
* **hooks:** route needs-you/turn-complete sounds through agent-notify ([d6d1905](https://github.com/vanducng/skills/commit/d6d19054038d2760f911af0fd3719281efe02785))
* **hooks:** traced Claude Code, Codex, and pi sessions to Langfuse ([#375](https://github.com/vanducng/skills/issues/375)) ([0fd6c85](https://github.com/vanducng/skills/commit/0fd6c85ac191e80057d85b226a2c5fb410ec384b))
* **hooks:** wire codex.notify so Codex shares the managed agent-notify copy ([ab7f625](https://github.com/vanducng/skills/commit/ab7f625f23fbd44e0c3dd664ef2b54b1d8b3c237))
* **issue-invoice:** monthly hourly invoicing from PRs and tickets ([#386](https://github.com/vanducng/skills/issues/386)) ([da4df9a](https://github.com/vanducng/skills/commit/da4df9a68b40575e0e3eb3011792d71a517ea39d))
* **jira:** add local project rule profiles ([#278](https://github.com/vanducng/skills/issues/278)) ([662bbbe](https://github.com/vanducng/skills/commit/662bbbe8799c33527be0e059d5aeff1b69ef8b1d))
* **jira:** support inline image comments ([#340](https://github.com/vanducng/skills/issues/340)) ([ac3495c](https://github.com/vanducng/skills/commit/ac3495c159e1cd68445cd8427e77cf5b6d66c968))
* **miucr:** add miucr skill for miu-cr v0.11.0 ([784d1e4](https://github.com/vanducng/skills/commit/784d1e4fd90d8753f8d8f77b62eef5d3872ec553))
* **miucr:** document --mode review|checks reporter ([4daf4e6](https://github.com/vanducng/skills/commit/4daf4e63de0a4127084a7b1482a4925d9e1239c8))
* **miucr:** document --walkthrough-diagram + --min-severity + the review walkthrough ([5f17cbe](https://github.com/vanducng/skills/commit/5f17cbe6a3360c30f58b13bc876187a869fe6042))
* **miucr:** document -o sarif/pretty, --filter-mode, --sarif-out ([38caaae](https://github.com/vanducng/skills/commit/38caaaed058c108e00c7d681c331d188fa4c1e00))
* **miucr:** document [review] category_urls (rule-link) ([bfd56d7](https://github.com/vanducng/skills/commit/bfd56d78842eaf237f24a4eb82f92714e6afd38f))
* **miucr:** document codex model config + summary blocks + incremental + stack rules ([e564767](https://github.com/vanducng/skills/commit/e5647676919e2b40b64e8f5976cba5d906af980b))
* **miucr:** document finding title + rule grounding in the output contract ([750b8d2](https://github.com/vanducng/skills/commit/750b8d2375dc78dc6a341b3363df5bfe5fe81d9a))
* **miucr:** document hybrid PR review loop ([6ef1de4](https://github.com/vanducng/skills/commit/6ef1de4341950a0e001af002785f3abc1f8723a1))
* **miucr:** document miucr history (list/show/prune) + --no-save ([d0a87dc](https://github.com/vanducng/skills/commit/d0a87dc6ad629d13e7f366d25e978de932c501ee))
* **miucr:** document miucr upgrade command ([1a4aeea](https://github.com/vanducng/skills/commit/1a4aeea2e53b466f20856c95445601ac14432f2c))
* **miucr:** document review -v/-q progress flags ([7748674](https://github.com/vanducng/skills/commit/7748674daf12a31094059e2dcb16cf676c75fb19))
* **miucr:** init OAuth auth method + cleaner UX ([1880206](https://github.com/vanducng/skills/commit/1880206d940265a054a2a25d7acde9ce5a6e9149))
* **omnimedia:** add multimodal skill with Codex image-gen provider ([#34](https://github.com/vanducng/skills/issues/34)) ([eb6d35b](https://github.com/vanducng/skills/commit/eb6d35b1a5eb977a6354f86ff6a39150f9d79b5e))
* **open-design:** README hero banner recipe + close banner gap ([#127](https://github.com/vanducng/skills/issues/127)) ([e7bed8f](https://github.com/vanducng/skills/commit/e7bed8f43ae1de803b0a46fc235f79bfeb4a7ab1))
* **plan,cook:** typed Definition of Done + cook final goal gate ([#173](https://github.com/vanducng/skills/issues/173)) ([b56e569](https://github.com/vanducng/skills/commit/b56e5697638aeb9fe3248898fdd66f41fdb44d99))
* **pursue:** v0.2 Phase 1 — runtime router + refactor ([#56](https://github.com/vanducng/skills/issues/56)) ([8737c43](https://github.com/vanducng/skills/commit/8737c43b7d7473e7cbf05af27f1932273a909207))
* **pursue:** v0.2 Phases 2–5 — Codex runtime adapter complete (dogfood pending) ([#57](https://github.com/vanducng/skills/issues/57)) ([3b0c6c1](https://github.com/vanducng/skills/commit/3b0c6c13bfe7b781304654940b504c41a5cc2c75))
* **pursue:** v0.3 self-management improvements ([#60](https://github.com/vanducng/skills/issues/60), [#61](https://github.com/vanducng/skills/issues/61), [#64](https://github.com/vanducng/skills/issues/64), [#65](https://github.com/vanducng/skills/issues/65), [#66](https://github.com/vanducng/skills/issues/66)) ([#90](https://github.com/vanducng/skills/issues/90)) ([dc43e95](https://github.com/vanducng/skills/commit/dc43e955315898bb64f930da406e8f81fec10989))
* **pursue:** vd:pursue v0.1 — goal-driven workflow orchestrator ([#55](https://github.com/vanducng/skills/issues/55)) ([e9c08ec](https://github.com/vanducng/skills/commit/e9c08ec74eb59635f99f794821efb8554087cf92))
* **release:** add semver catalog automation ([2fdc3ef](https://github.com/vanducng/skills/commit/2fdc3efbe5170adfdd03d02dee8d041fcc3bd976))
* **rule-miner:** project scope writes AGENTS.md (CLAUDE.md symlinked) ([b0be972](https://github.com/vanducng/skills/commit/b0be972c3b57cd197e239308daa54d9a2bf81af7))
* **ship:** added ship pipeline skill ([#35](https://github.com/vanducng/skills/issues/35)) ([4357507](https://github.com/vanducng/skills/commit/43575078f0892ee1bbb6645968189449e5b6bb76))
* **ship:** flag non-releasing commit types + Release-As force ([#171](https://github.com/vanducng/skills/issues/171)) ([620a914](https://github.com/vanducng/skills/commit/620a9142757a1b6220eb0d52cc5b1b1ab0f4af4f))
* **skill-creator:** add skill for authoring agent-ready skills ([#379](https://github.com/vanducng/skills/issues/379)) ([1b41dd1](https://github.com/vanducng/skills/commit/1b41dd117a5f4abedb76f908e55728cb4eee9cbd))
* **skill-evolve:** add session-driven skill-improvement skill ([3192fb6](https://github.com/vanducng/skills/commit/3192fb6438fbf46fb5011cccbcc542271cbd15b1))
* **skill:** add a local data-science EDA skill ([#274](https://github.com/vanducng/skills/issues/274)) ([d462536](https://github.com/vanducng/skills/commit/d4625366f5e3cf98283e7af96ebe092737c79a1e))
* **skill:** improve Retell mutation guidance ([#358](https://github.com/vanducng/skills/issues/358)) ([15eca14](https://github.com/vanducng/skills/commit/15eca14388468a4365bc3b805b86e59fc1c5c5a9))
* **skill:** miudb ERD agentic recipe + ER viewer UX upgrades ([#108](https://github.com/vanducng/skills/issues/108)) ([8a5967e](https://github.com/vanducng/skills/commit/8a5967e9362ebd365c5ec828b13c852ca4dfd0a1))
* **skills/ship:** handle PR review comments in pipeline ([#40](https://github.com/vanducng/skills/issues/40)) ([cb1fd3a](https://github.com/vanducng/skills/commit/cb1fd3a4f2a30a0f87f52db76475ab2eb7e1326c))
* **skills:** add autoresearch family — optimize-loop, scenario, security ([4eec0e7](https://github.com/vanducng/skills/commit/4eec0e795ec467846f5195041147aaad84ff5ecc))
* **skills:** add autoresearch family — optimize-loop, scenario, security ([6b9fdba](https://github.com/vanducng/skills/commit/6b9fdbaaff52fec97aac8d358ef25e7ae26581a2))
* **skills:** add cli-ts and voice-agent skills ([#316](https://github.com/vanducng/skills/issues/316)) ([11f0ab2](https://github.com/vanducng/skills/commit/11f0ab2681447f05c32a31a829e826596ae833e6))
* **skills:** add gostack and py2go skills ([#50](https://github.com/vanducng/skills/issues/50)) ([7bb07b7](https://github.com/vanducng/skills/commit/7bb07b751f62956ce856aae313659ac55217b800))
* **skills:** add journal skill for personal dev log ([a66c19c](https://github.com/vanducng/skills/commit/a66c19cc86ee37f9f4860b82f72cf912f01cb38f))
* **skills:** add miudb skill ([fa1b0ec](https://github.com/vanducng/skills/commit/fa1b0ec87770096e55bf51eed01600697d3adcc4))
* **skills:** add plan-audit skill with vd:plan/cook integration ([#39](https://github.com/vanducng/skills/issues/39)) ([f29d8c9](https://github.com/vanducng/skills/commit/f29d8c9316d1c68f2946dcdea454f29c5e6a74f1))
* **skills:** add scout and debug, refresh brainstorm to 1.1.0 ([#38](https://github.com/vanducng/skills/issues/38)) ([4bd2434](https://github.com/vanducng/skills/commit/4bd2434c5aefccc7afc2b1e068196c9b4f8f5006))
* **skills:** add skill-management orchestrator ([472bc51](https://github.com/vanducng/skills/commit/472bc51d2d28dd34d3051889ac7aab4af24c88b0))
* **skills:** add tech-docs skill ([#349](https://github.com/vanducng/skills/issues/349)) ([e18fd00](https://github.com/vanducng/skills/commit/e18fd00b02fdbe8533900417b51782ccdb4746e8))
* **skills:** add vd:auto-loop autonomous goal-pursuit skill ([#41](https://github.com/vanducng/skills/issues/41)) ([adf8529](https://github.com/vanducng/skills/commit/adf85298a2a6d9777db3004f4c11f5f050c32475))
* **skills:** add vd:fix skill for cross-stack issue resolution ([#43](https://github.com/vanducng/skills/issues/43)) ([19d5209](https://github.com/vanducng/skills/commit/19d5209be3c1d8d9741157412401799ddabc53c9))
* **skills:** add worktree skill ([#51](https://github.com/vanducng/skills/issues/51)) ([e24fb4e](https://github.com/vanducng/skills/commit/e24fb4ea6678bb665a896adfb57a46a271987fae))
* **skills:** added AWS and voice-agent operations ([#335](https://github.com/vanducng/skills/issues/335)) ([4323abd](https://github.com/vanducng/skills/commit/4323abd4ce13e34c0d4ecaf14e28b25fce1cb363))
* **skills:** added rule-miner skill and code-review --ultra mode ([#86](https://github.com/vanducng/skills/issues/86)) ([d1a0bb7](https://github.com/vanducng/skills/commit/d1a0bb7b00131951b50fcf32a269a736c972c39f))
* **skills:** added vd:git, vd:docs, vd:twitter skills and extracted shared PR template ([#44](https://github.com/vanducng/skills/issues/44)) ([369f344](https://github.com/vanducng/skills/commit/369f344a33573da67147f6f1b3b1be29ed18af99))
* **skills:** brainstorm visual draft mode + ship --auto on-target recovery ([#45](https://github.com/vanducng/skills/issues/45)) ([393c5ae](https://github.com/vanducng/skills/commit/393c5ae6c4f66773a92024d750992379dba8a841))
* **skills:** nest reports in one folder per feature ([a2752d8](https://github.com/vanducng/skills/commit/a2752d8718c898ffe6953e659bc6fe92a25d7755))
* **smartsheet:** added safe CLI operator skill ([#345](https://github.com/vanducng/skills/issues/345)) ([1aba150](https://github.com/vanducng/skills/commit/1aba1500a3d9ca88a99eb5b1c5fc8e7d7418d79f))
* source-control Codex subagent definitions under agents/ ([04079e0](https://github.com/vanducng/skills/commit/04079e022584bbcedbcf015a091f3c8018833243))
* **sqlit:** add sqlit skill — scriptable SQL CLI for saved connections ([#68](https://github.com/vanducng/skills/issues/68)) ([5f1de75](https://github.com/vanducng/skills/commit/5f1de7569a2c26627fe96b2b39eccf543c0be603))
* standardize local browser driving on agent-browser over CDP ([#304](https://github.com/vanducng/skills/issues/304)) ([51405ee](https://github.com/vanducng/skills/commit/51405eea5042875acdab85a3c3105ca83849aead))
* **superwhisper-cli:** add transcript workflow skill ([#301](https://github.com/vanducng/skills/issues/301)) ([7e77dbe](https://github.com/vanducng/skills/commit/7e77dbe099b97b5434c293900321287c610911c6))
* **tldraw-offline:** added verified artifact workflow ([#295](https://github.com/vanducng/skills/issues/295)) ([d2bd7fe](https://github.com/vanducng/skills/commit/d2bd7fe5510f3a0b778477eaf4d8d7adf57d4d83))
* **ultracook:** merge pursue into a dynamic workflow conductor ([#123](https://github.com/vanducng/skills/issues/123)) ([955b470](https://github.com/vanducng/skills/commit/955b470de959fa83b56753e1726616a9e167de44))
* uppgrade the skill design ([#147](https://github.com/vanducng/skills/issues/147)) ([7be3fb0](https://github.com/vanducng/skills/commit/7be3fb0f58c9f1d2dc024c7cb12698aa5d55987b))
* **vd-cli:** add skill for the vd CLI — vendoring + agent observability ([#293](https://github.com/vanducng/skills/issues/293)) ([3e40715](https://github.com/vanducng/skills/commit/3e40715921f1a3946ac3c7539c2d20459f251ab5))
* **vd:** add local agent skill installer ([#29](https://github.com/vanducng/skills/issues/29)) ([d200b12](https://github.com/vanducng/skills/commit/d200b124a53efee9d529fc447c837c099cae4595))
* **vd:** passive upstream version check with one-line stderr nudge ([db883de](https://github.com/vanducng/skills/commit/db883deaa589c2def5494fdf7a5ac9bf377fb2e5))
* **vd:** support VD_ROOT env var for repo root resolution ([8308e06](https://github.com/vanducng/skills/commit/8308e069f3739d423dfc6bdccd08d4aadc13bef1))
* **voice-agent:** added environment tag routing ([#332](https://github.com/vanducng/skills/issues/332)) ([0499b70](https://github.com/vanducng/skills/commit/0499b702e5e8a79ba06d22f5dc42e21d5f68100f))
* **web-e2e:** per-worktree e2e via ${VAR} resolution from .env.worktree ([#167](https://github.com/vanducng/skills/issues/167)) ([6b7e73a](https://github.com/vanducng/skills/commit/6b7e73a68a7d5f8a52c62d6c9bded98b12fa244b))
* **webdesign:** add consolidated web design skill ([#143](https://github.com/vanducng/skills/issues/143)) ([f12c22f](https://github.com/vanducng/skills/commit/f12c22f388c0cfe2dfd5deba033634c190f38c87))
* **workbench:** producer skills auto-claim a feature instead of scratch ([#263](https://github.com/vanducng/skills/issues/263)) ([bdfda7c](https://github.com/vanducng/skills/commit/bdfda7c38d350b89c6601210ab3c63d680a7e6d1))
* **worktree:** hand off Laravel Herd setup ([d5cd0f0](https://github.com/vanducng/skills/commit/d5cd0f0e82b16850b2e7df9c7e7928c6c30dfbd4))
* **worktree:** prevent nested worktrees + repair, enter-by-default ([#166](https://github.com/vanducng/skills/issues/166)) ([00dc677](https://github.com/vanducng/skills/commit/00dc677112e1737cf25f289ba565f68283f1641c))
* **worktree:** rename Herdr panes after create ([#308](https://github.com/vanducng/skills/issues/308)) ([cc8ad7e](https://github.com/vanducng/skills/commit/cc8ad7e9961ac56fc1c698808d5bd4a966e168f9))
* **worktree:** standardize .work/trees root, add env/port/db lifecycle ([#149](https://github.com/vanducng/skills/issues/149)) ([fcfa265](https://github.com/vanducng/skills/commit/fcfa26555edc7e955548b3b1dfe7f51b7e7fe467))
* **worktree:** top-level .worktrees root, clean command, ultracook alignment ([#152](https://github.com/vanducng/skills/issues/152)) ([5f7d0e3](https://github.com/vanducng/skills/commit/5f7d0e341a2244c4215b4235844a37ae71d8a2e5))


### Bug Fixes

* **agent-browser:** correct screenshot path syntax; add animated-drawer capture recipe + troubleshooting ([346f80c](https://github.com/vanducng/skills/commit/346f80c9936033a6e39a30e94bbbd6c80e051cc4))
* **agent-browser:** correct viewport command and add static-render recipe ([e4c82ba](https://github.com/vanducng/skills/commit/e4c82bac2a6f61d9427f504eb5168e75f59dca37))
* **agents:** route Codex subagents to surviving skills after catalog collapse ([#287](https://github.com/vanducng/skills/issues/287)) ([99391de](https://github.com/vanducng/skills/commit/99391de4a24fb39023d4cb7ebb1aa7d20654925d))
* ban claude session links in PRs; document herd-worktree scout-block collision ([#299](https://github.com/vanducng/skills/issues/299)) ([05b54ba](https://github.com/vanducng/skills/commit/05b54babeda0c625c3a86a82c0fdc7ccf8587ca6))
* **braze:** document file-only credential resolution and array flag trap ([ba17413](https://github.com/vanducng/skills/commit/ba17413ac7dc9cc32e74c01baf50db97dae4958f))
* **ci:** actually strip vd/ prefix from tag before GoReleaser ([b670f13](https://github.com/vanducng/skills/commit/b670f133575999b131738ca69b19587dadf08129))
* **ci:** align docs-site check with Astro Starlight, purge zensical ([da06657](https://github.com/vanducng/skills/commit/da06657059d30ed7c98fdeb525e94eddc317f1a9))
* **ci:** bump release-please bootstrap-sha past historical PR [#16](https://github.com/vanducng/skills/issues/16) mismatch ([16dda8d](https://github.com/vanducng/skills/commit/16dda8dab06ba7ad044286d606a00ab311e04b9d))
* **ci:** drop vd/ tag prefix; use plain v* tags ([960650d](https://github.com/vanducng/skills/commit/960650dff1e1d4825618a85fa39b004a6916fc20))
* **ci:** set include-component-in-tag=false to match v* tag scheme ([ce29755](https://github.com/vanducng/skills/commit/ce29755034eaa0316f1c2bda630ece6413c2c8ff))
* **ci:** skip github-release in release-please; document manual tag step ([05d3e87](https://github.com/vanducng/skills/commit/05d3e8703cfc12650dd5e4f5a4bd36a8fc34c61f))
* **cli-ts:** harden automated release guidance ([#322](https://github.com/vanducng/skills/issues/322)) ([f254cb5](https://github.com/vanducng/skills/commit/f254cb589603470910544ab46b33986c0ef5a0ad))
* **cli-ts:** harden npm audit triage ([#337](https://github.com/vanducng/skills/issues/337)) ([4edc4fe](https://github.com/vanducng/skills/commit/4edc4fe8d8561b1b8ff8111ae161ca4556f27853))
* **cli-ts:** make provider folders conditional ([#360](https://github.com/vanducng/skills/issues/360)) ([7a983a6](https://github.com/vanducng/skills/commit/7a983a610fad143fb513f0b79de25bbd549afdc6))
* **cook,plan:** resolve eval-dod runner across install roots ([#177](https://github.com/vanducng/skills/issues/177)) ([50cdf9f](https://github.com/vanducng/skills/commit/50cdf9f46d263771d02dea2292ef0633fd021fce))
* **cook,ship:** encode parallel-fan-out and merge-discipline learnings ([#162](https://github.com/vanducng/skills/issues/162)) ([07c4e21](https://github.com/vanducng/skills/commit/07c4e212122ab863bae8ec6a6af9b8dd5b8c483f))
* **cook:** resolve relative .workbench plan paths from linked worktrees ([#284](https://github.com/vanducng/skills/issues/284)) ([0de9b66](https://github.com/vanducng/skills/commit/0de9b661f07b0aff83fcfaed50e589545d6b3e8b))
* **debug:** require causal proof before confirmation ([#326](https://github.com/vanducng/skills/issues/326)) ([e1e390f](https://github.com/vanducng/skills/commit/e1e390fd08c0d2f50d3d1dd2d8dc14246c1fa69b))
* **diagram:** allowed codex PNG without OpenRouter key ([cca93b8](https://github.com/vanducng/skills/commit/cca93b8f71d2548696dde92904d69119d63997c5))
* **diagram:** clarify docs asset workflow ([f9801ed](https://github.com/vanducng/skills/commit/f9801ed68d3e954ee7ae78dfdaa045a1906dff40))
* **diagram:** ERD interaction + layout UX in er_html.py ([#106](https://github.com/vanducng/skills/issues/106)) ([357df45](https://github.com/vanducng/skills/commit/357df455a939fb6bc991455991fa87572dfaec74))
* **diagram:** rejected stray generated lines ([a95d0c3](https://github.com/vanducng/skills/commit/a95d0c369fa282f57c7d27fb89aeecb4e4f2a7bc))
* **diagram:** render workflow swimlanes ([a7ceb8f](https://github.com/vanducng/skills/commit/a7ceb8f6e3415ccf94e909af9bb490a61b80984d))
* **docs:** align zensical homepage layout ([20bf577](https://github.com/vanducng/skills/commit/20bf577eee524c291b56e7d2059006b838f2421f))
* **docs:** allow explicit agent guidance updates ([#225](https://github.com/vanducng/skills/issues/225)) ([8754b93](https://github.com/vanducng/skills/commit/8754b93ccbaeca37b4e6cbca153e68b776dc363c))
* **docs:** center navigation shell ([#343](https://github.com/vanducng/skills/issues/343)) ([375a3ce](https://github.com/vanducng/skills/commit/375a3ce5e06b763008e78a3ec372ce1dea1d11d2))
* **docs:** refine architecture diagram layout ([df265bc](https://github.com/vanducng/skills/commit/df265bc82d9f6038b97167ccd644624a3d198c33))
* **docs:** restore shell spacing ([#346](https://github.com/vanducng/skills/issues/346)) ([14cfa3b](https://github.com/vanducng/skills/commit/14cfa3b0e7931ab913ec9b65c8e8e9757383ccab))
* **docs:** restore Starlight layout ([#341](https://github.com/vanducng/skills/issues/341)) ([10d9748](https://github.com/vanducng/skills/commit/10d974879d67eb0205e0a869d8d3983c52015e2c))
* **docs:** tighten ultracook hero banner, remove black gap ([#125](https://github.com/vanducng/skills/issues/125)) ([15052df](https://github.com/vanducng/skills/commit/15052dfc34d4f61094b9438a5939f8043508de5e))
* **ego-browser:** support active runtime helpers ([#320](https://github.com/vanducng/skills/issues/320)) ([a12c300](https://github.com/vanducng/skills/commit/a12c3008fc2df32bc188d556f1d36c3a18d15ae2))
* **fastreact:** save visual exports to topic subfolder under visuals dir ([#137](https://github.com/vanducng/skills/issues/137)) ([47122e2](https://github.com/vanducng/skills/commit/47122e24091ad5443164d608825e2a3669189ab5))
* **file-browser:** left-align markdown tables ([08e97c3](https://github.com/vanducng/skills/commit/08e97c3f5e59403d151f2f99bfd7a742293c26ed))
* **file-browser:** make "Open raw" actually open raw ([#26](https://github.com/vanducng/skills/issues/26)) ([f7c569d](https://github.com/vanducng/skills/commit/f7c569dcab4f00bb0856afc1deba95342ebe187f))
* **file-browser:** redirect /file/ to /view for top-level nav + share novel-theme palette ([#22](https://github.com/vanducng/skills/issues/22)) ([4eee124](https://github.com/vanducng/skills/commit/4eee12458d2144c74fd3911bb5cd386999665410))
* **file-browser:** symmetric Source ↔ Render toggle on HTML viewer ([#27](https://github.com/vanducng/skills/issues/27)) ([7e9faf9](https://github.com/vanducng/skills/commit/7e9faf9c2adeb1f23926476d219aeb78cd1e5889))
* **fix:** strengthen diagnosis and verification workflow ([c90ba60](https://github.com/vanducng/skills/commit/c90ba60f456931e657877b781321460906a9df3b))
* **herd-worktree:** document vite manifest setup ([#233](https://github.com/vanducng/skills/issues/233)) ([beaae7a](https://github.com/vanducng/skills/commit/beaae7a4dcbea5844eafcf2001d14f7796ca8735))
* **herdr:** corrected license and repo after the 0.8.0 upstream changes ([#393](https://github.com/vanducng/skills/issues/393)) ([aab1aaf](https://github.com/vanducng/skills/commit/aab1aafc8c9ca7f084ebbe0e462c97f11e9a743b))
* **hooks:** anchor .workbench to project, not a stray $HOME repo ([#218](https://github.com/vanducng/skills/issues/218)) ([758bd7d](https://github.com/vanducng/skills/commit/758bd7d6b4f5818817061845d22f3534fd1897d7))
* **hooks:** anchor umbrella at cwd when no git root ([#261](https://github.com/vanducng/skills/issues/261)) ([bd56b5f](https://github.com/vanducng/skills/commit/bd56b5f8428d094840c403a2a5a23e7d712db5bb))
* **hooks:** emit Codex-compatible UserPromptSubmit output ([77e1f75](https://github.com/vanducng/skills/commit/77e1f7575318218dc94918e96b70f7227c5c8d26))
* **hooks:** fan out agent-notify Telegram to multiple chat ids ([6790dc0](https://github.com/vanducng/skills/commit/6790dc0428e0e3c57b6e7d5097ae28e0b69b9baa))
* **hooks:** resolve merge-guard repo from the command, not just session cwd ([11d46ae](https://github.com/vanducng/skills/commit/11d46ae3271d45b2609a447e43852090282badae))
* **hooks:** stop scout-block false-positives; keep deep-mode agent schemas minimal ([#279](https://github.com/vanducng/skills/issues/279)) ([69a75ce](https://github.com/vanducng/skills/commit/69a75ce6a107da85e62df57e9200f024be5e8346))
* **hooks:** suppress per-turn Telegram turn-complete pings by default ([cf1d15a](https://github.com/vanducng/skills/commit/cf1d15af9245ef2ae808620bc8d7b060969db2f2))
* **jira,miudb:** clarify short-flag doc gaps found by skill audit ([#371](https://github.com/vanducng/skills/issues/371)) ([b31c7f2](https://github.com/vanducng/skills/commit/b31c7f2c2b6115c9343f97b6923b106cf1f62827))
* **jira:** document issue-create hang risk despite --no-input ([#384](https://github.com/vanducng/skills/issues/384)) ([7e1776b](https://github.com/vanducng/skills/commit/7e1776b3d024bf26ef8d175a5846237585636b3f))
* let codex diagrams skip openrouter key ([f72d927](https://github.com/vanducng/skills/commit/f72d927b58db72e4df21c7554ceecd9aafe205a0))
* **miucr,voice-agent:** close skill-audit trigger and timeout gaps ([#391](https://github.com/vanducng/skills/issues/391)) ([e1c2956](https://github.com/vanducng/skills/commit/e1c2956fd471e116ea278e1fe0be54b94db276df))
* **miucr:** document the self-approval dead end on your own PR ([a5eb111](https://github.com/vanducng/skills/commit/a5eb111a262072f9c1feb0940d50db4edde63022))
* **miucr:** example context_files -&gt; AGENTS.md (drop dangling docs/architecture.md) ([591eb94](https://github.com/vanducng/skills/commit/591eb948cbd8577583d3c4fb91d84ad07c8dea1e))
* **observability:** corrected recent skill error audits ([#297](https://github.com/vanducng/skills/issues/297)) ([a50575f](https://github.com/vanducng/skills/commit/a50575f2475b9b0fa6ca9898104420b222511e24))
* **omnimedia:** raise codex image-gen default timeout to 600s ([90fbb54](https://github.com/vanducng/skills/commit/90fbb54bb7ad80e104f231ed04884648f605016a))
* **pursue:** correct codex hook registration ([f55cf3b](https://github.com/vanducng/skills/commit/f55cf3b402877df7be469bce80aac2b95cd2a3ad))
* reject stray diagram lines ([15632d7](https://github.com/vanducng/skills/commit/15632d761c91bb626bd0bbfad72c6dcf8c97ae59))
* remove outdated sqlit skill ([847a843](https://github.com/vanducng/skills/commit/847a843e38a814421eb1eb7261db9324eeb5988d))
* remove outdated sqlit skill ([f2747cd](https://github.com/vanducng/skills/commit/f2747cd628ef959a54df20f35353fe0ac49f2270))
* **research:** write reports under plans reports ([f1738e7](https://github.com/vanducng/skills/commit/f1738e75140f199c13d5db2e833604f8f9588375))
* **ship:** add staging as a recognized ship target in the description ([#356](https://github.com/vanducng/skills/issues/356)) ([06c60d6](https://github.com/vanducng/skills/commit/06c60d6c5b4b75a4d34fda7a1665f34737712ee1))
* **ship:** block merge on active reviewers ([#396](https://github.com/vanducng/skills/issues/396)) ([f36382c](https://github.com/vanducng/skills/commit/f36382c0ba50651a4ff4b2bcb656bc2a8efe38b2))
* **ship:** enforce PR template guardrails ([#82](https://github.com/vanducng/skills/issues/82)) ([bebfb3a](https://github.com/vanducng/skills/commit/bebfb3ac651a83dee46b235500b6f424c15fe0f2))
* **ship:** re-check PR comments after CI green before merge ([#186](https://github.com/vanducng/skills/issues/186)) ([11b474f](https://github.com/vanducng/skills/commit/11b474fb3520d216aacee24d44f89ce5ee8dbad1))
* **ship:** resolve every review thread, not just the actionable ones ([e62bc55](https://github.com/vanducng/skills/commit/e62bc554c5d607931400171cc389a111e3b8bb16))
* **skill-audit:** stop misattributing unrecognized Skill calls to prior skill ([a760bfc](https://github.com/vanducng/skills/commit/a760bfc95afd4023273cc25015c640e739148297))
* **skills:** report openable artifact locations ([94e83d0](https://github.com/vanducng/skills/commit/94e83d01622fc6dc3f4bee0ccb61da3b6908ea22))
* **skills:** use /vd: slash-command form in user-facing hints ([#52](https://github.com/vanducng/skills/issues/52)) ([4ea7a09](https://github.com/vanducng/skills/commit/4ea7a093b38add1cb63ac4f134678ba93a6a74d3))
* **tech-docs:** keep header search clickable ([#354](https://github.com/vanducng/skills/issues/354)) ([4b9418f](https://github.com/vanducng/skills/commit/4b9418fdcc057236dba670f0854160920918b916))
* **tech-docs:** scope search trigger sizing ([#352](https://github.com/vanducng/skills/issues/352)) ([0cdd412](https://github.com/vanducng/skills/commit/0cdd4122ea6871bc68c2484f070e615c654e2cf2))
* **ultracode:** reference real catalog skills ([#100](https://github.com/vanducng/skills/issues/100)) ([2eb96a6](https://github.com/vanducng/skills/commit/2eb96a696a2d3270fbac5611721230fd483af982))
* **ultracook:** rename skill from ultracode to avoid Claude Code keyword conflict ([#121](https://github.com/vanducng/skills/issues/121)) ([32d3269](https://github.com/vanducng/skills/commit/32d3269e8864a3851022b43c1b2e24a661b054f3))
* **ultracook:** store goal state outside project tree ([#145](https://github.com/vanducng/skills/issues/145)) ([7abddb4](https://github.com/vanducng/skills/commit/7abddb412d26d3cec226ea712a8bd22a02b023dc))
* **vd-cli:** document secret-safe hook deployment ([#328](https://github.com/vanducng/skills/issues/328)) ([5b69843](https://github.com/vanducng/skills/commit/5b69843c19161900118581ddb7cea52743be32fe))
* **vd-docs:** highlight active sidebar/TOC link as the user navigates ([#36](https://github.com/vanducng/skills/issues/36)) ([684cfef](https://github.com/vanducng/skills/commit/684cfef23e36e9dee984ef93e577598e8318d403))
* **vd-docs:** switch nav highlight to scrollspy so it stops on the right section ([#37](https://github.com/vanducng/skills/issues/37)) ([e005e9f](https://github.com/vanducng/skills/commit/e005e9fc0146650fae171364327043ac9289494e))
* **voice-agent:** clarified saved login authentication ([#318](https://github.com/vanducng/skills/issues/318)) ([a2bf71d](https://github.com/vanducng/skills/commit/a2bf71d27e8b334e5f4057063588969832501541))
* **web-e2e,opendesign:** encode session-hardened guidance ([#159](https://github.com/vanducng/skills/issues/159)) ([d9af3c1](https://github.com/vanducng/skills/commit/d9af3c10d8b6d60a7cf9a3e7cdaabe3128ae3195))
* **worktree:** document detach before removing base-branch checkout ([#240](https://github.com/vanducng/skills/issues/240)) ([85e4ef2](https://github.com/vanducng/skills/commit/85e4ef23ba589d83373d319d4b90e39fbbac026f))
* **worktree:** document dirty remove branch cleanup ([#236](https://github.com/vanducng/skills/issues/236)) ([44f3f45](https://github.com/vanducng/skills/commit/44f3f4590121a630b3f871a12ff90c034e576085))
* **worktree:** document the base-branch squat that blocks the main checkout ([e4537e9](https://github.com/vanducng/skills/commit/e4537e990018acd451ca9e2b88e6dec2c5d11206))
* **worktree:** make artifact paths worktree-aware in path-resolving skills ([#154](https://github.com/vanducng/skills/issues/154)) ([5600457](https://github.com/vanducng/skills/commit/5600457aa16a47dd8690843068f2057b2f89bee2))


### Reverts

* **ci:** restore release-please bootstrap-sha ([dad42cd](https://github.com/vanducng/skills/commit/dad42cd7d0833da9fa92a72bfe0e75320e27d0be))


### Miscellaneous Chores

* release 0.43.0 ([d6b120a](https://github.com/vanducng/skills/commit/d6b120aba5a58a85f509c6a6dcd5416ff1663f6e))


### Code Refactoring

* **uiuxdesign:** rename webdesign -&gt; uiuxdesign; fold design-quality (anti-slop + 9/10 render-score-refactor loop) ([4100cd2](https://github.com/vanducng/skills/commit/4100cd2b7dc42c34ecd8497e12d5af7954fde642))

## [1.53.0](https://github.com/vanducng/skills/compare/v1.52.5...v1.53.0) (2026-08-09)


### Features

* **ego-browser:** add google-sheets learning for reliable cell writes ([7c1bb8d](https://github.com/vanducng/skills/commit/7c1bb8d7e28e2f7437bce5ba2c7a1fe5bafe89ba))

## [1.52.5](https://github.com/vanducng/skills/compare/v1.52.4...v1.52.5) (2026-08-07)


### Bug Fixes

* **ship:** block merge on active reviewers ([#396](https://github.com/vanducng/skills/issues/396)) ([f36382c](https://github.com/vanducng/skills/commit/f36382c0ba50651a4ff4b2bcb656bc2a8efe38b2))

## [1.52.4](https://github.com/vanducng/skills/compare/v1.52.3...v1.52.4) (2026-08-06)


### Bug Fixes

* **herdr:** corrected license and repo after the 0.8.0 upstream changes ([#393](https://github.com/vanducng/skills/issues/393)) ([aab1aaf](https://github.com/vanducng/skills/commit/aab1aafc8c9ca7f084ebbe0e462c97f11e9a743b))

## [1.52.3](https://github.com/vanducng/skills/compare/v1.52.2...v1.52.3) (2026-08-06)


### Bug Fixes

* **miucr,voice-agent:** close skill-audit trigger and timeout gaps ([#391](https://github.com/vanducng/skills/issues/391)) ([e1c2956](https://github.com/vanducng/skills/commit/e1c2956fd471e116ea278e1fe0be54b94db276df))

## [1.52.2](https://github.com/vanducng/skills/compare/v1.52.1...v1.52.2) (2026-08-05)


### Bug Fixes

* **ship:** resolve every review thread, not just the actionable ones ([e62bc55](https://github.com/vanducng/skills/commit/e62bc554c5d607931400171cc389a111e3b8bb16))

## [1.52.1](https://github.com/vanducng/skills/compare/v1.52.0...v1.52.1) (2026-08-05)


### Bug Fixes

* **hooks:** resolve merge-guard repo from the command, not just session cwd ([11d46ae](https://github.com/vanducng/skills/commit/11d46ae3271d45b2609a447e43852090282badae))

## [1.52.0](https://github.com/vanducng/skills/compare/v1.51.1...v1.52.0) (2026-08-05)


### Features

* **issue-invoice:** monthly hourly invoicing from PRs and tickets ([#386](https://github.com/vanducng/skills/issues/386)) ([da4df9a](https://github.com/vanducng/skills/commit/da4df9a68b40575e0e3eb3011792d71a517ea39d))

## [1.51.1](https://github.com/vanducng/skills/compare/v1.51.0...v1.51.1) (2026-08-05)


### Bug Fixes

* **jira:** document issue-create hang risk despite --no-input ([#384](https://github.com/vanducng/skills/issues/384)) ([7e1776b](https://github.com/vanducng/skills/commit/7e1776b3d024bf26ef8d175a5846237585636b3f))

## [1.51.0](https://github.com/vanducng/skills/compare/v1.50.0...v1.51.0) (2026-08-04)


### Features

* **agent-readiness:** score and remediate a repo's readiness for AI agents ([#381](https://github.com/vanducng/skills/issues/381)) ([4ade8ef](https://github.com/vanducng/skills/commit/4ade8ef164a955b57ce72e7c870166d9378244f5))

## [1.50.0](https://github.com/vanducng/skills/compare/v1.49.1...v1.50.0) (2026-08-04)


### Features

* **skill-creator:** add skill for authoring agent-ready skills ([#379](https://github.com/vanducng/skills/issues/379)) ([1b41dd1](https://github.com/vanducng/skills/commit/1b41dd117a5f4abedb76f908e55728cb4eee9cbd))

## [1.49.1](https://github.com/vanducng/skills/compare/v1.49.0...v1.49.1) (2026-08-03)


### Bug Fixes

* **jira,miudb:** clarify short-flag doc gaps found by skill audit ([#371](https://github.com/vanducng/skills/issues/371)) ([b31c7f2](https://github.com/vanducng/skills/commit/b31c7f2c2b6115c9343f97b6923b106cf1f62827))

## [1.49.0](https://github.com/vanducng/skills/compare/v1.48.1...v1.49.0) (2026-08-03)


### Features

* **hooks:** traced Claude Code, Codex, and pi sessions to Langfuse ([#375](https://github.com/vanducng/skills/issues/375)) ([0fd6c85](https://github.com/vanducng/skills/commit/0fd6c85ac191e80057d85b226a2c5fb410ec384b))

## [1.48.1](https://github.com/vanducng/skills/compare/v1.48.0...v1.48.1) (2026-08-02)


### Bug Fixes

* **braze:** document file-only credential resolution and array flag trap ([ba17413](https://github.com/vanducng/skills/commit/ba17413ac7dc9cc32e74c01baf50db97dae4958f))

## [1.48.0](https://github.com/vanducng/skills/compare/v1.47.0...v1.48.0) (2026-08-01)


### Features

* add zero-tech-debt and code-refactor-review skills ([#369](https://github.com/vanducng/skills/issues/369)) ([d32acfe](https://github.com/vanducng/skills/commit/d32acfe2942127e93d33a75ba61b85fe843eb140))

## [1.47.0](https://github.com/vanducng/skills/compare/v1.46.0...v1.47.0) (2026-08-01)


### Features

* **braze:** guide interactive login and retries ([#366](https://github.com/vanducng/skills/issues/366)) ([089bc69](https://github.com/vanducng/skills/commit/089bc69fb6e4e79e0d9e63ee5e9c421a2032e00d))

## [1.46.0](https://github.com/vanducng/skills/compare/v1.45.0...v1.46.0) (2026-08-01)


### Features

* **braze:** documented persistent login ([#364](https://github.com/vanducng/skills/issues/364)) ([4a7b2f0](https://github.com/vanducng/skills/commit/4a7b2f0db1e8ff987e47232f3bfca50e63990810))

## [1.45.0](https://github.com/vanducng/skills/compare/v1.44.1...v1.45.0) (2026-08-01)


### Features

* **braze:** add Braze CLI operations skill ([#362](https://github.com/vanducng/skills/issues/362)) ([97a1217](https://github.com/vanducng/skills/commit/97a12175007924cf63c3eaa6fd4cf0e0d2362c94))

## [1.44.1](https://github.com/vanducng/skills/compare/v1.44.0...v1.44.1) (2026-08-01)


### Bug Fixes

* **cli-ts:** make provider folders conditional ([#360](https://github.com/vanducng/skills/issues/360)) ([7a983a6](https://github.com/vanducng/skills/commit/7a983a610fad143fb513f0b79de25bbd549afdc6))

## [1.44.0](https://github.com/vanducng/skills/compare/v1.43.3...v1.44.0) (2026-07-30)


### Features

* **skill:** improve Retell mutation guidance ([#358](https://github.com/vanducng/skills/issues/358)) ([15eca14](https://github.com/vanducng/skills/commit/15eca14388468a4365bc3b805b86e59fc1c5c5a9))

## [1.43.3](https://github.com/vanducng/skills/compare/v1.43.2...v1.43.3) (2026-07-30)


### Bug Fixes

* **ship:** add staging as a recognized ship target in the description ([#356](https://github.com/vanducng/skills/issues/356)) ([06c60d6](https://github.com/vanducng/skills/commit/06c60d6c5b4b75a4d34fda7a1665f34737712ee1))

## [1.43.2](https://github.com/vanducng/skills/compare/v1.43.1...v1.43.2) (2026-07-29)


### Bug Fixes

* **tech-docs:** keep header search clickable ([#354](https://github.com/vanducng/skills/issues/354)) ([4b9418f](https://github.com/vanducng/skills/commit/4b9418fdcc057236dba670f0854160920918b916))

## [1.43.1](https://github.com/vanducng/skills/compare/v1.43.0...v1.43.1) (2026-07-29)


### Bug Fixes

* **tech-docs:** scope search trigger sizing ([#352](https://github.com/vanducng/skills/issues/352)) ([0cdd412](https://github.com/vanducng/skills/commit/0cdd4122ea6871bc68c2484f070e615c654e2cf2))

## [1.43.0](https://github.com/vanducng/skills/compare/v1.42.0...v1.43.0) (2026-07-29)


### Features

* **jira:** support inline image comments ([#340](https://github.com/vanducng/skills/issues/340)) ([ac3495c](https://github.com/vanducng/skills/commit/ac3495c159e1cd68445cd8427e77cf5b6d66c968))

## [1.42.0](https://github.com/vanducng/skills/compare/v1.41.0...v1.42.0) (2026-07-29)


### Features

* **skills:** add tech-docs skill ([#349](https://github.com/vanducng/skills/issues/349)) ([e18fd00](https://github.com/vanducng/skills/commit/e18fd00b02fdbe8533900417b51782ccdb4746e8))

## [1.41.0](https://github.com/vanducng/skills/compare/v1.40.4...v1.41.0) (2026-07-29)


### Features

* **smartsheet:** added safe CLI operator skill ([#345](https://github.com/vanducng/skills/issues/345)) ([1aba150](https://github.com/vanducng/skills/commit/1aba1500a3d9ca88a99eb5b1c5fc8e7d7418d79f))

## [1.40.4](https://github.com/vanducng/skills/compare/v1.40.3...v1.40.4) (2026-07-29)


### Bug Fixes

* **docs:** restore shell spacing ([#346](https://github.com/vanducng/skills/issues/346)) ([14cfa3b](https://github.com/vanducng/skills/commit/14cfa3b0e7931ab913ec9b65c8e8e9757383ccab))

## [1.40.3](https://github.com/vanducng/skills/compare/v1.40.2...v1.40.3) (2026-07-29)


### Bug Fixes

* **docs:** center navigation shell ([#343](https://github.com/vanducng/skills/issues/343)) ([375a3ce](https://github.com/vanducng/skills/commit/375a3ce5e06b763008e78a3ec372ce1dea1d11d2))

## [1.40.2](https://github.com/vanducng/skills/compare/v1.40.1...v1.40.2) (2026-07-29)


### Bug Fixes

* **docs:** restore Starlight layout ([#341](https://github.com/vanducng/skills/issues/341)) ([10d9748](https://github.com/vanducng/skills/commit/10d974879d67eb0205e0a869d8d3983c52015e2c))

## [1.40.1](https://github.com/vanducng/skills/compare/v1.40.0...v1.40.1) (2026-07-29)


### Bug Fixes

* **cli-ts:** harden npm audit triage ([#337](https://github.com/vanducng/skills/issues/337)) ([4edc4fe](https://github.com/vanducng/skills/commit/4edc4fe8d8561b1b8ff8111ae161ca4556f27853))

## [1.40.0](https://github.com/vanducng/skills/compare/v1.39.0...v1.40.0) (2026-07-29)


### Features

* **skills:** added AWS and voice-agent operations ([#335](https://github.com/vanducng/skills/issues/335)) ([4323abd](https://github.com/vanducng/skills/commit/4323abd4ce13e34c0d4ecaf14e28b25fce1cb363))

## [1.39.0](https://github.com/vanducng/skills/compare/v1.38.0...v1.39.0) (2026-07-28)


### Features

* **voice-agent:** added environment tag routing ([#332](https://github.com/vanducng/skills/issues/332)) ([0499b70](https://github.com/vanducng/skills/commit/0499b702e5e8a79ba06d22f5dc42e21d5f68100f))

## [1.38.0](https://github.com/vanducng/skills/compare/v1.37.3...v1.38.0) (2026-07-28)


### Features

* **hooks:** name Herdr panes from first prompt ([#330](https://github.com/vanducng/skills/issues/330)) ([771e739](https://github.com/vanducng/skills/commit/771e739655da55a0fea41d344312c42020c156ef))

## [1.37.3](https://github.com/vanducng/skills/compare/v1.37.2...v1.37.3) (2026-07-28)


### Bug Fixes

* **vd-cli:** document secret-safe hook deployment ([#328](https://github.com/vanducng/skills/issues/328)) ([5b69843](https://github.com/vanducng/skills/commit/5b69843c19161900118581ddb7cea52743be32fe))

## [1.37.2](https://github.com/vanducng/skills/compare/v1.37.1...v1.37.2) (2026-07-28)


### Bug Fixes

* **debug:** require causal proof before confirmation ([#326](https://github.com/vanducng/skills/issues/326)) ([e1e390f](https://github.com/vanducng/skills/commit/e1e390fd08c0d2f50d3d1dd2d8dc14246c1fa69b))

## [1.37.1](https://github.com/vanducng/skills/compare/v1.37.0...v1.37.1) (2026-07-28)


### Bug Fixes

* **cli-ts:** harden automated release guidance ([#322](https://github.com/vanducng/skills/issues/322)) ([f254cb5](https://github.com/vanducng/skills/commit/f254cb589603470910544ab46b33986c0ef5a0ad))

## [1.37.0](https://github.com/vanducng/skills/compare/v1.36.2...v1.37.0) (2026-07-28)


### Features

* **aws:** add AWS CLI operations skill ([#323](https://github.com/vanducng/skills/issues/323)) ([46fb15f](https://github.com/vanducng/skills/commit/46fb15f53c9dd3c61497e8d9aeb9c95cb52e9aea))

## [1.36.2](https://github.com/vanducng/skills/compare/v1.36.1...v1.36.2) (2026-07-27)


### Bug Fixes

* **ego-browser:** support active runtime helpers ([#320](https://github.com/vanducng/skills/issues/320)) ([a12c300](https://github.com/vanducng/skills/commit/a12c3008fc2df32bc188d556f1d36c3a18d15ae2))

## [1.36.1](https://github.com/vanducng/skills/compare/v1.36.0...v1.36.1) (2026-07-27)


### Bug Fixes

* **voice-agent:** clarified saved login authentication ([#318](https://github.com/vanducng/skills/issues/318)) ([a2bf71d](https://github.com/vanducng/skills/commit/a2bf71d27e8b334e5f4057063588969832501541))

## [1.36.0](https://github.com/vanducng/skills/compare/v1.35.2...v1.36.0) (2026-07-27)


### Features

* **skills:** add cli-ts and voice-agent skills ([#316](https://github.com/vanducng/skills/issues/316)) ([11f0ab2](https://github.com/vanducng/skills/commit/11f0ab2681447f05c32a31a829e826596ae833e6))

## [1.35.2](https://github.com/vanducng/skills/compare/v1.35.1...v1.35.2) (2026-07-27)


### Bug Fixes

* **worktree:** document the base-branch squat that blocks the main checkout ([e4537e9](https://github.com/vanducng/skills/commit/e4537e990018acd451ca9e2b88e6dec2c5d11206))

## [1.35.1](https://github.com/vanducng/skills/compare/v1.35.0...v1.35.1) (2026-07-27)


### Bug Fixes

* **miucr:** document the self-approval dead end on your own PR ([a5eb111](https://github.com/vanducng/skills/commit/a5eb111a262072f9c1feb0940d50db4edde63022))

## [1.35.0](https://github.com/vanducng/skills/compare/v1.34.0...v1.35.0) (2026-07-27)


### Features

* **ego-browser:** confirm completed space cleanup ([#310](https://github.com/vanducng/skills/issues/310)) ([47fadb5](https://github.com/vanducng/skills/commit/47fadb57c2249754acb3b183a0a0d1cbd70e2673))

## [1.34.0](https://github.com/vanducng/skills/compare/v1.33.0...v1.34.0) (2026-07-27)


### Features

* **worktree:** rename Herdr panes after create ([#308](https://github.com/vanducng/skills/issues/308)) ([cc8ad7e](https://github.com/vanducng/skills/commit/cc8ad7e9961ac56fc1c698808d5bd4a966e168f9))

## [1.33.0](https://github.com/vanducng/skills/compare/v1.32.0...v1.33.0) (2026-07-25)


### Features

* **browser:** added ego-browser and teardown guidance ([#306](https://github.com/vanducng/skills/issues/306)) ([06ea5e6](https://github.com/vanducng/skills/commit/06ea5e6e1488a7461dc01f8f65172cabe99da5bf))

## [1.32.0](https://github.com/vanducng/skills/compare/v1.31.1...v1.32.0) (2026-07-24)


### Features

* standardize local browser driving on agent-browser over CDP ([#304](https://github.com/vanducng/skills/issues/304)) ([51405ee](https://github.com/vanducng/skills/commit/51405eea5042875acdab85a3c3105ca83849aead))

## [1.31.1](https://github.com/vanducng/skills/compare/v1.31.0...v1.31.1) (2026-07-23)


### Bug Fixes

* ban claude session links in PRs; document herd-worktree scout-block collision ([#299](https://github.com/vanducng/skills/issues/299)) ([05b54ba](https://github.com/vanducng/skills/commit/05b54babeda0c625c3a86a82c0fdc7ccf8587ca6))

## [1.31.0](https://github.com/vanducng/skills/compare/v1.30.1...v1.31.0) (2026-07-23)


### Features

* **superwhisper-cli:** add transcript workflow skill ([#301](https://github.com/vanducng/skills/issues/301)) ([7e77dbe](https://github.com/vanducng/skills/commit/7e77dbe099b97b5434c293900321287c610911c6))

## [1.30.1](https://github.com/vanducng/skills/compare/v1.30.0...v1.30.1) (2026-07-18)


### Bug Fixes

* **observability:** corrected recent skill error audits ([#297](https://github.com/vanducng/skills/issues/297)) ([a50575f](https://github.com/vanducng/skills/commit/a50575f2475b9b0fa6ca9898104420b222511e24))

## [1.30.0](https://github.com/vanducng/skills/compare/v1.29.0...v1.30.0) (2026-07-18)


### Features

* **tldraw-offline:** added verified artifact workflow ([#295](https://github.com/vanducng/skills/issues/295)) ([d2bd7fe](https://github.com/vanducng/skills/commit/d2bd7fe5510f3a0b778477eaf4d8d7adf57d4d83))

## [1.29.0](https://github.com/vanducng/skills/compare/v1.28.0...v1.29.0) (2026-07-17)


### Features

* **vd-cli:** add skill for the vd CLI — vendoring + agent observability ([#293](https://github.com/vanducng/skills/issues/293)) ([3e40715](https://github.com/vanducng/skills/commit/3e40715921f1a3946ac3c7539c2d20459f251ab5))

## [1.28.0](https://github.com/vanducng/skills/compare/v1.27.0...v1.28.0) (2026-07-17)


### Features

* **jira:** add local project rule profiles ([#278](https://github.com/vanducng/skills/issues/278)) ([662bbbe](https://github.com/vanducng/skills/commit/662bbbe8799c33527be0e059d5aeff1b69ef8b1d))

## [1.27.0](https://github.com/vanducng/skills/compare/v1.26.0...v1.27.0) (2026-07-17)


### Features

* **agents:** track Claude Code subagent definitions beside the Codex TOMLs ([#290](https://github.com/vanducng/skills/issues/290)) ([5ac4084](https://github.com/vanducng/skills/commit/5ac4084995ac8c42b3b0f1e8c791cae795fb50d6))

## [1.26.0](https://github.com/vanducng/skills/compare/v1.25.3...v1.26.0) (2026-07-17)


### Features

* add skill-audit skill ([#286](https://github.com/vanducng/skills/issues/286)) ([77e2152](https://github.com/vanducng/skills/commit/77e21522915f99a5991c112f2a4fa4ea7420ba02))

## [1.25.3](https://github.com/vanducng/skills/compare/v1.25.2...v1.25.3) (2026-07-17)


### Bug Fixes

* **agents:** route Codex subagents to surviving skills after catalog collapse ([#287](https://github.com/vanducng/skills/issues/287)) ([99391de](https://github.com/vanducng/skills/commit/99391de4a24fb39023d4cb7ebb1aa7d20654925d))

## [1.25.2](https://github.com/vanducng/skills/compare/v1.25.1...v1.25.2) (2026-07-17)


### Bug Fixes

* **cook:** resolve relative .workbench plan paths from linked worktrees ([#284](https://github.com/vanducng/skills/issues/284)) ([0de9b66](https://github.com/vanducng/skills/commit/0de9b661f07b0aff83fcfaed50e589545d6b3e8b))

## [1.25.1](https://github.com/vanducng/skills/compare/v1.25.0...v1.25.1) (2026-07-17)


### Bug Fixes

* **hooks:** stop scout-block false-positives; keep deep-mode agent schemas minimal ([#279](https://github.com/vanducng/skills/issues/279)) ([69a75ce](https://github.com/vanducng/skills/commit/69a75ce6a107da85e62df57e9200f024be5e8346))

## [1.25.0](https://github.com/vanducng/skills/compare/v1.24.0...v1.25.0) (2026-07-17)


### Features

* consolidate golang micro-skills and adopt devops with literal triggers ([#280](https://github.com/vanducng/skills/issues/280)) ([b1acebc](https://github.com/vanducng/skills/commit/b1acebc735145febadac1404fc9efce579e04e01))

## [1.24.0](https://github.com/vanducng/skills/compare/v1.23.0...v1.24.0) (2026-07-10)


### Features

* **hooks:** ported all hooks to Python and fixed dual-runtime skill gaps ([#276](https://github.com/vanducng/skills/issues/276)) ([6f1e7cf](https://github.com/vanducng/skills/commit/6f1e7cfc7e5886f77a0abcf99a0ddf24ad00e21f))

## [1.23.0](https://github.com/vanducng/skills/compare/v1.22.0...v1.23.0) (2026-07-06)


### Features

* **skill:** add a local data-science EDA skill ([#274](https://github.com/vanducng/skills/issues/274)) ([d462536](https://github.com/vanducng/skills/commit/d4625366f5e3cf98283e7af96ebe092737c79a1e))

## [1.22.0](https://github.com/vanducng/skills/compare/v1.21.0...v1.22.0) (2026-06-28)


### Features

* **graphify:** track graphify v0.8.49 ([#270](https://github.com/vanducng/skills/issues/270)) ([d0b738c](https://github.com/vanducng/skills/commit/d0b738c3900a431187f14fd63821d6ecf13537f7))

## [1.21.0](https://github.com/vanducng/skills/compare/v1.20.1...v1.21.0) (2026-06-28)


### Features

* **workbench:** producer skills auto-claim a feature instead of scratch ([#263](https://github.com/vanducng/skills/issues/263)) ([bdfda7c](https://github.com/vanducng/skills/commit/bdfda7c38d350b89c6601210ab3c63d680a7e6d1))

## [1.20.1](https://github.com/vanducng/skills/compare/v1.20.0...v1.20.1) (2026-06-28)


### Bug Fixes

* **hooks:** anchor umbrella at cwd when no git root ([#261](https://github.com/vanducng/skills/issues/261)) ([bd56b5f](https://github.com/vanducng/skills/commit/bd56b5f8428d094840c403a2a5a23e7d712db5bb))

## [1.20.0](https://github.com/vanducng/skills/compare/v1.19.0...v1.20.0) (2026-06-25)


### Features

* **miucr:** document hybrid PR review loop ([6ef1de4](https://github.com/vanducng/skills/commit/6ef1de4341950a0e001af002785f3abc1f8723a1))

## [1.19.0](https://github.com/vanducng/skills/compare/v1.18.0...v1.19.0) (2026-06-25)


### Features

* add codex-workflow skill ([8af7632](https://github.com/vanducng/skills/commit/8af7632fc1b958ab27e02e017928f20eb92e5b5c))

## [1.18.0](https://github.com/vanducng/skills/compare/v1.17.0...v1.18.0) (2026-06-25)


### Features

* source-control Codex subagent definitions under agents/ ([04079e0](https://github.com/vanducng/skills/commit/04079e022584bbcedbcf015a091f3c8018833243))

## [1.17.0](https://github.com/vanducng/skills/compare/v1.16.0...v1.17.0) (2026-06-24)


### Features

* **miucr:** document finding title + rule grounding in the output contract ([750b8d2](https://github.com/vanducng/skills/commit/750b8d2375dc78dc6a341b3363df5bfe5fe81d9a))

## [1.16.0](https://github.com/vanducng/skills/compare/v1.15.2...v1.16.0) (2026-06-24)


### Features

* **miucr:** document --walkthrough-diagram + --min-severity + the review walkthrough ([5f17cbe](https://github.com/vanducng/skills/commit/5f17cbe6a3360c30f58b13bc876187a869fe6042))

## [1.15.2](https://github.com/vanducng/skills/compare/v1.15.1...v1.15.2) (2026-06-24)


### Bug Fixes

* **diagram:** rejected stray generated lines ([a95d0c3](https://github.com/vanducng/skills/commit/a95d0c369fa282f57c7d27fb89aeecb4e4f2a7bc))
* reject stray diagram lines ([15632d7](https://github.com/vanducng/skills/commit/15632d761c91bb626bd0bbfad72c6dcf8c97ae59))

## [1.15.1](https://github.com/vanducng/skills/compare/v1.15.0...v1.15.1) (2026-06-24)


### Bug Fixes

* **diagram:** allowed codex PNG without OpenRouter key ([cca93b8](https://github.com/vanducng/skills/commit/cca93b8f71d2548696dde92904d69119d63997c5))
* let codex diagrams skip openrouter key ([f72d927](https://github.com/vanducng/skills/commit/f72d927b58db72e4df21c7554ceecd9aafe205a0))

## [1.15.0](https://github.com/vanducng/skills/compare/v1.14.1...v1.15.0) (2026-06-23)


### Features

* **miucr:** document codex model config + summary blocks + incremental + stack rules ([e564767](https://github.com/vanducng/skills/commit/e5647676919e2b40b64e8f5976cba5d906af980b))

## [1.14.1](https://github.com/vanducng/skills/compare/v1.14.0...v1.14.1) (2026-06-23)


### Bug Fixes

* **miucr:** example context_files -&gt; AGENTS.md (drop dangling docs/architecture.md) ([591eb94](https://github.com/vanducng/skills/commit/591eb948cbd8577583d3c4fb91d84ad07c8dea1e))

## [1.14.0](https://github.com/vanducng/skills/compare/v1.13.0...v1.14.0) (2026-06-22)


### Features

* **diagram:** support workbench visuals and reference images ([5e9cae9](https://github.com/vanducng/skills/commit/5e9cae949e31157df473982ebdd0eedbbe9dab7d))

## [1.13.0](https://github.com/vanducng/skills/compare/v1.12.0...v1.13.0) (2026-06-22)


### Features

* **miucr:** document [review] category_urls (rule-link) ([bfd56d7](https://github.com/vanducng/skills/commit/bfd56d78842eaf237f24a4eb82f92714e6afd38f))

## [1.12.0](https://github.com/vanducng/skills/compare/v1.11.0...v1.12.0) (2026-06-22)


### Features

* **miucr:** document --mode review|checks reporter ([4daf4e6](https://github.com/vanducng/skills/commit/4daf4e63de0a4127084a7b1482a4925d9e1239c8))

## [1.11.0](https://github.com/vanducng/skills/compare/v1.10.1...v1.11.0) (2026-06-22)


### Features

* **miucr:** document -o sarif/pretty, --filter-mode, --sarif-out ([38caaae](https://github.com/vanducng/skills/commit/38caaaed058c108e00c7d681c331d188fa4c1e00))

## [1.10.1](https://github.com/vanducng/skills/compare/v1.10.0...v1.10.1) (2026-06-22)


### Bug Fixes

* **worktree:** document detach before removing base-branch checkout ([#240](https://github.com/vanducng/skills/issues/240)) ([85e4ef2](https://github.com/vanducng/skills/commit/85e4ef23ba589d83373d319d4b90e39fbbac026f))

## [1.10.0](https://github.com/vanducng/skills/compare/v1.9.3...v1.10.0) (2026-06-22)


### Features

* **miucr:** document miucr history (list/show/prune) + --no-save ([d0a87dc](https://github.com/vanducng/skills/commit/d0a87dc6ad629d13e7f366d25e978de932c501ee))

## [1.9.3](https://github.com/vanducng/skills/compare/v1.9.2...v1.9.3) (2026-06-22)


### Bug Fixes

* **worktree:** document dirty remove branch cleanup ([#236](https://github.com/vanducng/skills/issues/236)) ([44f3f45](https://github.com/vanducng/skills/commit/44f3f4590121a630b3f871a12ff90c034e576085))

## [1.9.2](https://github.com/vanducng/skills/compare/v1.9.1...v1.9.2) (2026-06-22)


### Bug Fixes

* **hooks:** emit Codex-compatible UserPromptSubmit output ([77e1f75](https://github.com/vanducng/skills/commit/77e1f7575318218dc94918e96b70f7227c5c8d26))

## [1.9.1](https://github.com/vanducng/skills/compare/v1.9.0...v1.9.1) (2026-06-22)


### Bug Fixes

* **herd-worktree:** document vite manifest setup ([#233](https://github.com/vanducng/skills/issues/233)) ([beaae7a](https://github.com/vanducng/skills/commit/beaae7a4dcbea5844eafcf2001d14f7796ca8735))

## [1.9.0](https://github.com/vanducng/skills/compare/v1.8.0...v1.9.0) (2026-06-22)


### Features

* **miucr:** document review -v/-q progress flags ([7748674](https://github.com/vanducng/skills/commit/7748674daf12a31094059e2dcb16cf676c75fb19))

## [1.8.0](https://github.com/vanducng/skills/compare/v1.7.0...v1.8.0) (2026-06-22)


### Features

* **miucr:** init OAuth auth method + cleaner UX ([1880206](https://github.com/vanducng/skills/commit/1880206d940265a054a2a25d7acde9ce5a6e9149))

## [1.7.0](https://github.com/vanducng/skills/compare/v1.6.0...v1.7.0) (2026-06-22)


### Features

* **miucr:** document miucr upgrade command ([1a4aeea](https://github.com/vanducng/skills/commit/1a4aeea2e53b466f20856c95445601ac14432f2c))

## [1.6.0](https://github.com/vanducng/skills/compare/v1.5.0...v1.6.0) (2026-06-22)


### Features

* **worktree:** hand off Laravel Herd setup ([d5cd0f0](https://github.com/vanducng/skills/commit/d5cd0f0e82b16850b2e7df9c7e7928c6c30dfbd4))

## [1.5.0](https://github.com/vanducng/skills/compare/v1.4.0...v1.5.0) (2026-06-22)


### Features

* **miucr:** add miucr skill for miu-cr v0.11.0 ([784d1e4](https://github.com/vanducng/skills/commit/784d1e4fd90d8753f8d8f77b62eef5d3872ec553))

## [1.4.0](https://github.com/vanducng/skills/compare/v1.3.2...v1.4.0) (2026-06-21)


### Features

* add herd-worktree skill (Laravel + Herd Pro worktrees) ([3f862b9](https://github.com/vanducng/skills/commit/3f862b90f43c9e3d12340bb78456d5bf8266f3b4))

## [1.3.2](https://github.com/vanducng/skills/compare/v1.3.1...v1.3.2) (2026-06-21)


### Bug Fixes

* **docs:** allow explicit agent guidance updates ([#225](https://github.com/vanducng/skills/issues/225)) ([8754b93](https://github.com/vanducng/skills/commit/8754b93ccbaeca37b4e6cbca153e68b776dc363c))

## [1.3.1](https://github.com/vanducng/skills/compare/v1.3.0...v1.3.1) (2026-06-21)


### Bug Fixes

* **diagram:** clarify docs asset workflow ([f9801ed](https://github.com/vanducng/skills/commit/f9801ed68d3e954ee7ae78dfdaa045a1906dff40))

## [1.3.0](https://github.com/vanducng/skills/compare/v1.2.0...v1.3.0) (2026-06-21)


### Features

* **hooks:** registered Codex context hook ([#221](https://github.com/vanducng/skills/issues/221)) ([a868cfe](https://github.com/vanducng/skills/commit/a868cfe693067925bb18c68bd3f0cb586d63584e))

## [1.2.0](https://github.com/vanducng/skills/compare/v1.1.1...v1.2.0) (2026-06-21)


### Features

* add graphify knowledge-graph skill ([f3eb6b5](https://github.com/vanducng/skills/commit/f3eb6b539808aa7b2fb9978f0a0191d498532d72))

## [1.1.1](https://github.com/vanducng/skills/compare/v1.1.0...v1.1.1) (2026-06-20)


### Bug Fixes

* **hooks:** anchor .workbench to project, not a stray $HOME repo ([#218](https://github.com/vanducng/skills/issues/218)) ([758bd7d](https://github.com/vanducng/skills/commit/758bd7d6b4f5818817061845d22f3534fd1897d7))

## [1.1.0](https://github.com/vanducng/skills/compare/v1.0.1...v1.1.0) (2026-06-20)


### Features

* **hooks:** route needs-you/turn-complete sounds through agent-notify ([d6d1905](https://github.com/vanducng/skills/commit/d6d19054038d2760f911af0fd3719281efe02785))


### Bug Fixes

* **hooks:** suppress per-turn Telegram turn-complete pings by default ([cf1d15a](https://github.com/vanducng/skills/commit/cf1d15af9245ef2ae808620bc8d7b060969db2f2))

## [1.0.1](https://github.com/vanducng/skills/compare/v1.0.0...v1.0.1) (2026-06-20)


### Bug Fixes

* **hooks:** fan out agent-notify Telegram to multiple chat ids ([6790dc0](https://github.com/vanducng/skills/commit/6790dc0428e0e3c57b6e7d5097ae28e0b69b9baa))

## [1.0.0](https://github.com/vanducng/skills/compare/v0.62.0...v1.0.0) (2026-06-19)


### ⚠ BREAKING CHANGES

* **uiuxdesign:** skill renamed webdesign -> uiuxdesign

### Features

* **dbdesign:** validate DBML with dbdocs before finishing a design ([464c98f](https://github.com/vanducng/skills/commit/464c98fb339a51bf0a08cf596c4ffcf64e460668))


### Bug Fixes

* **agent-browser:** correct screenshot path syntax; add animated-drawer capture recipe + troubleshooting ([346f80c](https://github.com/vanducng/skills/commit/346f80c9936033a6e39a30e94bbbd6c80e051cc4))


### Code Refactoring

* **uiuxdesign:** rename webdesign -&gt; uiuxdesign; fold design-quality (anti-slop + 9/10 render-score-refactor loop) ([4100cd2](https://github.com/vanducng/skills/commit/4100cd2b7dc42c34ecd8497e12d5af7954fde642))

## [0.62.0](https://github.com/vanducng/skills/compare/v0.61.0...v0.62.0) (2026-06-17)


### Features

* add promo skills and resizable file-browser sidebar ([e7c142b](https://github.com/vanducng/skills/commit/e7c142be5fe8cee26c419c12806d6098aecd4750))

## [0.61.0](https://github.com/vanducng/skills/compare/v0.60.0...v0.61.0) (2026-06-17)


### Features

* feature-first .workbench — workbench skill + producer one-lining + CI gate ([#206](https://github.com/vanducng/skills/issues/206)) ([55fdabe](https://github.com/vanducng/skills/commit/55fdabe95e564a7df1ca1f31b2c58e2a1580a9f9))

## [0.60.0](https://github.com/vanducng/skills/compare/v0.59.0...v0.60.0) (2026-06-16)


### Features

* add last30days research skill (tracked from mvanhorn/last30days-skill) ([03074da](https://github.com/vanducng/skills/commit/03074da2c46a47e13bd588d0f677887a161b3038))

## [0.59.0](https://github.com/vanducng/skills/compare/v0.58.0...v0.59.0) (2026-06-16)


### Features

* **skill-evolve:** add session-driven skill-improvement skill ([3192fb6](https://github.com/vanducng/skills/commit/3192fb6438fbf46fb5011cccbcc542271cbd15b1))

## [0.58.0](https://github.com/vanducng/skills/compare/v0.57.0...v0.58.0) (2026-06-16)


### Features

* **skills:** nest reports in one folder per feature ([a2752d8](https://github.com/vanducng/skills/commit/a2752d8718c898ffe6953e659bc6fe92a25d7755))


### Bug Fixes

* **agent-browser:** correct viewport command and add static-render recipe ([e4c82ba](https://github.com/vanducng/skills/commit/e4c82bac2a6f61d9427f504eb5168e75f59dca37))

## [0.57.0](https://github.com/vanducng/skills/compare/v0.56.0...v0.57.0) (2026-06-15)


### Features

* **hooks:** include tmux pane index in location (session:window:pane) ([c1c7b52](https://github.com/vanducng/skills/commit/c1c7b52ae78f01c1fe9bc6573922fa360a4db865))

## [0.56.0](https://github.com/vanducng/skills/compare/v0.55.0...v0.56.0) (2026-06-15)


### Features

* **hooks:** extend preview cap 700→3500 chars for longer expandable quotes ([c471cc1](https://github.com/vanducng/skills/commit/c471cc1da097d11cb3b317f22e28ad0d3c80fe9f))

## [0.55.0](https://github.com/vanducng/skills/compare/v0.54.0...v0.55.0) (2026-06-15)


### Features

* **hooks:** preserve line breaks in preview; update README for 🟠/🔵 icons ([85d78e4](https://github.com/vanducng/skills/commit/85d78e4847f375536e51ee16357530e58f9cb827))

## [0.54.0](https://github.com/vanducng/skills/compare/v0.53.0...v0.54.0) (2026-06-15)


### Features

* **hooks:** Codex icon 🟢→🔵 for clearer contrast with Claude 🟠 ([f601898](https://github.com/vanducng/skills/commit/f60189851cbc1dae74cf888ecc2a60b4ee5161ae))

## [0.53.0](https://github.com/vanducng/skills/compare/v0.52.0...v0.53.0) (2026-06-15)


### Features

* **hooks:** distinct agent icons — Claude 🟠, Codex 🟢 ([48a3fd2](https://github.com/vanducng/skills/commit/48a3fd2d74daa8694dbafb1dfd10c9e1c5c6f4c3))

## [0.52.0](https://github.com/vanducng/skills/compare/v0.51.0...v0.52.0) (2026-06-15)


### Features

* **hooks:** expandable blockquote preview for agent-notify ([f91b33c](https://github.com/vanducng/skills/commit/f91b33c571c4c51b8f31780046683e0b11f8437c))

## [0.51.0](https://github.com/vanducng/skills/compare/v0.50.0...v0.51.0) (2026-06-15)


### Features

* **hooks:** wire codex.notify so Codex shares the managed agent-notify copy ([ab7f625](https://github.com/vanducng/skills/commit/ab7f625f23fbd44e0c3dd664ef2b54b1d8b3c237))

## [0.50.0](https://github.com/vanducng/skills/compare/v0.49.0...v0.50.0) (2026-06-15)


### Features

* **devlog:** materialize vault posts and covers ([#189](https://github.com/vanducng/skills/issues/189)) ([d588e2b](https://github.com/vanducng/skills/commit/d588e2b2374233dc0b8a41ece94603fe0a4dc2fa))

## [0.49.0](https://github.com/vanducng/skills/compare/v0.48.2...v0.49.0) (2026-06-15)


### Features

* **hooks:** add agent-notify + pr-merge-guard, managed via vd manifest ([e0e0d78](https://github.com/vanducng/skills/commit/e0e0d78e14bc32056bddc571e43b931ffed158e4))

## [0.48.2](https://github.com/vanducng/skills/compare/v0.48.1...v0.48.2) (2026-06-14)


### Bug Fixes

* **ship:** re-check PR comments after CI green before merge ([#186](https://github.com/vanducng/skills/issues/186)) ([11b474f](https://github.com/vanducng/skills/commit/11b474fb3520d216aacee24d44f89ce5ee8dbad1))

## [0.48.1](https://github.com/vanducng/skills/compare/v0.48.0...v0.48.1) (2026-06-14)


### Bug Fixes

* remove outdated sqlit skill ([847a843](https://github.com/vanducng/skills/commit/847a843e38a814421eb1eb7261db9324eeb5988d))
* remove outdated sqlit skill ([f2747cd](https://github.com/vanducng/skills/commit/f2747cd628ef959a54df20f35353fe0ac49f2270))

## [0.48.0](https://github.com/vanducng/skills/compare/v0.47.0...v0.48.0) (2026-06-14)


### Features

* add open-code-review skill (tracked from alibaba/open-code-review) ([#181](https://github.com/vanducng/skills/issues/181)) ([05e5ced](https://github.com/vanducng/skills/commit/05e5ced4e7f7d3d1eae59dcec45c0a21835a0e5c))

## [0.47.0](https://github.com/vanducng/skills/compare/v0.46.1...v0.47.0) (2026-06-14)


### Features

* **code-review:** add codex-adapted review prompt ([#179](https://github.com/vanducng/skills/issues/179)) ([1b1a633](https://github.com/vanducng/skills/commit/1b1a633ad194df78abf5ffb5219b1ed4e3ca1e2b))

## [0.46.1](https://github.com/vanducng/skills/compare/v0.46.0...v0.46.1) (2026-06-14)


### Bug Fixes

* **cook,plan:** resolve eval-dod runner across install roots ([#177](https://github.com/vanducng/skills/issues/177)) ([50cdf9f](https://github.com/vanducng/skills/commit/50cdf9f46d263771d02dea2292ef0633fd021fce))

## [0.46.0](https://github.com/vanducng/skills/compare/v0.45.0...v0.46.0) (2026-06-14)


### Features

* **cook:** shared eval-dod runner for the goal gate ([#175](https://github.com/vanducng/skills/issues/175)) ([054439a](https://github.com/vanducng/skills/commit/054439a1c9835dff4ee509a76019915ed9cc412c))

## [0.45.0](https://github.com/vanducng/skills/compare/v0.44.0...v0.45.0) (2026-06-14)


### Features

* **plan,cook:** typed Definition of Done + cook final goal gate ([#173](https://github.com/vanducng/skills/issues/173)) ([b56e569](https://github.com/vanducng/skills/commit/b56e5697638aeb9fe3248898fdd66f41fdb44d99))

## [0.44.0](https://github.com/vanducng/skills/compare/v0.43.0...v0.44.0) (2026-06-14)


### Features

* **ship:** flag non-releasing commit types + Release-As force ([#171](https://github.com/vanducng/skills/issues/171)) ([620a914](https://github.com/vanducng/skills/commit/620a9142757a1b6220eb0d52cc5b1b1ab0f4af4f))

## [0.43.0](https://github.com/vanducng/skills/compare/v0.42.0...v0.43.0) (2026-06-14)


### Miscellaneous Chores

* release 0.43.0 ([d6b120a](https://github.com/vanducng/skills/commit/d6b120aba5a58a85f509c6a6dcd5416ff1663f6e))

## [0.42.0](https://github.com/vanducng/skills/compare/v0.41.0...v0.42.0) (2026-06-14)


### Features

* **worktree:** prevent nested worktrees + repair, enter-by-default ([#166](https://github.com/vanducng/skills/issues/166)) ([00dc677](https://github.com/vanducng/skills/commit/00dc677112e1737cf25f289ba565f68283f1641c))

## [0.41.0](https://github.com/vanducng/skills/compare/v0.40.2...v0.41.0) (2026-06-14)


### Features

* adopt SDLC improvements from addyosmani/agent-skills ([#164](https://github.com/vanducng/skills/issues/164)) ([560f72b](https://github.com/vanducng/skills/commit/560f72bc1c8507a9179ec5f19ac10a639c272080))

## [0.40.2](https://github.com/vanducng/skills/compare/v0.40.1...v0.40.2) (2026-06-13)


### Bug Fixes

* **cook,ship:** encode parallel-fan-out and merge-discipline learnings ([#162](https://github.com/vanducng/skills/issues/162)) ([07c4e21](https://github.com/vanducng/skills/commit/07c4e212122ab863bae8ec6a6af9b8dd5b8c483f))

## [0.40.1](https://github.com/vanducng/skills/compare/v0.40.0...v0.40.1) (2026-06-13)


### Bug Fixes

* **web-e2e,opendesign:** encode session-hardened guidance ([#159](https://github.com/vanducng/skills/issues/159)) ([d9af3c1](https://github.com/vanducng/skills/commit/d9af3c10d8b6d60a7cf9a3e7cdaabe3128ae3195))

## [0.40.0](https://github.com/vanducng/skills/compare/v0.39.1...v0.40.0) (2026-06-12)


### Features

* add web e2e testing skill family ([#157](https://github.com/vanducng/skills/issues/157)) ([68fc8f7](https://github.com/vanducng/skills/commit/68fc8f7d49c5922faa9e29d5bb21bee2759d88f6))

## [0.39.1](https://github.com/vanducng/skills/compare/v0.39.0...v0.39.1) (2026-06-12)


### Bug Fixes

* **worktree:** make artifact paths worktree-aware in path-resolving skills ([#154](https://github.com/vanducng/skills/issues/154)) ([5600457](https://github.com/vanducng/skills/commit/5600457aa16a47dd8690843068f2057b2f89bee2))

## [0.39.0](https://github.com/vanducng/skills/compare/v0.38.0...v0.39.0) (2026-06-12)


### Features

* **worktree:** top-level .worktrees root, clean command, ultracook alignment ([#152](https://github.com/vanducng/skills/issues/152)) ([5f7d0e3](https://github.com/vanducng/skills/commit/5f7d0e341a2244c4215b4235844a37ae71d8a2e5))

## [0.38.0](https://github.com/vanducng/skills/compare/v0.37.0...v0.38.0) (2026-06-11)


### Features

* **worktree:** standardize .work/trees root, add env/port/db lifecycle ([#149](https://github.com/vanducng/skills/issues/149)) ([fcfa265](https://github.com/vanducng/skills/commit/fcfa26555edc7e955548b3b1dfe7f51b7e7fe467))

## [0.37.0](https://github.com/vanducng/skills/compare/v0.36.1...v0.37.0) (2026-06-11)


### Features

* uppgrade the skill design ([#147](https://github.com/vanducng/skills/issues/147)) ([7be3fb0](https://github.com/vanducng/skills/commit/7be3fb0f58c9f1d2dc024c7cb12698aa5d55987b))

## [0.36.1](https://github.com/vanducng/skills/compare/v0.36.0...v0.36.1) (2026-06-10)


### Bug Fixes

* **ultracook:** store goal state outside project tree ([#145](https://github.com/vanducng/skills/issues/145)) ([7abddb4](https://github.com/vanducng/skills/commit/7abddb412d26d3cec226ea712a8bd22a02b023dc))

## [0.36.0](https://github.com/vanducng/skills/compare/v0.35.0...v0.36.0) (2026-06-10)


### Features

* **webdesign:** add consolidated web design skill ([#143](https://github.com/vanducng/skills/issues/143)) ([f12c22f](https://github.com/vanducng/skills/commit/f12c22f388c0cfe2dfd5deba033634c190f38c87))

## [0.35.0](https://github.com/vanducng/skills/compare/v0.34.0...v0.35.0) (2026-06-10)


### Features

* **fastreact:** added AWS deployment guidance ([#136](https://github.com/vanducng/skills/issues/136)) ([aa516e2](https://github.com/vanducng/skills/commit/aa516e261699ee7e7b53612cdb3f2e7ebe84f0de))

## [0.34.0](https://github.com/vanducng/skills/compare/v0.33.1...v0.34.0) (2026-06-10)


### Features

* **cktovd:** added claudekit→vd-cli migration runbook skill ([#139](https://github.com/vanducng/skills/issues/139)) ([d80dd7d](https://github.com/vanducng/skills/commit/d80dd7d4f49aa797ac6d86028a96749349367d28))

## [0.33.1](https://github.com/vanducng/skills/compare/v0.33.0...v0.33.1) (2026-06-10)


### Bug Fixes

* **fastreact:** save visual exports to topic subfolder under visuals dir ([#137](https://github.com/vanducng/skills/issues/137)) ([47122e2](https://github.com/vanducng/skills/commit/47122e24091ad5443164d608825e2a3669189ab5))

## [0.33.0](https://github.com/vanducng/skills/compare/v0.32.0...v0.33.0) (2026-06-09)


### Features

* **fastreact:** standardize audit columns + soft delete; internal support-workspace + tenant scoping patterns ([abea4f3](https://github.com/vanducng/skills/commit/abea4f3cb97506b95848e2f27408020bac30d901))

## [0.32.0](https://github.com/vanducng/skills/compare/v0.31.0...v0.32.0) (2026-06-09)


### Features

* **fastreact:** multi-tenant Google JIT/pending + admin grant, dialog close, table min-height, login footer/version, clickable logo, right-side docs TOC, client-copy discipline ([0f8fd71](https://github.com/vanducng/skills/commit/0f8fd7152b41d8b46d22b70ec7e23d9745339fd9))

## [0.31.0](https://github.com/vanducng/skills/compare/v0.30.0...v0.31.0) (2026-06-09)


### Features

* **fastreact:** add FastAPI + React full-stack webapp skill ([761468a](https://github.com/vanducng/skills/commit/761468aed14dd4fb5c563e27bcfbac3e02d67546))

## [0.30.0](https://github.com/vanducng/skills/compare/v0.29.0...v0.30.0) (2026-06-08)


### Features

* adopt .work/ artifact umbrella across skills ([#129](https://github.com/vanducng/skills/issues/129)) ([9c26280](https://github.com/vanducng/skills/commit/9c26280f351a21cf391aa046eadbe72a1745757f))

## [0.29.0](https://github.com/vanducng/skills/compare/v0.28.1...v0.29.0) (2026-06-08)


### Features

* **open-design:** README hero banner recipe + close banner gap ([#127](https://github.com/vanducng/skills/issues/127)) ([e7bed8f](https://github.com/vanducng/skills/commit/e7bed8f43ae1de803b0a46fc235f79bfeb4a7ab1))

## [0.28.1](https://github.com/vanducng/skills/compare/v0.28.0...v0.28.1) (2026-06-08)


### Bug Fixes

* **docs:** tighten ultracook hero banner, remove black gap ([#125](https://github.com/vanducng/skills/issues/125)) ([15052df](https://github.com/vanducng/skills/commit/15052dfc34d4f61094b9438a5939f8043508de5e))

## [0.28.0](https://github.com/vanducng/skills/compare/v0.27.1...v0.28.0) (2026-06-08)


### Features

* **ultracook:** merge pursue into a dynamic workflow conductor ([#123](https://github.com/vanducng/skills/issues/123)) ([955b470](https://github.com/vanducng/skills/commit/955b470de959fa83b56753e1726616a9e167de44))

## [0.27.1](https://github.com/vanducng/skills/compare/v0.27.0...v0.27.1) (2026-06-08)


### Bug Fixes

* **ultracook:** rename skill from ultracode to avoid Claude Code keyword conflict ([#121](https://github.com/vanducng/skills/issues/121)) ([32d3269](https://github.com/vanducng/skills/commit/32d3269e8864a3851022b43c1b2e24a661b054f3))

## [0.27.0](https://github.com/vanducng/skills/compare/v0.26.0...v0.27.0) (2026-06-08)


### Features

* **devlog:** gather release versions for posts ([#117](https://github.com/vanducng/skills/issues/117)) ([7ac62aa](https://github.com/vanducng/skills/commit/7ac62aaf32de4c69031a9aaab344e2c5f93a1ed9))

## [0.26.0](https://github.com/vanducng/skills/compare/v0.25.0...v0.26.0) (2026-06-08)


### Features

* **diagram:** clamp ERD initial fit zoom for legible columns ([#115](https://github.com/vanducng/skills/issues/115)) ([61b3147](https://github.com/vanducng/skills/commit/61b314738c551c5f535b6e29effc5430fa968f6e))

## [0.25.0](https://github.com/vanducng/skills/compare/v0.24.0...v0.25.0) (2026-06-07)


### Features

* **diagram:** ERD 'Focus selected (hide others)' view mode ([#112](https://github.com/vanducng/skills/issues/112)) ([f099133](https://github.com/vanducng/skills/commit/f0991339949d45d0a96e26688f8ba0dbf76d3bd0))

## [0.24.0](https://github.com/vanducng/skills/compare/v0.23.0...v0.24.0) (2026-06-07)


### Features

* **diagram:** abbreviate ERD card row counts (K/M/B) + full count tooltip ([#110](https://github.com/vanducng/skills/issues/110)) ([181fb50](https://github.com/vanducng/skills/commit/181fb5080770dae12239aa8774036d9bade5feae))

## [0.23.0](https://github.com/vanducng/skills/compare/v0.22.1...v0.23.0) (2026-06-07)


### Features

* **skill:** miudb ERD agentic recipe + ER viewer UX upgrades ([#108](https://github.com/vanducng/skills/issues/108)) ([8a5967e](https://github.com/vanducng/skills/commit/8a5967e9362ebd365c5ec828b13c852ca4dfd0a1))

## [0.22.1](https://github.com/vanducng/skills/compare/v0.22.0...v0.22.1) (2026-06-07)


### Bug Fixes

* **diagram:** ERD interaction + layout UX in er_html.py ([#106](https://github.com/vanducng/skills/issues/106)) ([357df45](https://github.com/vanducng/skills/commit/357df455a939fb6bc991455991fa87572dfaec74))

## [0.22.0](https://github.com/vanducng/skills/compare/v0.21.1...v0.22.0) (2026-06-07)


### Features

* **diagram:** add MySQL introspection to er_html.py ER generator ([#102](https://github.com/vanducng/skills/issues/102)) ([a78a966](https://github.com/vanducng/skills/commit/a78a96615a4c8c63875141e8a5ac6377bbe8c518))

## [0.21.1](https://github.com/vanducng/skills/compare/v0.21.0...v0.21.1) (2026-06-07)


### Bug Fixes

* **ultracode:** reference real catalog skills ([#100](https://github.com/vanducng/skills/issues/100)) ([2eb96a6](https://github.com/vanducng/skills/commit/2eb96a696a2d3270fbac5611721230fd483af982))

## [0.21.0](https://github.com/vanducng/skills/compare/v0.20.0...v0.21.0) (2026-06-07)


### Features

* add ultracode skill — disciplined multi-agent orchestration ([#97](https://github.com/vanducng/skills/issues/97)) ([05f8dca](https://github.com/vanducng/skills/commit/05f8dca0debba85aa27f93b18fa4632c573502da))

## [0.20.0](https://github.com/vanducng/skills/compare/v0.19.0...v0.20.0) (2026-06-07)


### Features

* **diagram:** interactive ERD generator + DBML interop (+ skill fixes) ([#94](https://github.com/vanducng/skills/issues/94)) ([4fa8492](https://github.com/vanducng/skills/commit/4fa8492958ab5c8b703c09c87911104bd1d0db4e))

## [0.19.0](https://github.com/vanducng/skills/compare/v0.18.1...v0.19.0) (2026-06-07)


### Features

* add cnpg skill — create/operate CloudNativePG on k8s (cloud + self-hosted) ([#93](https://github.com/vanducng/skills/issues/93)) ([177ec31](https://github.com/vanducng/skills/commit/177ec3139bbefdeb272c2d79ca0b7b1e353dbac3))
* **pursue:** v0.3 self-management improvements ([#60](https://github.com/vanducng/skills/issues/60), [#61](https://github.com/vanducng/skills/issues/61), [#64](https://github.com/vanducng/skills/issues/64), [#65](https://github.com/vanducng/skills/issues/65), [#66](https://github.com/vanducng/skills/issues/66)) ([#90](https://github.com/vanducng/skills/issues/90)) ([dc43e95](https://github.com/vanducng/skills/commit/dc43e955315898bb64f930da406e8f81fec10989))

## [0.18.1](https://github.com/vanducng/skills/compare/v0.18.0...v0.18.1) (2026-06-05)


### Bug Fixes

* **ci:** align docs-site check with Astro Starlight, purge zensical ([da06657](https://github.com/vanducng/skills/commit/da06657059d30ed7c98fdeb525e94eddc317f1a9))
* **skills:** report openable artifact locations ([94e83d0](https://github.com/vanducng/skills/commit/94e83d01622fc6dc3f4bee0ccb61da3b6908ea22))

## [0.18.0](https://github.com/vanducng/skills/compare/v0.17.0...v0.18.0) (2026-06-04)


### Features

* **diagram:** add codex (gpt-image-2) image provider, default for PNG ([f857291](https://github.com/vanducng/skills/commit/f857291d2b760ab32d07e76a01e8d243cc6fb011))
* **rule-miner:** project scope writes AGENTS.md (CLAUDE.md symlinked) ([b0be972](https://github.com/vanducng/skills/commit/b0be972c3b57cd197e239308daa54d9a2bf81af7))


### Bug Fixes

* **omnimedia:** raise codex image-gen default timeout to 600s ([90fbb54](https://github.com/vanducng/skills/commit/90fbb54bb7ad80e104f231ed04884648f605016a))

## [0.17.0](https://github.com/vanducng/skills/compare/v0.16.0...v0.17.0) (2026-06-03)


### Features

* **skills:** added rule-miner skill and code-review --ultra mode ([#86](https://github.com/vanducng/skills/issues/86)) ([d1a0bb7](https://github.com/vanducng/skills/commit/d1a0bb7b00131951b50fcf32a269a736c972c39f))

## [0.16.0](https://github.com/vanducng/skills/compare/v0.15.0...v0.16.0) (2026-06-03)


### Features

* add devlog skill ([#83](https://github.com/vanducng/skills/issues/83)) ([ec7aaae](https://github.com/vanducng/skills/commit/ec7aaae0d6fa0dc99abc33a13139b9b7d16bb877))

## [0.15.0](https://github.com/vanducng/skills/compare/v0.14.0...v0.15.0) (2026-06-02)


### Features

* **docs:** publish zensical docs site ([1cfda17](https://github.com/vanducng/skills/commit/1cfda17fa105fe737d0e68660e5f8b604e2b0484))


### Bug Fixes

* **docs:** align zensical homepage layout ([20bf577](https://github.com/vanducng/skills/commit/20bf577eee524c291b56e7d2059006b838f2421f))
* **docs:** refine architecture diagram layout ([df265bc](https://github.com/vanducng/skills/commit/df265bc82d9f6038b97167ccd644624a3d198c33))
* **ship:** enforce PR template guardrails ([#82](https://github.com/vanducng/skills/issues/82)) ([bebfb3a](https://github.com/vanducng/skills/commit/bebfb3ac651a83dee46b235500b6f424c15fe0f2))

## [0.14.0](https://github.com/vanducng/skills/compare/v0.13.1...v0.14.0) (2026-06-01)


### Features

* **diagram:** add versioned workflow artifacts ([5f8778b](https://github.com/vanducng/skills/commit/5f8778bdc149652216585fe3030dda533b981b1c))
* **diagram:** added versioned artifacts and release automation ([90ed657](https://github.com/vanducng/skills/commit/90ed6579d1097524f645c4bec15a2a2157c3d885))
* **release:** add semver catalog automation ([2fdc3ef](https://github.com/vanducng/skills/commit/2fdc3efbe5170adfdd03d02dee8d041fcc3bd976))

## [Unreleased]

### Added
- Release Please workflow for SemVer skill-catalog releases. The release PR
  bumps `version.txt`, `skills.toml`, `.claude-plugin/plugin.json`, and
  `.claude-plugin/marketplace.json` together, with CI checking version
  consistency.
- `skills/file-browser/` — CSV/TSV/XLSX files now render as tabular data in `/view` instead of falling through to source text. CSV/TSV parsing handles quoted commas and quoted newlines; XLSX renders the first worksheet using `read-excel-file`. Gallery, sidebar tree classification, MIME types, docs, and smoke tests were updated for table files.
- `skills/sqlit/` — scriptable CLI wrapper over the `sqlit` binary for ad-hoc SQL against any saved connection (BigQuery, Postgres, MySQL, MSSQL, SQLite, Snowflake, DuckDB). Encodes the shell-quoting gotcha (single-quote SQL with backticks so the shell doesn't eat them), the bare-`sqlit` TUI hazard, per-dialect metadata recipes, and the failure-mode → cause map. Lets `vd:` workflows hit databases without re-deriving these rules each time.
- `skills/optimize-loop/` — autonomous metric-optimization loop (autoresearch pattern: Modify→Verify→Keep/Discard→Repeat). Runs N bounded iterations against a mechanical metric (coverage, bundle size, lint/type errors, latency, LOC), commits each attempt before verifying, auto-keeps wins and `git revert`s regressions. Protocol-only (no scripts), with references for the 8-phase loop, noise-aware verification + guard, git-as-memory + TSV results log, and a copy-paste metric library. Complements `vd:auto-loop` (goal-pursuit) — different exit philosophy (metric/stuck-detection vs two-vote gate). Includes a verify-command safety screen + credential masking.
- `skills/diagram/` — `--versioned` mode now writes git-trackable diagram artifacts under `docs/diagrams/<slug>/` (`diagram.spec.yaml`, `manifest.json`, `prompt.md`, `meta.json`, `vN.svg|png`). Added first-class `workflow` / `wf` / `process` diagram type with skeleton layout support, workflow type references, fixture coverage, and unit tests for versioned artifact writers.
- `skills/scenario/` — edge-case generation by decomposing a feature/file across 12 risk dimensions (boundary, null, concurrency, authz, IO failure, time, encoding, …). Default one-shot pass; `--saturation` iterates (bounded) until coverage converges. Output is a severity-tagged scenario report for QA/test design, not executable tests.
- `skills/security/` — STRIDE + OWASP threat-modeled audit scanning from multiple attacker perspectives, with an optional bounded `--red-team` discovery loop and an autoresearch-style `--fix` loop (reuses `vd:optimize-loop`'s protocol). Defensive/authorized use only; mandatory credential masking on all findings and PoCs.

### Fixed
- Skill cross-references now use canonical skill IDs instead of hard-coded invocation prefixes, for example `vd:cook plans/path/to/feature`. Codex users add the dollar prefix when invoking; Claude Code users add the slash prefix.

### Removed
- `tools/vd/` — `vd` CLI extracted to standalone [`vanducng/vd-cli`](https://github.com/vanducng/vd-cli) at `v2.0.1`. Module path renamed `github.com/vanducng/skills/tools/vd` → `github.com/vanducng/vd-cli/v2` (Go SIV-compliant). Homebrew install path unchanged (`brew install vanducng/tap/vd`). Skills repo now skills-only.
- `.github/workflows/vd-test.yml`, `vd-release.yml`, `vd-release-please.yml` — moved to `vanducng/vd-cli`.
- `.release-please-config.json`, `.release-please-manifest.json` — only tracked `tools/vd`; skills bundle releases continue to be cut manually.
- `install.sh` (root) — stale `vd` binary downloader pointing at `vanducng/skills` GH releases. Binary lives in `vanducng/vd-cli` now; install via `brew install vanducng/tap/vd` or `go install github.com/vanducng/vd-cli/v2/cmd/vd@latest`. README updated to drop the curl-pipe line and the dead `tools/vd/README.md` link; `scripts/install.sh` retained as the dev-only fallback symlinker.

### Changed
- `skills/excalidraw/SKILL.md` 1.0.0 → 1.1.0 — added compact legend guidance for diagrams where colors, shapes, stroke styles, or arrow colors encode meaning. Diagrams now cap active semantic colors at 5, merge similar components into shared color families, and keep legends to 3-5 used semantics so they explain the diagram without becoming clutter.
- **Project framing de-personalized** — bundle/marketplace/plugin descriptions, README, and AGENTS.md now read "a daily-driver collection of skills for agentic coding" (was "Duc's personal Claude Code skills"). `code-review` description: "personal review style" → "opinionated review style". `[meta].description` + `[targets.claude.bundle].plugin_description` are now set in `skills.toml` so `vd build` keeps the generated `.claude-plugin/*.json` de-personalized. `author`/owner attribution metadata and repo URLs unchanged.
- `skills/fix/SKILL.md` 1.0.0 → 1.1.0 — added a **regression-decision gate** (when the blast-radius sweep finds a side effect: STOP, present what broke + why + 2–4 options via `AskUserQuestion`, never silently patch — hard stop even in `--auto`) and a **scout-before-questions** gate (state a 3–6 bullet codebase-context summary before asking anything). Adapted from claudekit's fix `HARD-GATE-NO-SIDE-EFFECTS`; new content in `references/verify-and-prevent.md`.
- **Marketplace renamed `vanducng-skills` → `vd-skills`** in `.claude-plugin/marketplace.json`. Install command shortens to `/plugin install vd@vd-skills`. **Breaking for existing users**: migrate via `/plugin marketplace remove vanducng-skills && /plugin marketplace add vanducng/skills && /plugin install vd@vd-skills`. Plugin cache path also moves from `~/.claude/plugins/cache/vanducng-skills/` to `~/.claude/plugins/cache/vd-skills/` (Claude Code handles this transparently on re-add). README + `skills/open-design/SKILL.md` doc comment updated to match.
- `skills/skill-management/SKILL.md` — `--release` mode redirects to `vanducng/vd-cli`; install instructions point to the new repo.
- `skills/cook/SKILL.md` — added a **Pragmatism rules** section encoding YAGNI/KISS/DRY for execution: Rule of Three before extracting (Sandi Metz), no speculative generality (Fowler/YAGNI), inline > one-liner helpers, no throwaway comments (no `// TODO: refactor later`, version tags, commented-out code), MVP/POC bias. Removed duplicated `Quality bar` and `Output rules` sections (subsumed by Hard rules + Modes table) and unverifiable stats. Reviewer prompt now also flags premature abstractions + throwaway comments. Bumped 1.0.0 → 1.1.0.
- `skills/git/references/pr-template.md` — added **Brevity rules** with section-length table, anti-patterns, and a before/after example. Clarifies how the conceptual section names map onto the repo-template heading style vs. the fallback bullet style so an LLM doesn't mix both.

## [0.12.0] - 2026-05-21

### Added
- `skills/code-review/` — personalized PR review skill. Borrows the inline-comment posting workflow from upstream `review-pr` and folds it into a vd: skill with a personal review voice. PR mode is the polished path: a single `gh api POST /pulls/:n/reviews` call builds the entire review payload (top-level summary + inline comments anchored to the PR head SHA). Severity prefixes (`Critical / Important - <topic> / Suggestion / Question / Nit`), comment shape (problem-first, evidence, concrete alternative), and tone calibration (encouraging when earned, direct on real problems, never condescending). Reference example shape: `owner/repo#124`. Other modes (`--pending`, commit hash, codebase) kept lean. Project-specific rules deferred to `CLAUDE.md` / `docs/code-standards.md` so the skill stays repo-agnostic.
- `skills/browser-profile/` — named persistent Chrome profile registry on top of `--user-data-dir` + `--remote-debugging-port`. Lets the user and Claude both attach to the *same* Chrome window across runs without `--user-data-dir` collisions. Six verbs: `profile-list`, `profile-open`, `profile-attach`, `profile-close`, `profile-export`, `profile-reset`. Pairs with `vd:browser` (`browse env local --auto-connect`) for the CDP attach step.

### Changed
- `skills/browser/` + `skills/browser-trace/` — synced from `browserbase/skills@b2ae728` (upstream bump, no behavioural changes on our side).

## [0.11.0] - 2026-05-14

### Added
- `skills/git/` — granular git toolkit: stage / commit / push / PR / merge as discrete verbs (`cm` / `cp` / `pr` / `merge`). Delegates verbose ops to `git-manager` subagent; `--inline` keeps them in main context. Conventional commit format with secret-scan block, auto-split heuristic, pre-commit lint, pre-push test gate, remote-first diff for PRs, branch-protection rules.
- `skills/git/references/pr-template.md` — canonical PR title + body conventions, shared with `vd:ship`. Past-tense (v-ed) title rule (`feat(auth): added OAuth2 provider`) to distinguish PR titles from commit-message imperatives; ticket-prefix detection; repo-template-wins priority; Why / What / Risks + verification stripe fallback body; per-bullet fill rules; worked examples.
- `skills/docs/` — keep `./docs/` honest with `init` / `update` / `check` verbs over a canonical small set (`README.md`, `development-guidelines.md`, `system-architecture.md`, `tech-stack.md`, `deployment.md`). Scouts the codebase, delegates writing to `docs-manager` subagent (or `--inline`). `--dry-run` prints the plan without writes. Out-of-scope by design: changelog, roadmap, codebase-summary, PRD — those rot fastest and `vd:ship` / `vd:journal` already cover them.
- `skills/twitter/` — Twitter / X CLI skill (login / post / thread / reply / fetch / timeline / delete / doctor / import-from-dia) backed by `twikit` with browser-cookie fallback. Loads credentials from gopass (`personal/x-twitter/credentials`). Test suite (router / formatters / media / url-parser / dia-cookies / twikit patch) plus integration smoke script.
- `skills/brainstorm/assets/comparison-template.html` (v1.3.0) — self-contained interactive draft template for visual brainstorming. Wireframe CSS vocabulary inlined (`.options`, `.cards`, `.mockup`, `.split`, `.pros-cons`, `.mock-nav` / `-sidebar` / `-content` / `-button` / `-input`, `.placeholder`), light + dark theme tokens, cosmetic click-to-highlight, no server / no event polling. Drafts save to `{plan_dir}/visuals/brainstorm-{slug}/comparison-{N}.html` per existing artifact convention; never overwrite, never under hidden dotdirs.

### Changed
- `skills/ship/references/pr-template.md` — slimmed to a thin pointer at `skills/git/references/pr-template.md` (canonical) plus ship-specific Step-12 / Step-14 integration notes. Title format, body shape, per-bullet fill rules, and worked examples now live in one place.
- `skills/brainstorm/` v1.2.0 → v1.3.0 — added Visual draft mode (when the question is genuinely visual, render A/B/C panels alongside text options for the user to react to shapes, not just words); brief self-review checklist (placeholder / consistency / scope / ambiguity / divergence — fix inline before handoff); explicit user review gate before invoking `vd:plan`; one-question-at-a-time + multiple-choice-preferred discipline for Phase-1 clarifying questions; handoff matrix after pick: `vd:open-design` (polished pages), `vd:diagram` (rendered diagrams), `vd:excalidraw` (whiteboard sketches). Borrows the CSS vocabulary from `obra/superpowers` visual-companion without the server / event-polling machinery — user replies in chat, not via DOM events.
- `skills/ship/` v1.1.0 → v1.2.0 — `--auto` on-target-branch recovery. Previously `--auto` on `main` would still prompt with the 3-option dialog ("create feature branch / direct push / abort"). Now in `--auto`: auto-create `feat/<slug>` from inferred slug (staged-diff filenames → commit subject → `auto-{timestamp}` fallback), prefix-by-mode (`feat/` for official, `release/` for staging, `dev/` for beta), continue the pipeline silently. Direct-push to target stays interactive-only — never available in `--auto`. Hard Rule 8 safety floor clarified to enumerate which preflight conditions are auto-recoverable vs which always stop the pipeline.

## [0.9.0] - 2026-05-10

### Added
- `skills/scout/` — fast, parallel codebase scouting across software, data-engineering, devops, and analytics surfaces. Locates files, dbt models, dashboards, IaC, pipeline DAGs, K8s manifests, secrets, and CI workflows before changes. Internal mode (Explore subagents) and external mode (Gemini / OpenCode CLI) with model overrides via `GEMINI_MODEL` / `OPENCODE_MODEL` env vars.
- `skills/scout/references/domain-scouting.md` — search-target playbooks per discipline: dbt lineage tracing, env-var maps across the stack (app → container → K8s → IaC → secrets → CI), BI metric-to-source tracing.
- `skills/debug/` — systematic debugging across software, data pipelines, infrastructure, and analytics. Iron law: no fixes without root cause investigation first. Loads references on demand: systematic-debugging, root-cause-tracing, defense-in-depth, verification, investigation-methodology, log-and-ci-analysis (incl. K8s + dbt), performance-diagnostics (incl. BigQuery / Snowflake / Spark), reporting-standards, frontend-verification, task-management-debugging.
- `skills/debug/references/data-pipeline-debugging.md` — dbt run/test failures, source-freshness, schema drift, idempotency check, backfill discipline, Airflow / Dagster / Prefect entry points, Spark stage skew, streaming consumer lag.
- `skills/debug/references/infrastructure-debugging.md` — K8s pod-won't-start triage, Docker reproducibility, multi-environment configuration diff (Helm / Kustomize / Terraform), secret rotation, IaC drift, networking, cloud-provider quick checks.
- `skills/debug/references/data-analytics-debugging.md` — wrong-number top-down trace (dashboard → BI SQL → semantic layer → mart), fan-out join detection, metric drift across dashboards, BI cache / refresh issues, schema-change-broke-the-chart, time / timezone bugs, conformance issues.

### Changed
- `skills/brainstorm/SKILL.md` (1.0.0 → 1.1.0) — workflow position now points to `vd:scout` and `vd:debug`. Added "Cross-discipline cues" section that biases Phase-1 framing per discipline (software / data engineering / devops / analytics) so the three options diverge along the axes that matter for that surface.

## [0.8.0] - 2026-05-08

### Added
- `skills/ship/` — ship pipeline skill: pre-flight → link issues → merge target → tests → review → version bump → changelog → journal → docs → commit → push → PR (→ optional release tag).
- Three ship modes: `official` (main/master), `staging` (staging/uat/release/x.y.z), `beta` (dev/development/beta) — each maps to a different target branch and skip-set.
- `--release` flag to cut a GitHub release at the end. Tag style adapts per mode: stable `vX.Y.Z` (official), `vX.Y.Z-rc.N` prerelease (staging), `vX.Y.Z-beta.N` prerelease (beta).
- Auto-release detection (`goreleaser`, `release-please`, `semantic-release`, `changesets`, CI workflow) — when present, Step 13 lets CI tag instead of doing it manually.
- `--auto` flag for fully autonomous shipping — answers prompts with safe defaults and queues `gh pr merge --auto`. Safety floor: still stops on critical review issues, secret leaks, test failures, merge conflicts, and red CI.
- CI watch step (always runs after PR creation): waits for `gh pr checks` to settle (15-min cap); on red CI prompts the user even under `--auto` (investigate / merge anyway / abort); on still-pending lets `--auto` queue via `gh pr merge --auto`.
- PR title rule: ticket prefix in branch (`PRJ-123-…`) → `PRJ-123: <past-tense description>`; otherwise conventional `type(scope): …`.
- PR body source priority: project's `.github/pull_request_template.md` wins, else built-in fallback template.
- Lean fallback PR template: three labelled bullets (**Why** / **What** / **Risks**) plus a single italic verification stripe (`_Tests: ✓ N · Docs: ✓ · Breaking: –_`). No section headings — eliminates Summary/Changes overlap by construction. **What** nests when >3 behavior shifts. Per-bullet AI-fill sources documented in `skills/ship/references/pr-template.md`. Step 14 (CI watch) now refreshes the verification stripe in-place via `gh pr edit` once CI is green so reviewers see live status, not commit-time claim.

## [0.7.0] - 2026-05-08

### Added
- `skills/omnimedia/` — multimodal AI skill: Gemini for analysis (vision/transcribe/OCR/extract); image generation via Codex (ChatGPT subscription), Gemini/Imagen, OpenRouter, MiniMax; video, speech, music via Gemini + MiniMax.
- `--provider codex` — image-gen provider that shells out to `codex exec "$imagegen ..."`, billed against ChatGPT subscription quota (no `OPENAI_API_KEY`). Standalone CLI: `scripts/codex_imagegen.py`. PNG capture via tmpdir glob with `-o/--output-last-message` as a secondary path.
- `--provider auto` cascade reordered for image gen: **Codex → Google → OpenRouter → MiniMax**. Codex is tried first (subscription-free); on `CodexQuotaExceeded` / `CodexNotAvailable` / `CodexError`, falls through to existing paid paths. Routing decision logged to stderr (`[auto] using <provider>`).
- `references/codex-imagegen.md` — setup, model semantics (`-m` is Codex base model, not image), quota math, latency, cascade behavior, live-smoke command.
- `scripts/tests/test_codex_imagegen.py` — mocked + gated live tests (`OMNIMEDIA_SMOKE_CODEX=1`).
- `scripts/tests/test_provider_routing.py` — covers explicit-codex, auto-first-codex, quota-fall-through, codex-unavailable-silent, and image-gen-only routing.

### Changed
- `check_setup.py` — adds Codex CLI presence + ChatGPT login status check (non-fatal).

## [0.6.0] - 2026-05-05

### Added
- `tools/vd/` — Go CLI for tracking, vendoring, and publishing Claude skills. Introduces `skills.toml` manifest, `skills.lock`, and verbs: `init`, `add`, `list`, `sync`, `update`, `diff`, `doctor`, `pin`, `detach`, `remove`, `build`, `cache clean`. Distributed via GoReleaser (tag prefix `vd/v*`), Homebrew tap, and `install.sh`.
- `marketplace.json` and `plugin.json` are now regenerated by `vd build` in default bundle mode.
- `.agents/` symlink directory emitted by `vd build` for agent-context tooling.
- `skills/browser/` and `skills/browser-trace/` — vendored from `browserbase/skills` via the new CLI workflow (first tracked-mode upstream skills under the `vd:` namespace).

## [0.5.1] - 2026-05-04

### Changed
- `skills/excalidraw/` — Step 0 now auto-bootstraps `.mcp.json` at the project root (using the project folder name as `X-Tenant-Id`) when neither the Excalidraw MCP tools nor the REST fallback are available. Merges into existing `.mcp.json` without clobbering other servers.

## [0.5.0] - 2026-05-04

### Added
- `skills/open-design/` (v1.0.0) — generate single-file HTML design artifacts (landings, dashboards, mobile screens, decks/PPT, posters, social carousels, emails, e-guides, …) by composing 60 production skills × 137 brand-grade design systems sourced from [github.com/nexu-io/open-design](https://github.com/nexu-io/open-design).
  - `open-design sync` — sparse-clone or `git pull` upstream into `~/.cache/$USER-open-design`. Offline-tolerant (falls back to cache silently). Per-user namespace via `$USER`.
  - `open-design search "<prompt>"` — ranks top 5 skills + top 5 design systems for a free-form design brief. Auto-routes between two engines:
    - **qmd path** (when `qmd` is on `PATH`): per-token `qmd search` (BM25, no model download) + 5× name-match bonus to overcome qmd's strict multi-token AND semantics; vote-aggregated across tokens.
    - **grep fallback** (no qmd): frontmatter-weighted token overlap (5× name, 3× triggers/category, 1× body) with stopword filter — works for the curated 197-doc catalog without external deps.
  - `open-design list / show / preview` — list catalog, resolve cache paths, open generated artifact in browser via `open`/`xdg-open`.
  - SKILL.md prescribes a 6-step workflow: sync → search → resolve paths → read upstream SKILL.md + assets/template.html + references/layouts.md + DESIGN.md → compose → preview. Hard rules: never invent CSS classes, never write sections from scratch, never use off-palette tokens, single self-contained HTML file, no filler copy.
  - Bash CLI is bundled inside the skill folder (291 lines) — works from dev clone, plugin cache, or user-level install. Zero hard dependencies beyond git/bash/grep/awk.
- `skills/qmd/` (v1.0.0) — wrapper skill teaching Claude how to use the [tobi/qmd](https://github.com/tobi/qmd) Markdown search CLI properly. Approach guidance acknowledged from [levineam/qmd-skill](https://github.com/levineam/qmd-skill).
  - Default to `qmd search` (BM25, instant, no model). Escalate to `qmd vsearch` only when keywords fail. Avoid `qmd query` unless user accepts a 1.28GB model download for marginal quality gain.
  - Recipes for `--files`, `--json`, `--all --min-score`, multi-token vote-aggregation, `qmd get` / `multi-get`, maintenance via `qmd update`/`embed`.
  - Composes with `vd:open-design` — open-design auto-detects qmd and routes through it for catalog search.

## [0.4.0] - 2026-05-04

### Added
- `skills/brainstorm/` (v1.0.0) — solution-space exploration skill, replaces `ck:brainstorm`:
  - Three-way distinction from `vd:research` (compare known options) and `vd:plan` (sequence steps).
  - Modes: `--quick` (chat-only), default (decision brief), `--deep` (red-team round + failure-mode catalog + migration paths).
  - 5-phase flow (Frame → Diverge → Stress-test → Converge → Brief) with mandatory scope-decomposition gate.
  - Forced-divergence rule: 3+ options must violate each other's architectural assumptions; "X with Postgres / X with MySQL" counts as one option.
  - Steel-man-before-strawman requirement; per-option dealbreaker scenario, hidden cost, reversibility cost.
  - Concrete output template with TL;DR, comparison matrix, and Open Questions section.
- `skills/plan/` (v1.0.0) — phased implementation planning skill, replaces `ck:plan`:
  - Self-contained — no ClaudeKit CLI dependency; standard Claude Code tools only (Agent, WebSearch, Read/Write).
  - Modes: `--quick` (single inline-phases plan.md), default (plan.md + per-phase files), `--deep` (research dispatch + red-team review).
  - `--tdd` composable flag — tests-first structure in every phase.
  - 6-phase flow (Frame → Discover → Design → Write → Hand off → Red-team) with mandatory scope-decomposition gate.
  - Hard rules: phases must be independently reviewable, files must be named, success criteria must be observable.
  - Specials for migrations, breaking-change sequencing, performance baselines, refactors, library upgrades.
- `skills/cook/` (v1.0.0) — phased implementation execution skill, replaces `ck:cook`:
  - Self-contained — no ClaudeKit CLI dependency, no Claude Tasks requirement; uses generic `Agent` subagent calls for testing/review.
  - Modes simplified to 3: `--quick` (sub-plan tasks), default (per-phase review gates), `--auto` (continuous run).
  - Composable: `--tdd` (failing tests before implementation), `--no-test` (loud-warn).
  - Per-phase 7-step loop: Conform → Implement → Verify → Test → Review → Update status → Gate.
  - Hard rules: one phase at a time, compile per file, plan-status-truthful per phase, no silent design decisions, kick back to `vd:plan` if plan is wrong.
  - Specials for migrations, breaking changes, performance baselines, UI manual checks, library upgrades, bug-fix-with-failing-test-first.

### Pipeline
- The `vd` plugin now ships an end-to-end build pipeline: `vd:brainstorm` → `vd:plan` → `vd:cook`. Each skill cross-references the next and explicitly kicks back when the prior decision is wrong (e.g. cook → plan if plan is wrong; plan → brainstorm if approach is wrong).

### Changed
- `skills/markdown-render/` — added custom logo (`assets/logo.png`, 1024×1024) and `assets/favicon.png` (open-book + markdown hash, warm cream + saddle-brown palette). Includes `scripts/generate-logo.cjs` for regeneration via OpenRouter.

## [0.3.0] - 2026-05-04

### Added
- `skills/excalidraw/` (v1.0.0) — Excalidraw MCP diagram skill for technical diagrams:
  - Domain styling presets with hex palettes for **software architecture (C4 / microservices)**, **cloud architecture (AWS / GCP / Azure)**, **data pipelines / ETL / lakehouse**, **UML (sequence / ER / state / class)**, and **deployment (Kubernetes / Docker)**.
  - Sizing formulas (rectangle / diamond / ellipse) accounting for Excalidraw font width, arrow visibility rules (≥120px gap), two-batch ordering (shapes → arrows), and the mandatory write-check-review verification loop.
  - Quality checklist, anti-patterns table, MCP tool quick reference (32 tools), and edge-style conventions (batch / stream / async / lineage).
  - `references/styling-presets.md` — full color tables, layout templates (3-tier, event-driven, Lambda architecture, ELT lakehouse, microservice mesh, C4 skeleton), accessibility palette, implementation checklist.
  - `references/cheatsheet.md` — MCP vs REST format differences, element property reference, common recipes (arrow binding, translucent zones, cylinder approximation), verification loop.

## [0.2.0] - 2026-05-03

### Changed
- **Restructured as a Claude Code plugin (`vd`).** Skills now install via `/plugin install vd@vanducng-skills` and appear in the catalog as `vd:<skill>` (e.g. `vd:research`, `vd:computer-clean`).
- `marketplace.json` now registers a single plugin `vd` pointing to this repo as source.
- README rewritten around the plugin install flow; symlink `install.sh` retained as a dev-only fallback (skills installed that way appear without the `vd:` prefix).

### Added
- `.claude-plugin/plugin.json` — plugin manifest for `vd`.
- `skills/research/` (skill v2.0.0) — deep technical research skill:
  - WebSearch only (Gemini path removed).
  - **`--deep` flag** for high-stakes decisions: query budget 5 → 12, expanded report with failure-modes table, migration paths, operational war stories, performance-under-realistic-load, decision reversibility.
  - Multi-option evaluation is mandatory — single-option reports flagged as failure.
  - Comparison matrix non-optional in any mode.
  - Reports save to CWD as `research-{slug}-{YYYYMMDD}.md`.
  - YAGNI/KISS/DRY explicitly overridden in favor of depth, brutal honesty, and answering the user's actual demand.

### Removed
- `skills/hello-world/` — smoke-test skill, no longer needed now that the plugin install path is verified.

## [0.1.0] - 2026-05-03

### Added
- Initial repo scaffold.
- `scripts/install.sh` — per-skill symlink installer (idempotent, conflict-safe).
- `scripts/uninstall.sh` — removes only repo-owned symlinks.
- `scripts/new-skill.sh` — scaffolder for new skills.
- `scripts/validate.sh` — frontmatter linter.
- `.claude-plugin/marketplace.json` — marketplace stub.
- `skills/hello-world/` — smoke-test skill.
- CI: `.github/workflows/validate.yml`.
