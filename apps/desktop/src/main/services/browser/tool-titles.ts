// What each of Forge's tools (forge-browser) is called in chat, in plain words. Kept apart
// from tool-list.ts so step labels (Claude, Codex) can use them without loading the tools.

export const TOOL_TITLES: Record<string, string> = {
  run_server: 'Started the app',
  browser_snapshot: 'Read the preview',
  browser_take_screenshot: 'Looked at the preview',
  browser_click: 'Clicked in the preview',
  browser_type: 'Typed in the preview',
  browser_fill_form: 'Filled in a form in the preview',
  browser_select_option: 'Picked an option in the preview',
  browser_hover: 'Hovered in the preview',
  browser_drag: 'Dragged in the preview',
  browser_press_key: 'Pressed a key in the preview',
  browser_scroll: 'Scrolled the preview',
  browser_file_upload: 'Uploaded files in the preview',
  browser_wait_for: 'Waited in the preview',
  browser_handle_dialog: 'Answered a dialog in the preview',
  browser_navigate: 'Opened a page in the preview',
  browser_navigate_back: 'Went back in the preview',
  browser_tabs: 'Used the preview\u2019s tabs',
  browser_resize: 'Changed the preview size',
  make_image: 'Made a picture',
  github_pull: 'Got the latest from GitHub',
  github_push: 'Sent the changes to GitHub',
  github_open_review: 'Opened a review on GitHub',
  browser_console_messages: 'Checked the preview for errors',
  browser_network_requests: 'Checked the preview\u2019s requests'
}
