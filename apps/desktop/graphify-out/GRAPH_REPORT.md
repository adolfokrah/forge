# Graph Report - desktop  (2026-12-20)

## Corpus Check
- Large corpus: 2282 files · ~778,881 words. Semantic extraction will be expensive (many Claude tokens). Consider running on a subfolder.

## Summary
- 6597 nodes · 27140 edges · 174 communities (167 shown, 7 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 65 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Renderer: github
- Renderer: ui
- Renderer: palette
- Main: agents
- Main: agents (2)
- Renderer: setup
- Renderer: agents
- Renderer: dialog-classes.ts
- Renderer: chat
- Main: browser
- Renderer: ui (2)
- Main: artifacts
- Main: agents (3)
- Renderer: chat (2)
- Main: agents (4)
- Main: preview
- Renderer: chat (3)
- Main: agents (5)
- Main: motion
- Renderer: ui (3)
- Renderer: database
- Renderer: ui (4)
- Main: projects
- Renderer: artifacts
- Renderer: connectors
- Main: preview (2)
- Renderer: tour
- Renderer: connectors (2)
- Main: agents (6)
- Renderer: tour (2)
- Main: preview (3)
- Renderer: artifacts (2)
- Src: shared
- Main: chats
- Renderer: settings
- Renderer: attachments
- Main: motion (2)
- Renderer: settings (2)
- Main: usage
- Main: history
- Renderer: settings (3)
- Renderer: artifacts (3)
- Renderer: code
- Renderer: motion
- Renderer: tour (3)
- Main: artifacts (2)
- Renderer: hooks
- Main: agents (7)
- Main: github
- Renderer: artifacts (4)
- Main: connectors
- Main: system
- Main: browser (2)
- Renderer: github.ts
- Renderer: settings (4)
- Main: hosting
- Renderer: artifacts (5)
- Renderer: lib
- Main: projects (2)
- Renderer: hosting
- Renderer: artifacts (6)
- Renderer: hosting.ts
- Renderer: hosting (2)
- Renderer: preview
- Renderer: tour (4)
- Main: connectors (2)
- Renderer: artifacts (7)
- Main: hosting (2)
- Main: agents (8)
- Main: voice
- Main: agents (9)
- Renderer: logs
- Renderer: tour (5)
- Renderer: terminal
- Main: browser (3)
- Renderer: history
- Main: agents (10)
- Renderer: preview.ts
- Main: connectors (3)
- Main: connectors (4)
- Main: connectors (5)
- Renderer: chat (4)
- Renderer: artifacts (8)
- Main: agents (11)
- Renderer: ui (5)
- Renderer: chat (5)
- Renderer: tour (6)
- Renderer: code (2)
- Main: agents (12)
- Main: github (2)
- Renderer: ui (6)
- Main: artifacts (3)
- Main: connectors (6)
- Renderer: voice
- Main: agents (13)
- Renderer: home
- Renderer: admin
- Renderer: preview (2)
- Renderer: tour (7)
- Main: browser (4)
- Main: terminal
- Renderer: palette (2)
- Renderer: tour (8)
- Renderer: chat (6)
- Renderer: database (2)
- Renderer: ui (7)
- Main: agents (14)
- Renderer: artifacts (9)
- Main: attachments
- Renderer: artifacts (10)
- Main: hosting (3)
- Renderer: hosting (3)
- Main: agents (15)
- Renderer: chat (7)
- Renderer: settings (5)
- Renderer: chat (8)
- Renderer: preview (3)
- Renderer: ui (8)
- Renderer: chat (9)
- Renderer: chat (10)
- Renderer: settings (6)
- Renderer: code (3)
- Renderer: home (2)
- Renderer: tour (9)
- Main: images
- Main: preview (4)
- Renderer: attachments (2)
- Renderer: hosting (4)
- Main: voice (2)
- Main: preview (5)
- Renderer: sidebar
- Renderer: tour (10)
- Main: agents (16)
- Main: github (3)
- Renderer: logs (2)
- Src: shared (2)
- Main: mobile
- Main: agents (17)
- Src: shared (3)
- Main: artifacts (4)
- Renderer: git-status.ts
- Renderer: customMcp.ts
- Renderer: history (2)
- Main: artifacts (5)
- Main: browser (5)
- Renderer: links
- Renderer: preview (4)
- Src: root
- Main: connectors (7)
- Main: connectors (8)
- Renderer: motion (2)
- Renderer: chat (11)
- Renderer: chat (12)
- Renderer: motion (3)
- Renderer: preview (5)
- Main: hosting (4)
- Main: hosting (5)
- Renderer: line-diff.ts
- Main: connectors (9)
- Renderer: artifacts (11)
- Renderer: attachments (3)
- Renderer: attachments (4)
- Renderer: chat (13)
- Renderer: ui (9)
- Renderer: artifacts (12)
- Renderer: lib (2)
- Main: agents (18)
- Main: connectors (10)
- Main: hosting (6)
- Main: system (2)
- Renderer: settings (7)
- Src: main
- Renderer: model-families.ts

## God Nodes (most connected - your core abstractions)
1. `cn()` - 634 edges
2. `Button()` - 404 edges
3. `Icon()` - 190 edges
4. `unwrap()` - 131 edges
5. `useUi` - 108 edges
6. `Spinner()` - 92 edges
7. `getUserEnv()` - 82 edges
8. `getProject()` - 80 edges
9. `emit()` - 79 edges
10. `sendMessage()` - 78 edges

## Surprising Connections (you probably didn't know these)
- `registerAgentHandlers()` --indirect_call--> `getUsage()`  [INFERRED]
  src/main/ipc/agent-handlers.ts → src/main/services/usage/usage.ts
- `registerProjectHandlers()` --indirect_call--> `listProjects()`  [INFERRED]
  src/main/ipc/project-handlers.ts → src/main/services/projects/store.ts
- `set()` --calls--> `emit()`  [EXTRACTED]
  src/main/services/updates/updater.ts → src/main/lib/events.ts
- `askOnce()` --indirect_call--> `spawnTool()`  [INFERRED]
  src/main/services/agents/ask-once.ts → src/main/lib/spawn.ts
- `sendMessage()` --indirect_call--> `spawnTool()`  [INFERRED]
  src/main/services/agents/runner.ts → src/main/lib/spawn.ts

## Import Cycles
- 2-file cycle: `src/renderer/src/queries/projects.ts -> src/renderer/src/stores/projects.ts -> src/renderer/src/queries/projects.ts`
- 2-file cycle: `src/main/services/preview/dev-server.ts -> src/main/services/preview/processes.ts -> src/main/services/preview/dev-server.ts`
- 3-file cycle: `src/renderer/src/features/github/setUpProject.ts -> src/renderer/src/stores/projects.ts -> src/renderer/src/queries/projects.ts -> src/renderer/src/features/github/setUpProject.ts`
- 3-file cycle: `src/main/services/browser/input.ts -> src/main/services/browser/preview-frame.ts -> src/main/services/browser/network-log.ts -> src/main/services/browser/input.ts`

## Communities (174 total, 7 thin omitted)

### Community 0 - "Renderer: github"
Cohesion: 0.06
Nodes (84): MenuHead(), MenuNote(), MenuTile(), MenuTileItem(), BlankIcon(), DropdownMenu(), DropdownMenuCheckboxItem(), DropdownMenuContent() (+76 more)

### Community 1 - "Renderer: ui"
Cohesion: 0.05
Nodes (72): FixWithForgeButton(), PaneMenuTrigger(), Button(), Icon(), InputGroup(), InputGroupAddon(), inputGroupAddonVariants, InputGroupButton() (+64 more)

### Community 2 - "Renderer: palette"
Cohesion: 0.05
Nodes (77): useProjectActionHost(), useAppCard(), showChat(), agentDone(), previewSettled(), setUpProject(), useNewProject(), useRecentProjects() (+69 more)

### Community 3 - "Main: agents"
Cohesion: 0.05
Nodes (89): accountOf(), ApiKey, registerSetupHandlers(), Target, run(), RunOptions, RunResult, agentEnv() (+81 more)

### Community 4 - "Main: agents (2)"
Cohesion: 0.04
Nodes (33): runAntigravity(), skillsNote(), StagedSkill, StagedSkills, stageSkills(), SKILLS, FAKE_CLAUDE, hasSavedSession() (+25 more)

### Community 5 - "Renderer: setup"
Cohesion: 0.06
Nodes (66): ForgeLogo(), Avatar(), AvatarFallback(), AvatarImage(), Badge(), badgeVariants, Item(), ItemActions() (+58 more)

### Community 6 - "Renderer: agents"
Cohesion: 0.05
Nodes (63): GEMINI, GEMINI_AGENT, GEMINI_READY, GEMINI_READY_AGENT, render(), agentStatusText(), Ready, access (+55 more)

### Community 7 - "Renderer: dialog-classes.ts"
Cohesion: 0.08
Nodes (66): App(), DialogHead(), PageCard(), Checkbox(), CommandDialog(), Dialog(), DialogClose(), DialogContent() (+58 more)

### Community 8 - "Renderer: chat"
Cohesion: 0.05
Nodes (64): GeneratedMediaList(), MarkdownView(), MarkdownMedia(), MediaAudio(), MediaFileView(), MediaGrid(), MediaGridTile(), MediaMissing() (+56 more)

### Community 9 - "Main: browser"
Cohesion: 0.07
Nodes (81): dialogsLine(), drag(), go(), handleDialog(), hover(), mayType(), navigate(), network() (+73 more)

### Community 10 - "Renderer: ui (2)"
Cohesion: 0.05
Nodes (62): AppShell(), useAppShell(), ProjectActionHost(), ShowSidebarButton(), Sheet(), SheetContent(), SheetDescription(), SheetFooter() (+54 more)

### Community 11 - "Main: artifacts"
Cohesion: 0.10
Nodes (73): Frame, Id, Note, Patch, Rect, registerArtifactsHandlers(), arrangeArtifacts(), takeArrangeRequests() (+65 more)

### Community 12 - "Main: agents (3)"
Cohesion: 0.04
Nodes (65): registerAgentHandlers(), active, cancelAll(), cancelMessage(), isBusy(), isChatBusy(), cache, listCommands() (+57 more)

### Community 13 - "Renderer: chat (2)"
Cohesion: 0.07
Nodes (54): ModelRow(), useComposerOptions, NO_MESSAGES, useChatMessages(), ChatPrefsState, useChatPrefs(), useComposerModel(), useMessageOptions() (+46 more)

### Community 14 - "Main: agents (4)"
Cohesion: 0.06
Nodes (69): IS_MAC, IS_WIN, dirs, agentProgram, run, doInstall(), exists(), Fetch (+61 more)

### Community 15 - "Main: preview"
Cohesion: 0.06
Nodes (69): emit(), groupOptions, killTree(), processCommand(), shellCommand(), spawnTool(), normalName(), runServer() (+61 more)

### Community 16 - "Renderer: chat (3)"
Cohesion: 0.06
Nodes (57): QueueRow(), NONE, useBackgroundTasks(), useChatHeader(), useChatPane(), useComposer(), useComposerKeys(), useDraftText() (+49 more)

### Community 17 - "Main: agents (5)"
Cohesion: 0.05
Nodes (49): AcpAuthMethod, AcpConfigChoice, AcpConfigOption, AcpInitializeResult, AcpModeInfo, AcpModelInfo, AcpSession, ANTIGRAVITY (+41 more)

### Community 18 - "Main: motion"
Cohesion: 0.06
Nodes (65): Id, Name, registerMotionHandlers(), RenderFile, Theme, Video, RUNTIME_DIR, TOOL_KEYS (+57 more)

### Community 19 - "Renderer: ui (3)"
Cohesion: 0.05
Nodes (59): AvatarBadge(), AvatarGroup(), AvatarGroupCount(), ButtonGroupText(), CardAction(), CardContent(), CardDescription(), CardFooter() (+51 more)

### Community 20 - "Renderer: database"
Cohesion: 0.08
Nodes (53): Table(), TableBody(), TableCaption(), TableFooter(), TableHead(), TableHeader(), Cell(), ErrorNote() (+45 more)

### Community 21 - "Renderer: ui (4)"
Cohesion: 0.08
Nodes (50): AgentTile(), ModelList(), ModelPicker(), ModelPlans(), BrandIcon(), Command(), CommandEmpty(), CommandGroup() (+42 more)

### Community 22 - "Main: projects"
Cohesion: 0.07
Nodes (61): deleteProjectChats(), onAttachedStopped(), previewVersion(), stopPreviewOfVersion(), cleanupVersionPreviews(), git(), previewsRoot(), startVersionPreview() (+53 more)

### Community 23 - "Renderer: artifacts"
Cohesion: 0.08
Nodes (42): ButtonGroup(), ButtonGroupSeparator(), buttonGroupVariants, Separator(), Toggle(), toggleVariants, BoardError(), BoardHint() (+34 more)

### Community 24 - "Renderer: connectors"
Cohesion: 0.07
Nodes (50): useChatLink(), useConnectorCard(), useConnectorDetail(), useConnectorsView(), categoriesOf(), filterConnectors(), needsSetup(), statusOf() (+42 more)

### Community 25 - "Main: preview (2)"
Cohesion: 0.07
Nodes (61): Frame, Id, PickBarState, pickTarget(), Prompt, registerProjectHandlers(), siteView(), ViewState (+53 more)

### Community 26 - "Renderer: tour"
Cohesion: 0.07
Nodes (50): TourCursor(), TourStage(), useClipState(), useDemoClock(), SceneFlags, useRecordedClip(), measureAnchors(), targetsOf() (+42 more)

### Community 27 - "Renderer: connectors (2)"
Cohesion: 0.09
Nodes (41): OptionCard(), Label(), RadioGroup(), RadioGroupItem(), TabsContent(), AccountRow(), AddCustomMcp(), AddedRow() (+33 more)

### Community 28 - "Main: agents (6)"
Cohesion: 0.05
Nodes (39): components, instructions, RES, styles, BUILT_IN, claudeCommands(), ClaudeInit, claudeInitialize() (+31 more)

### Community 29 - "Renderer: tour (2)"
Cohesion: 0.12
Nodes (40): PreviewCardView(), VideoCardView(), AppWindow(), ChatPane(), DemoShot(), DemoSteps(), DemoTodos(), ForgeMessage() (+32 more)

### Community 30 - "Main: preview (3)"
Cohesion: 0.09
Nodes (48): createWindow(), sameOrigin(), getMainWindow(), setMainWindow(), NavigateTarget, navigateTarget(), clearPageError(), report() (+40 more)

### Community 31 - "Renderer: artifacts (2)"
Cohesion: 0.10
Nodes (43): Select(), SelectContent(), SelectGroup(), SelectItem(), SelectLabel(), SelectScrollDownButton(), SelectScrollUpButton(), SelectSeparator() (+35 more)

### Community 32 - "Src: shared"
Cohesion: 0.05
Nodes (34): status, site, started, Window, forge, ForgeAPI, MCP_AUTH, VoiceModelsState (+26 more)

### Community 33 - "Main: chats"
Cohesion: 0.10
Nodes (45): Id, Messages, Prefs, registerChatHandlers(), closeDb(), getDb(), migrate(), MIGRATIONS (+37 more)

### Community 34 - "Renderer: settings"
Cohesion: 0.08
Nodes (37): AdminPage(), PlanUsage(), Hint(), IconTile(), InfoTiles(), PageHeader(), SentList(), LiveEnvNote() (+29 more)

### Community 35 - "Renderer: attachments"
Cohesion: 0.09
Nodes (39): Answer, Attachment, Send, AttachmentChip(), AttachmentCount(), addFigma(), addFiles(), addImage() (+31 more)

### Community 36 - "Main: motion (2)"
Cohesion: 0.09
Nodes (40): projectNotes(), withSkill(), copyProjectSkills(), ProjectSkills, listAssets(), readSiteComponents(), mkdirInProject(), parts() (+32 more)

### Community 37 - "Renderer: settings (2)"
Cohesion: 0.10
Nodes (38): TableCell(), TableRow(), InvoicesTable(), DomainTableRow(), HostingPage(), SiteTableRow(), StatCards(), StatusDot() (+30 more)

### Community 38 - "Main: usage"
Cohesion: 0.07
Nodes (41): answerElicitation(), Elicitation, mcpApproval(), countDiff(), describeCommand(), Item, itemOk(), stepsForItem() (+33 more)

### Community 39 - "Main: history"
Cohesion: 0.09
Nodes (44): onlyFromApp(), Id, registerFileHandlers(), RelPath, Hash, Id, registerHistoryHandlers(), RelPath (+36 more)

### Community 40 - "Renderer: settings (3)"
Cohesion: 0.13
Nodes (34): Bill(), BillingCallout(), BillingHeader(), BillingPage(), BillRow(), PausedCallout(), PlanPage(), SitesTable() (+26 more)

### Community 41 - "Renderer: artifacts (3)"
Cohesion: 0.09
Nodes (22): SERVES, withoutDuplicates(), useBuildDialog(), BUILD_AS, buildChoices(), defaultAsk(), defaultBuildAs(), companions() (+14 more)

### Community 42 - "Renderer: code"
Cohesion: 0.10
Nodes (35): ResizableHandle(), ResizablePanel, ResizablePanelGroup(), CodeView(), CodeHost(), useChangeHint(), CodeEditor, useChangeMarkers() (+27 more)

### Community 43 - "Renderer: motion"
Cohesion: 0.10
Nodes (35): VideoCard(), useVideoCard(), MotionEditor(), useExportPopover(), useExportProgress(), useMotionSetup(), useMotionVideoList(), useVideoActions() (+27 more)

### Community 44 - "Renderer: tour (3)"
Cohesion: 0.09
Nodes (36): HeroMotionPane(), MotionFrame(), MotionPane(), StudioCompositions(), StudioPanel(), StudioPreview(), StudioTimeline(), LoafArt() (+28 more)

### Community 45 - "Main: artifacts (2)"
Cohesion: 0.09
Nodes (36): componentsSection(), keepSection(), styleSection(), added, changed, UsedComponent, DEFAULT_ASK, HOW (+28 more)

### Community 46 - "Renderer: hooks"
Cohesion: 0.09
Nodes (30): Tabs(), TabsList(), tabsListVariants, TabsTrigger(), PlainLog(), useFollowLogs(), useSiteTail(), DOCK_ICON (+22 more)

### Community 47 - "Main: agents (7)"
Cohesion: 0.07
Nodes (33): describeChange(), describeCommand(), describeFile(), describeTool(), firstLines(), lineCount(), Block, createClaudeParser() (+25 more)

### Community 48 - "Main: github"
Cohesion: 0.17
Nodes (41): clash(), openReviewForAi(), plural(), project(), pullForAi(), pushForAi(), requireToken(), authEnv() (+33 more)

### Community 49 - "Renderer: artifacts (4)"
Cohesion: 0.10
Nodes (31): DropHint(), Frame(), FrameHead(), NotePin(), ResizeHandles(), SketchLabelInput(), SketchLayer(), markAt() (+23 more)

### Community 50 - "Main: connectors"
Cohesion: 0.09
Nodes (41): RFC-7009, RFC-7636, RFC-8252, connectOAuth(), refresh(), refreshing, RFC-7591, RFC-8414 (+33 more)

### Community 51 - "Main: system"
Cohesion: 0.08
Nodes (34): registerAppHandlers(), APP_SETTINGS_DEFAULTS, applyProjectDefaults(), getAppSettings(), parseAppSettings(), setAppSettings(), ChatRef, firstLine() (+26 more)

### Community 52 - "Main: browser (2)"
Cohesion: 0.05
Nodes (14): line(), proc, result(), tasks(), tick(), AppWindow, Handler, pickTarget() (+6 more)

### Community 53 - "Renderer: github.ts"
Cohesion: 0.11
Nodes (34): useAccountMenu(), useAskAi(), useDeviceCodeSignIn(), useGitHubProject(), useGitHubPublish(), useGitHubSyncActions(), useOpenFromGitHub(), repoName() (+26 more)

### Community 54 - "Renderer: settings (4)"
Cohesion: 0.14
Nodes (27): Switch(), AccountsPage(), AiHelpersPage(), AppearancePage(), CodePreview(), CodeSizeSlider(), InvoicesPage(), SettingRow() (+19 more)

### Community 55 - "Main: hosting"
Cohesion: 0.11
Nodes (32): SECRET_PATTERNS, asIs(), build(), hasPhp(), failure(), progress(), Ran, runIn() (+24 more)

### Community 56 - "Renderer: artifacts (5)"
Cohesion: 0.10
Nodes (29): BoardParts, useBoardParts(), board, onFrame, Pointer, setup(), Spy, useBoardPointer() (+21 more)

### Community 57 - "Renderer: lib"
Cohesion: 0.12
Nodes (32): useSiteShown(), ProjectFullPage(), useArtifactsBadge(), useEmptyPane(), useFullPageBack(), useNewTabOptions(), useOpensOn(), usePaneClosedOnOpen() (+24 more)

### Community 58 - "Main: projects (2)"
Cohesion: 0.10
Nodes (34): Env, Id, registerSettingsHandlers(), SkillInput, approveWaiting(), cloneAsProject(), nameFromPrompt(), slugify() (+26 more)

### Community 59 - "Renderer: hosting"
Cohesion: 0.12
Nodes (28): Card(), AnalyticsView(), AnalyticsHeader(), AnalyticsKpis(), AnalyticsLists(), BarList(), KpiCard(), PlacesRow() (+20 more)

### Community 60 - "Renderer: artifacts (6)"
Cohesion: 0.11
Nodes (25): AssetGrid(), BoardSide(), ComponentGroup(), ComponentRow(), ComponentsPanel(), ElementPanel(), FrameNotes(), FramePanel() (+17 more)

### Community 61 - "Renderer: hosting.ts"
Cohesion: 0.11
Nodes (34): useOwnDomains(), useSiteMenu(), NO_DOMAINS, useSiteState(), RANGES, useSiteHistory(), useBilling(), useLiveEnv() (+26 more)

### Community 62 - "Renderer: hosting (2)"
Cohesion: 0.12
Nodes (25): Alert(), AlertDescription(), AlertTitle(), alertVariants, FinishSetupNotice(), CheckingCard(), DomainLiveCard(), DomainProgress() (+17 more)

### Community 63 - "Renderer: preview"
Cohesion: 0.10
Nodes (27): AppWindowPanel(), PreviewEmptyState(), PreviewErrorBar(), PreviewNote(), useAppWindow(), useFlashNote(), opened, usePhoneTab() (+19 more)

### Community 64 - "Renderer: tour (4)"
Cohesion: 0.11
Nodes (25): frameOutline(), ArtFrame(), BoldFrame(), DesignCardPicture(), HeroFrame(), BakeryHero(), BakeryHours(), BakeryMenu() (+17 more)

### Community 65 - "Main: connectors (2)"
Cohesion: 0.15
Nodes (31): accountToken(), AUTH_ENV, authRegion(), authStatus(), cookieSecret(), deleteAuthUser(), ensureAuth(), has() (+23 more)

### Community 66 - "Renderer: artifacts (7)"
Cohesion: 0.15
Nodes (28): useAskAi(), useAutoFit(), BoardEditing, useBoardEditing(), useBuild(), useCutPaste(), useDeleteKey(), useFrameActions() (+20 more)

### Community 67 - "Main: hosting (2)"
Cohesion: 0.17
Nodes (29): Id, Name, registerHostingHandlers(), loadToken(), adminStats(), billingUsage(), hostingPlan(), isAdmin() (+21 more)

### Community 68 - "Main: agents (8)"
Cohesion: 0.10
Nodes (26): rulePath(), sandboxSettings(), Access, BUILD_PROFILE, filesystem(), permissionProfiles(), PLAN_PROFILE, OWN (+18 more)

### Community 69 - "Main: voice"
Cohesion: 0.12
Nodes (26): Audio, ModelId, registerVoiceHandlers(), ListedSkill, listSkills(), DEFAULT_VOICE_MODEL, integrityOf(), modelPath() (+18 more)

### Community 70 - "Main: agents (9)"
Cohesion: 0.14
Nodes (25): installManaged(), configuredMcpServers(), opencodeEnv(), opencodeToolName(), permissionRules(), runConfig(), userConfig(), connectProvider() (+17 more)

### Community 71 - "Renderer: logs"
Cohesion: 0.13
Nodes (20): LogLine(), SiteLog(), TailNote(), useLogFix(), NO_LINES, OFF, errorLines(), keptLabel() (+12 more)

### Community 72 - "Renderer: tour (5)"
Cohesion: 0.14
Nodes (21): BrandSite(), StradaBagPage(), StradaCard(), StradaFonts(), StradaFooter(), StradaFrameBody(), StradaGrid(), StradaHero() (+13 more)

### Community 73 - "Renderer: terminal"
Cohesion: 0.12
Nodes (21): Running, EditorColors, useProjectTerminals(), useSignInTerminal(), useXterm(), neighbourOf(), shownTerminal(), colors (+13 more)

### Community 74 - "Main: browser (3)"
Cohesion: 0.12
Nodes (20): allowed(), ELEMENT, KEYS, REF, calls, Tool, TOOL_TITLES, domainText() (+12 more)

### Community 75 - "Renderer: history"
Cohesion: 0.14
Nodes (20): VersionDetails(), VersionPreviewCard(), useFileDiff(), useVersionFiles(), useVersionPreview(), useVersionSelection(), fileStatusLabel(), selectedVersionHash() (+12 more)

### Community 76 - "Main: agents (10)"
Cohesion: 0.12
Nodes (22): claims, joinClaims(), AUDIO, IMAGE, MEDIA_DIR, MediaEntry, mediaKind(), newMedia() (+14 more)

### Community 77 - "Renderer: preview.ts"
Cohesion: 0.13
Nodes (22): useAnnotateMode(), useDrawOnPreview(), usePickParts(), useRunApproval(), useTabAddress(), rectOf(), cancelPick(), capturePreview() (+14 more)

### Community 78 - "Main: connectors (3)"
Cohesion: 0.19
Nodes (26): registerConnectorHandlers(), connectorToken(), addProjectConnector(), connectWithSignIn(), downloadStorageFile(), makeConnectorSiteKey(), openConnectorLink(), removeProjectConnector() (+18 more)

### Community 79 - "Main: connectors (4)"
Cohesion: 0.16
Nodes (27): Id, Input, oneSignIn(), openBrowser(), registerCustomMcpHandlers(), ServerId, addCustomMcp(), connected() (+19 more)

### Community 80 - "Main: connectors (5)"
Cohesion: 0.13
Nodes (20): ConnectorId, Id, AccountSearch, AuthUserId, Bucket, Key, Upload, Call (+12 more)

### Community 81 - "Renderer: chat (4)"
Cohesion: 0.14
Nodes (19): ThinkingLevel(), ToggleGroup(), ToggleGroupContext, ToggleGroupItem(), DrawBar(), FigmaKindTabs(), Kind, DROP_TILE_TILT (+11 more)

### Community 82 - "Renderer: artifacts (8)"
Cohesion: 0.15
Nodes (15): ArtifactsView(), BoardBuild(), BoardTools(), BoardTop(), BoardWorld(), FrameGhost(), GroupLabels(), SelectionBox() (+7 more)

### Community 83 - "Main: agents (11)"
Cohesion: 0.12
Nodes (20): APP_PERMISSIONS, applyResponseHeaders(), CSP, isAppPage(), limitPermissions(), refererForVideoEmbeds(), testHome, MEDIA_SCHEME (+12 more)

### Community 84 - "Renderer: ui (5)"
Cohesion: 0.29
Nodes (20): AlertDialog(), AlertDialogAction(), AlertDialogCancel(), AlertDialogContent(), AlertDialogDescription(), AlertDialogFooter(), AlertDialogHeader(), AlertDialogOverlay() (+12 more)

### Community 85 - "Renderer: chat (5)"
Cohesion: 0.23
Nodes (16): LineCounts(), Collapsible(), CollapsibleContent(), CollapsibleTrigger(), CodePeek(), EditedFileRow(), EditsCard(), StepRow() (+8 more)

### Community 86 - "Renderer: tour (6)"
Cohesion: 0.17
Nodes (24): ArtBoardView(), ArtDock(), ArtFrameActions(), ArtTextEdits(), ArtTopPills(), ArtWorld(), HeroBoard(), HeroPane() (+16 more)

### Community 87 - "Renderer: code (2)"
Cohesion: 0.13
Nodes (18): FileIcon(), useFileIcon(), IconManifest, LANGUAGE_OF, materialIconId(), m, ICONS, iconUrl() (+10 more)

### Community 88 - "Main: agents (12)"
Cohesion: 0.15
Nodes (16): detectMuse(), signedInFrom(), museHarness, MuseSession, DEFAULT_MODEL, isMuseModel(), MODELS, museOptions() (+8 more)

### Community 89 - "Main: github (2)"
Cohesion: 0.13
Nodes (23): Id, Owner, projectAction(), registerGitHubHandlers(), RepoName, api(), cancelSignIn(), clearToken() (+15 more)

### Community 90 - "Renderer: ui (6)"
Cohesion: 0.13
Nodes (20): Bubble(), BubbleContent(), BubbleGroup(), BubbleReactions(), bubbleReactionsVariants, bubbleVariants, Message(), MessageAvatar() (+12 more)

### Community 91 - "Main: artifacts (3)"
Cohesion: 0.13
Nodes (21): COMPONENTS_DIR, ARRANGE_DIR, ARTIFACTS_DIR, BOARD, BRIEFS_DIR, frameFile(), HISTORY_DIR, PAGES (+13 more)

### Community 92 - "Main: connectors (6)"
Cohesion: 0.09
Nodes (10): AuthConfig, Fetch, NeonApi, neonApi(), call(), NeonApiError, NeonBranch, NeonObject (+2 more)

### Community 93 - "Renderer: voice"
Cohesion: 0.18
Nodes (17): InputGroupTextarea(), AttachButton(), AttachmentTray(), Composer(), QueueList(), SendButtons(), useComposerFocus(), usePermissionsMenu() (+9 more)

### Community 94 - "Main: agents (13)"
Cohesion: 0.19
Nodes (18): detectGrok(), grokModelIds, signedInFrom(), grokHarness, installGrok(), DEFAULT_MODEL, FALLBACK, grokLabel() (+10 more)

### Community 95 - "Renderer: home"
Cohesion: 0.15
Nodes (12): dayAgo(), planLine(), shortModelName(), shortPath(), sourceLabel(), useAgentTile(), accountDetail(), accountRows() (+4 more)

### Community 96 - "Renderer: admin"
Cohesion: 0.20
Nodes (19): AdminStats(), BreakdownWidgets(), KpiTiles(), StatsToolbar(), useAdminStats(), ACTIVITY_CHART, ActivityPoint, activityPoints() (+11 more)

### Community 97 - "Renderer: preview (2)"
Cohesion: 0.16
Nodes (14): AnnotateOverlay(), AnnotateToolbar(), useAnnotateKeys(), useAnnotateOverlay(), useAnnotateShapes(), useAttachDrawing(), useCanvasFit(), paint() (+6 more)

### Community 98 - "Renderer: tour (7)"
Cohesion: 0.31
Nodes (15): AdEndCard(), AdOpenShot(), AdRunShot(), AdShoeShot(), AdSplitShot(), AdSticker(), AdWipe(), AdWords() (+7 more)

### Community 99 - "Main: browser (4)"
Cohesion: 0.11
Nodes (17): closeBackgroundPage(), body(), browserServerUrl(), grant(), handle(), queued(), queues, Rpc (+9 more)

### Community 100 - "Main: terminal"
Cohesion: 0.18
Nodes (20): Id, registerTerminalHandlers(), Size, defaultShell(), nextTerminalName(), programLaunch(), SCROLLBACK_CHARS, winQuote() (+12 more)

### Community 101 - "Renderer: palette (2)"
Cohesion: 0.20
Nodes (15): Kbd(), KbdGroup(), PaletteFooter(), PaletteLabel(), PaletteRow(), GROUP, INPUT_ROW, KEY (+7 more)

### Community 102 - "Renderer: tour (8)"
Cohesion: 0.14
Nodes (14): TodoList(), TodoRow(), Brand, brandOf(), BRANDS, STRADA_SCROLL, CHAT, stepsAt() (+6 more)

### Community 103 - "Renderer: chat (6)"
Cohesion: 0.15
Nodes (14): edit, read, isFileEdit(), FoldedShow, foldLabel(), hasCard(), isWork(), showWhenFolded() (+6 more)

### Community 104 - "Renderer: database (2)"
Cohesion: 0.17
Nodes (15): loadWidths(), useColumnWidths(), useDatabase(), Column, defaultWidth(), widthsKey(), isQuietColumn(), rowCount() (+7 more)

### Community 105 - "Renderer: ui (7)"
Cohesion: 0.17
Nodes (17): ChartConfig, ChartContainer(), ChartContext, ChartContextProps, ChartLegendContent(), ChartStyle(), ChartTooltipContent(), getPayloadConfigFromPayload() (+9 more)

### Community 106 - "Main: agents (14)"
Cohesion: 0.13
Nodes (18): e2eHome(), electron, antigravityHarness, askOnce(), claudeHarness, codexHarness, deepseekHarness, HARNESSES (+10 more)

### Community 107 - "Renderer: artifacts (9)"
Cohesion: 0.14
Nodes (17): usePagePicker(), EDGES, EXAMPLES, FONT_KINDS, FRAME_SIZE_KEY, INKS, MOTIONS, NEW_FRAME_SIZES (+9 more)

### Community 108 - "Main: attachments"
Cohesion: 0.14
Nodes (16): ATTACHMENT_DIR, EXT, fileHint(), isFigmaUrl(), promptWithAttachments(), safeFileName(), saveAttachments(), SavedAttachment (+8 more)

### Community 109 - "Renderer: artifacts (10)"
Cohesion: 0.23
Nodes (13): BoardCore, useBoardCore(), useBoardPage(), useBoardView(), useDragState(), useFrameBridge(), useFrameHeights(), useFramePictures() (+5 more)

### Community 110 - "Main: hosting (3)"
Cohesion: 0.17
Nodes (18): formatHistory(), closeSession(), connect(), deliver(), clock(), formatTailEvent(), OUTCOMES, outcomeText() (+10 more)

### Community 111 - "Renderer: hosting (3)"
Cohesion: 0.17
Nodes (11): WorldMap(), useWidth(), MapHover, useWorldMap(), Shape, shapes, toNumeric(), topo (+3 more)

### Community 112 - "Main: agents (15)"
Cohesion: 0.22
Nodes (18): accountPickerEnv(), OPENERS, openerScript(), dirs, opener(), mergePath(), appleString(), cmdScript() (+10 more)

### Community 113 - "Renderer: chat (7)"
Cohesion: 0.17
Nodes (13): AppCard(), AppCardView(), DesignCard(), DesignCardView(), Markdown, PartView, PreviewCard(), PreviewCards() (+5 more)

### Community 114 - "Renderer: settings (5)"
Cohesion: 0.18
Nodes (14): GROUP_ICON, useShortcuts(), groupShortcuts(), keysFor(), Shortcut, SHORTCUT_GROUPS, ShortcutGroup, SHORTCUTS (+6 more)

### Community 115 - "Renderer: chat (8)"
Cohesion: 0.19
Nodes (10): PermissionPrompt(), PlanPrompt(), PromptCard(), usePromptCard(), answeredText(), permission, permissionHeading(), planSteps() (+2 more)

### Community 116 - "Renderer: preview (3)"
Cohesion: 0.17
Nodes (11): useOpenInBrowser(), Probe(), Tabs, usePreviewTabs(), canAnnotate(), PageToOpen, pageToOpen(), currentPreviewTabs() (+3 more)

### Community 117 - "Renderer: ui (8)"
Cohesion: 0.47
Nodes (13): Empty(), EmptyContent(), EmptyDescription(), EmptyHeader(), EmptyMedia(), emptyMediaVariants, EmptyTitle(), EmptyBoard() (+5 more)

### Community 118 - "Renderer: chat (9)"
Cohesion: 0.23
Nodes (11): ReplyActions(), ReplyActionsView(), WorkingLine(), useElapsed(), useReplyActions(), askedBefore(), elapsed(), replyAgo() (+3 more)

### Community 119 - "Renderer: chat (10)"
Cohesion: 0.20
Nodes (13): usePreviewCard(), pageLabel(), shotKey(), words(), useAiPreviewControl(), reopenSite(), showBrowser(), showSite() (+5 more)

### Community 120 - "Renderer: settings (6)"
Cohesion: 0.18
Nodes (13): currentSection(), NavGroup, navGroups(), searchGroups(), ADMIN_SECTION, BILLING_IDS, BILLING_SECTIONS, PROJECT_SECTIONS (+5 more)

### Community 121 - "Renderer: code (3)"
Cohesion: 0.19
Nodes (10): defineTheme(), useEditorLook(), editorTheme(), readEditorColors(), colors, toHex6(), DARK_SYNTAX, LIGHT_SYNTAX (+2 more)

### Community 122 - "Renderer: home (2)"
Cohesion: 0.20
Nodes (14): cardsFor(), CREATE_KINDS, CreateKind, CreateKindOption, DESIGN_CARDS, DESKTOP_CARDS, MOBILE_CARDS, MOTION_CARDS (+6 more)

### Community 123 - "Renderer: tour (9)"
Cohesion: 0.19
Nodes (9): PhonePage(), QR, PHONE, finderAt(), qrCells(), qrDataUrl(), escape(), OPEN_ON_PHONE_STEPS (+1 more)

### Community 124 - "Main: images"
Cohesion: 0.27
Nodes (12): DEFAULT_IMAGE_MODEL, imageFromReply(), imageRequest(), makeImageTool(), PNG, EXT, MakeImage, makeImage() (+4 more)

### Community 125 - "Main: preview (4)"
Cohesion: 0.28
Nodes (14): commandLineIn(), findRunningServer(), fromFolder(), insideFolder(), isLocalHost(), Listener, listeners(), parseLsofCwds() (+6 more)

### Community 126 - "Renderer: attachments (2)"
Cohesion: 0.26
Nodes (12): Kind, useScreenPicker(), countKinds(), defaultKind(), figmaDraft(), filterScreens(), Kind, KINDS (+4 more)

### Community 127 - "Renderer: hosting (4)"
Cohesion: 0.28
Nodes (11): useNameCheck(), usePublishSite(), cleanDomain(), isDomain(), nameFromDomain(), Check, MapCity, publishSite() (+3 more)

### Community 128 - "Main: voice (2)"
Cohesion: 0.20
Nodes (9): joinText(), splitAudio(), Engine, Job, load(), Model, queue, Stop (+1 more)

### Community 129 - "Main: preview (5)"
Cohesion: 0.27
Nodes (12): Pointed, create(), PICK_BAR_H, PICK_BAR_W, PickBarAction, pickBarAction(), pickBarBounds(), pickBarHtml() (+4 more)

### Community 130 - "Renderer: sidebar"
Cohesion: 0.28
Nodes (10): useUpdateItem(), useSidebarUpdate(), UpdateCard, updateCard(), checkForUpdates(), IDLE, installUpdate(), updatesKey (+2 more)

### Community 131 - "Renderer: tour (10)"
Cohesion: 0.26
Nodes (9): IPhoneButtons(), IPhoneFrame(), IPhoneStatusBar(), PhoneMock(), IPHONE_BEZEL, IPHONE_FRAME, IPHONE_POINTS, IPHONE_WIDTH (+1 more)

### Community 132 - "Main: agents (16)"
Cohesion: 0.29
Nodes (10): CATCH_UP_HEADING, catchUp(), chatRecap(), clip(), earlierMessages(), RECAP_HEADING, recapOf(), Said (+2 more)

### Community 133 - "Main: github (3)"
Cohesion: 0.24
Nodes (8): listOpenReviews(), openReview(), ApiPull, slug(), toReview(), reviewStateLabel(), STATE, ReviewRequest

### Community 134 - "Renderer: logs (2)"
Cohesion: 0.23
Nodes (8): MOBILE_NOTE, mobileTurnNote(), LogTab, logTabs(), NO_LINES, PHONE_TAB, SITE_TAB, splitPhoneLogs()

### Community 135 - "Src: shared (2)"
Cohesion: 0.18
Nodes (10): ACCOUNTS_EMPTY, STORAGE_EMPTY, keyMode(), secretProblem(), secretKey, AuthStatus, AuthUser, StorageBucket (+2 more)

### Community 136 - "Main: mobile"
Cohesion: 0.33
Nodes (7): MobileConnect, mobileConnect(), expoUrl(), lanAddress(), phonePageUrl(), start(), processStatus()

### Community 137 - "Main: agents (17)"
Cohesion: 0.33
Nodes (10): clearSecret(), loadSecret(), saveSecret(), anthropicKey(), codexApiKeyLogin(), setAnthropicKey(), validAnthropicKey(), validOpenAiKey() (+2 more)

### Community 138 - "Src: shared (3)"
Cohesion: 0.18
Nodes (11): Page, CountRow, DnsRecord, PlanOffer, SiteAnalytics, SiteDomains, SiteLogEvent, SiteLogHistory (+3 more)

### Community 139 - "Main: artifacts (4)"
Cohesion: 0.30
Nodes (7): lastSaved, savedVersions(), snapshot(), snapshotFrames(), versionNames(), currentVersion(), isNewVersion()

### Community 140 - "Renderer: git-status.ts"
Cohesion: 0.35
Nodes (7): Tree(), treeIndent(), gitDotClass(), gitLetter(), GitStatus, gitTextClass(), KIND

### Community 141 - "Renderer: customMcp.ts"
Cohesion: 0.33
Nodes (9): AuthChoice, useAddMcpForm(), useCustomMcps(), customMcpKey(), show(), useAddCustomMcp(), useCustomMcpAction(), useCustomMcpList() (+1 more)

### Community 142 - "Renderer: history (2)"
Cohesion: 0.38
Nodes (7): DiffLine(), DiffView(), useDiffView(), DIFF_CAP, DiffRow, parseDiff(), visibleRows()

### Community 144 - "Main: browser (5)"
Cohesion: 0.31
Nodes (8): byRef(), DIALOG_GUARD, dialogChoice(), elementExpr(), hasText(), isFileInput(), selectOption(), TAKE_DIALOGS

### Community 145 - "Renderer: links"
Cohesion: 0.42
Nodes (7): useLinkChoice(), isWhere(), linkHost(), LinkWhere, rememberedLinkChoice(), rememberLinkChoice(), sites()

### Community 146 - "Renderer: preview (4)"
Cohesion: 0.38
Nodes (8): usePreviewView(), COVER_SELECTOR, covered(), overlaps(), sameRect(), view, previewSnapshot(), setPreviewView()

### Community 148 - "Main: connectors (7)"
Cohesion: 0.29
Nodes (7): callTool(), Fetch, McpHttpError, open(), readReply(), RpcReply, Session

### Community 149 - "Main: connectors (8)"
Cohesion: 0.49
Nodes (9): deleteFile(), download(), fileThumbnail(), knownBucket(), listFiles(), ready(), saveFile(), uploadFile() (+1 more)

### Community 150 - "Renderer: motion (2)"
Cohesion: 0.33
Nodes (6): useChatTarget, useMotionIdeas(), useSelectionToChat(), pickedFromSelection(), selectionKindLabel(), sel

### Community 151 - "Renderer: chat (11)"
Cohesion: 0.42
Nodes (6): useSkillMenu(), groupBySource(), matchCommands(), slashQuery(), useCommands(), SlashCommandInfo

### Community 152 - "Renderer: chat (12)"
Cohesion: 0.40
Nodes (7): useZoomPan(), fitScale(), MAX_SCALE, MIN_SCALE, zoomAround(), zoomLabel(), ZoomView

### Community 153 - "Renderer: motion (3)"
Cohesion: 0.33
Nodes (6): useEditorSelection(), EditorMessage, EditorSelection, readEditorMessage(), snapshot, toSelection()

### Community 154 - "Renderer: preview (5)"
Cohesion: 0.38
Nodes (7): addressParts(), approvalLines(), hostOf(), hostOrUrl(), pickCountText(), pickedNote(), PickBar()

### Community 155 - "Main: hosting (4)"
Cohesion: 0.44
Nodes (6): compareEnv(), fingerprint(), isPageKey(), LiveSecrets, pageFingerprints(), LiveEnvView

### Community 156 - "Main: hosting (5)"
Cohesion: 0.36
Nodes (6): NOT_SITE, touchesSite(), currentVersion(), hasUnpublishedChanges(), key(), remember()

### Community 157 - "Renderer: line-diff.ts"
Cohesion: 0.44
Nodes (7): changeMarkers(), diffLines(), Hunk, Marker, markersFor(), splitLines(), L()

### Community 158 - "Main: connectors (9)"
Cohesion: 0.25
Nodes (6): kv, listTools, McpHttpError, open, secrets, signedIn

### Community 159 - "Renderer: artifacts (11)"
Cohesion: 0.46
Nodes (4): useZoomShortcuts(), ZoomKey, zoomKey(), zoomKeyLabels()

### Community 160 - "Renderer: attachments (3)"
Cohesion: 0.48
Nodes (4): thumbSlot, useFigmaThumbnails(), limiter(), figmaThumbnail()

### Community 161 - "Renderer: attachments (4)"
Cohesion: 0.62
Nodes (4): useFileDrop(), carriesFiles(), DraggedKind, draggedKinds()

### Community 162 - "Renderer: chat (13)"
Cohesion: 0.57
Nodes (4): SentAttachments(), chipLabel(), SHOWN_IMAGES, splitSent()

### Community 163 - "Renderer: ui (9)"
Cohesion: 0.53
Nodes (5): giveBack(), place(), Tip, tipTarget(), Tooltips()

### Community 164 - "Renderer: artifacts (12)"
Cohesion: 0.73
Nodes (3): useFrameBarPlace(), barAboveFrame(), keepBarInside()

### Community 165 - "Renderer: lib (2)"
Cohesion: 0.73
Nodes (3): useTabOrder(), arrange(), moveTab()

### Community 166 - "Main: agents (18)"
Cohesion: 0.40
Nodes (4): managedAgent, managedAntigravity, managedDeepSeek, which

### Community 168 - "Main: hosting (6)"
Cohesion: 0.80
Nodes (3): checkLive(), liveProblem(), pause()

### Community 169 - "Main: system (2)"
Cohesion: 0.40
Nodes (4): emitted, openExternal, openTab, win

## Knowledge Gaps
- **14 isolated node(s):** `RFC-9728`, `RFC-8414`, `RFC-7591`, `RFC-9207`, `RFC-7009` (+9 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 889 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `Renderer: ui (3)` to `Renderer: github`, `Renderer: ui`, `Renderer: tour (10)`, `Renderer: setup`, `Renderer: dialog-classes.ts`, `Renderer: chat`, `Renderer: ui (2)`, `Renderer: git-status.ts`, `Renderer: chat (2)`, `Renderer: history (2)`, `Renderer: database`, `Renderer: ui (4)`, `Renderer: artifacts`, `Renderer: tour`, `Renderer: connectors (2)`, `Renderer: tour (2)`, `Renderer: artifacts (2)`, `Renderer: settings`, `Renderer: settings (2)`, `Renderer: settings (3)`, `Renderer: code`, `Renderer: tour (3)`, `Renderer: hooks`, `Renderer: artifacts (4)`, `Renderer: settings (4)`, `Renderer: lib`, `Renderer: hosting`, `Renderer: artifacts (6)`, `Renderer: hosting (2)`, `Renderer: preview`, `Renderer: tour (4)`, `Renderer: logs`, `Renderer: tour (5)`, `Renderer: chat (4)`, `Renderer: ui (5)`, `Renderer: chat (5)`, `Renderer: tour (6)`, `Renderer: ui (6)`, `Renderer: voice`, `Renderer: preview (2)`, `Renderer: tour (7)`, `Renderer: palette (2)`, `Renderer: tour (8)`, `Renderer: ui (7)`, `Renderer: chat (7)`, `Renderer: chat (8)`, `Renderer: ui (8)`, `Renderer: tour (9)`?**
  _High betweenness centrality (0.106) - this node is a cross-community bridge._
- **What connects `RFC-9728`, `RFC-8414`, `RFC-7591` to the rest of the system?**
  _14 weakly-connected nodes found - possible missing edges._
- **Should `Renderer: github` be split into smaller, more focused modules?**
  _Cohesion score 0.058805129809196124 - nodes in this community are weakly interconnected._
- **Why does `Button()` connect `Renderer: ui` to `Renderer: github`, `Renderer: setup`, `Renderer: agents`, `Renderer: dialog-classes.ts`, `Renderer: chat`, `Renderer: ui (2)`, `Renderer: chat (2)`, `Renderer: history (2)`, `Renderer: chat (3)`, `Renderer: ui (3)`, `Renderer: database`, `Renderer: ui (4)`, `Renderer: artifacts`, `Renderer: preview (5)`, `Renderer: connectors (2)`, `Renderer: artifacts (2)`, `Renderer: settings`, `Renderer: attachments`, `Renderer: settings (2)`, `Renderer: settings (3)`, `Renderer: motion`, `Renderer: hooks`, `Renderer: settings (4)`, `Renderer: lib`, `Renderer: hosting`, `Renderer: artifacts (6)`, `Renderer: hosting (2)`, `Renderer: preview`, `Renderer: logs`, `Renderer: history`, `Renderer: chat (4)`, `Renderer: ui (5)`, `Renderer: chat (5)`, `Renderer: tour (6)`, `Renderer: ui (6)`, `Renderer: voice`, `Renderer: admin`, `Renderer: preview (2)`, `Renderer: palette (2)`, `Renderer: chat (7)`, `Renderer: chat (8)`, `Renderer: ui (8)`, `Renderer: chat (9)`?**
  _High betweenness centrality (0.031) - this node is a cross-community bridge._
- **Should `Renderer: ui` be split into smaller, more focused modules?**
  _Cohesion score 0.05486918604651163 - nodes in this community are weakly interconnected._
- **Why does `getProject()` connect `Main: projects` to `Main: browser`, `Main: artifacts`, `Main: agents (3)`, `Main: preview`, `Main: motion`, `Main: preview (2)`, `Main: hosting (4)`, `Main: chats`, `Main: history`, `Main: github`, `Main: projects (2)`, `Main: hosting (2)`, `Main: browser (3)`, `Main: connectors (3)`, `Main: connectors (5)`, `Main: agents (11)`, `Main: github (2)`, `Main: terminal`, `Main: images`?**
  _High betweenness centrality (0.007) - this node is a cross-community bridge._
- **Should `Renderer: palette` be split into smaller, more focused modules?**
  _Cohesion score 0.046648007463681196 - nodes in this community are weakly interconnected._