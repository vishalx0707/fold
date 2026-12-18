const shapes = {
  'Tidal Loop': 'Follow a closed ring of radius 1.12 + 0.08 cos(3t), height 0.35 sin(2t). Twist a 0.73 by 0.34 elliptical section through 1.5 turns, with 156 fine ribs.',
  'Solar Bloom': 'Use a six-lobed ring with radius 1.18 + 0.16 cos(6t), height 0.18 sin(6t), a 0.33 by 0.22 section, three twists and 174 ribs.',
  Trefoil: 'Follow a trefoil knot, winding twice around with radius 1 + 0.43 cos(3t) and height 0.54 sin(3t). Give its circular tube radius 0.37 and 240 ribs.',
  Pinwheel: 'Use a ring of radius 1.05 with height 0.12 sin(3t). Twist a flat 0.86 by 0.18 section twice and add 64 broad ribs.',
  Slipstream: 'Sweep a 0.43 by 0.39 ellipse along (1.25 cos(t), 0.64 sin(2t), 0.49 sin(t)). Twist once and add 138 ribs.',
  'Night Orchid': 'Sweep a 0.54 by 0.15 ellipse along a five-lobed ring of radius 1.13 + 0.075 sin(5t) with height 0.22 cos(5t). Use 2.5 twists and 160 ribs.'
}
const studies = {
  collection: 'Center a cobalt blue glass pill and a matching circular bookmark button in a neutral grid room. Both activate the same action. Start at “Add to collection”. Write studio.sample before the animation. Toggle the saved flag locally, show “Updating” for 120 ms, then “Collected” or “Removed” with resetAfter={540}. Settle on “Remove” when saved, or “Add to collection” otherwise and update the bookmark icon. Prevent repeat clicks while pending. Restore the flag after reload and show “Try again” on failure.',
  interactions: 'Build a compact white settings panel with three rows for Stacks, Viewfinder and Pigment. Pair violet, orange and teal square icons with a title, a muted connection description and a right-aligned blue switch. Start on/off/on. Replace the description with “Disconnected” when off and persist each state locally.',
  report: 'Start with a centered “Render complete” pill with a sparkle and chevron. Toggle an animated disclosure card beneath it. Show Proof 07 and 2.4 s above four icon rows with right-aligned values for 14 visible layers, 128 passes, 2400 × 1600 resolution and sRGB. Rotate the chevron and keep hidden contents out of tab order.',
  format: 'Make an icon-labeled segmented switch for Raster and Vector. Slide the selected pill between choices. Animate the caption below from “PNG · 2,400 px” to “SVG” on selection. Expose the pressed state.',
  states: 'Arrange six compact status pills in two rows. Use Live, Syncing, Verified, Offline, Paused and Synced, each with its own circular icon and violet, blue, green, red, amber or gray tint. Fill the selected pill and stagger its letters by 24 ms. Only one is active at once.',
  brief: 'Build a dark split poster editor. Draw a grainy vermilion jazz poster with a saxophone, oversized cream headline and small event details on a 1200 × 1680 canvas. On the right, edit a 42-character title and multiline notes. Add swatch, lighting and type menus that redraw the poster immediately. Support copying the brief, saving locally with Ctrl/Cmd+Enter and exporting the poster as PNG. Show dirty and saved states.',
  pricing: 'Use a three-way sliding pill for Monthly, Quarterly and Yearly. Animate the price below to $15 per month, $42 per quarter or $144 per year. Show a small discount label of 7% for quarterly and 20% for yearly. Default to Monthly.',
  intake: 'Build a rounded project brief chat. Ask for the project type, deadline and name in sequence. Offer reply chips for the first two questions and allow a typed reply at every step. Append replies on the right, scroll the log to the latest message, ignore blanks, then show a summary and a local Save brief action. Include restart.',
  access: 'Place Guests, Editors and Owners tabs above a white permission panel with three labeled switches for reading notes, exporting files and managing a team. Start on Editors. Enable the first one, two or three permissions respectively by default. Keep changes independent by role and save them locally.',
  checklist: 'Create a white “Before you publish” card with four circular checks for crop, spelling, mobile layout and full-size backup. Animate a slim progress bar in 25% steps and update the numeric percentage. Persist changes locally and show Reset only at 100%.',
  edition: 'Make a compact three-step form for print title, edition size and paper stock. Show one labeled field, step count, previous and next arrows. Reject blank values and require a positive whole number for size. Preserve edits when stepping back. Show a final summary with a local save action, then reset.'
}
const glass = {
  tabs: 'Build a wide three-way pill with Dawn, Noon and Dusk. Start at Dawn. Slide a glass highlight under the active choice, support arrow keys and tint the room lighting to match.',
  slider: 'Use a large Brightness slider with a visible value, white thumb and filled track. Start at 85, range 30–130. Apply brightness as a percentage to the room alone as the user drags or presses arrow keys.',
  'slide-to-confirm': 'Build a 256 px pill track labeled “Slide to confirm” and a round arrow thumb. Capture the pointer, clamp travel and spring back on early release. At the end, show “Confirming” for 360 ms, then “Confirmed” for 1100 ms and reset. Provide keyboard confirmation. Dragging must never navigate.',
  button: 'Make a pill that toggles between “Add favorite” and “In favorites”. Animate a trailing star between outline and filled states. Expose aria-pressed and remember the choice locally.',
  switch: 'Pair a large iOS-style switch with “Night mode”. Slide the white thumb, change the track and toggle the room between warm and cool lighting. Clicking the label must also toggle it.',
  'action-button': 'Pair a “Try palette” capsule with a circular arrow. On activation show “Applying” for 550 ms, switch to the next room tint, show “Applied” for 1400 ms and reset. Guard against repeated clicks. No file downloads.',
  select: 'Place a small Light label above a glass combobox. Offer Dawn, Noon and Dusk. Mark the active option and update the selected text without tinting the room. Support arrows, Enter, Escape and click outside.',
  popover: 'Put a live color dot in an “Ink color” button. Open an anchored popover with the hex value and four selectable swatches in #315EEF, #F27144, #873FEF and #22A885. Highlight the current swatch. Copy hex writes the selected value and closes the panel.',
  badge: 'Build a mountain pass pill with a small overlapping badge on the top right. Toggle Day pass and Night pass, switching the badge from Sun to Moon and changing the tint together. Persist the choice locally.',
  checkbox: 'Stack independent large square checkboxes for Sun and Film grain. Start both checked. Animate the check marks and maintain independent checked states. Toggle the room lighting and grain accordingly.',
  'button-group': 'Make a single capsule containing minus, percentage and plus buttons separated by hairlines. Update the zoom value in 25% steps from 100% to 300%. Apply the scale to the room. Disable the buttons at their limits. Clicking the number resets zoom.',
  'dropdown-menu': 'Build a Download pill with a chevron and an anchored keyboard-accessible menu for PNG image and JPEG image. Only export the painted canvas after a format is selected. Close on Escape or outside click.',
  search: 'Build a rounded search field with magnifier, clear action and a scrollable list grouped into Components and Designs. Filter while typing, highlight the keyboard selection and open its detail view on Enter or click. Provide an empty state and Escape to dismiss.',
  menu: 'Open a View options menu with a Film grain checkbox and a nested Light submenu for Dawn, Noon and Dusk. Reflect the selected options and update the light tint. Open the submenu to the right on desktop and below on narrow screens. Implement keyboard focus and Escape.',
  accordion: 'Build three contiguous rounded disclosure rows labeled Sky, Peaks and Texture. Rotate trailing chevrons and animate the height to show color, layer and grain details. Allow keyboard toggling and keep expanded content scrollable.',
  input: 'Pair an editable print title with a circular clear button and a small preview below. Start at Northern light. Show an unsaved hint during editing. Enter trims and saves, Escape restores the previous value. Announce empty input errors and save feedback.',
  dialog: 'Open a Rename print dialog with a focused title field prefilled from the current print. Trap focus, support Enter to save, disable blank submissions, discard edits on Cancel or Escape and return focus to the trigger. Update the visible caption on save.',
  toast: 'Add a Sample a color button. Cycle through #315EEF, #F27144, #873FEF and #22A885. Replace the prior toast with the sampled hex and a working Copy action. Announce the result without moving focus.',
  'date-reel': 'Arrange month, day and year in three vertical snapping wheels. Fade and tilt rows away from a highlighted center band. Support touch dragging, scrolling and arrow keys. Clamp dates for leap years and shorter months. Display the selected date below.',
  sweep: 'Add a Change light button with a sun icon. Reveal the next time of day through a soft moving wipe originating near the button’s left edge. Keep controls stationary. Switch instantly when reduced motion is enabled or transitions are unsupported.'
}

const projects = {
  "interactions": "Connections",
  "report": "Inspect",
  "format": "Format",
  "states": "Signals",
  "brief": "Brief",
  "collection": "Action",
  "pricing": "Billing",
  "intake": "Chat",
  "access": "Access",
  "checklist": "Tasks",
  "edition": "Stack"
}
const files = {
  "button": "src/glass/glass-button.tsx",
  "action-button": "src/glass/glass-action-button.tsx",
  "tabs": "src/glass/glass-tabs.tsx",
  "badge": "src/glass/glass-badge.tsx",
  "slide-to-confirm": "src/glass/glass-slide-to-confirm.tsx",
  "slider": "src/glass/controls/RangeSlider.tsx",
  "switch": "src/glass/controls/Switch.tsx",
  "checkbox": "src/glass/controls/Checkbox.tsx",
  "select": "src/glass/glass-select.tsx",
  "button-group": "src/glass/glass-button-group.tsx",
  "dropdown-menu": "src/glass/glass-dropdown-menu.tsx",
  "popover": "src/glass/glass-popover.tsx",
  "menu": "src/glass/glass-menu.tsx",
  "search": "src/glass/glass-search.tsx",
  "input": "src/glass/glass-input.tsx",
  "dialog": "src/glass/glass-dialog.tsx",
  "accordion": "src/glass/glass-accordion.tsx",
  "toast": "src/glass/glass-toast.tsx",
  "date-reel": "src/glass/glass-date-reel.tsx",
  "sweep": "src/glass/glass-sweep.ts",
  "interactions": "src/Projects.jsx",
  "report": "src/Projects.jsx",
  "format": "src/Projects.jsx",
  "states": "src/Projects.jsx",
  "brief": "src/Brief.jsx",
  "collection": "src/Projects.jsx",
  "pricing": "src/Projects.jsx",
  "intake": "src/Projects.jsx",
  "access": "src/Projects.jsx",
  "checklist": "src/Projects.jsx",
  "edition": "src/Projects.jsx"
}
// Use the same source symbols and interactions that ship in Fold.
const checks = {
  symbiote: 'Tap twice during the spread, then tap once more to return to light. Confirm a white ring and visible icon on every moving frame, no leftover canvases, and an instant switch with reduced motion.',
  sculpture: 'Choose Silver, set the tint to zero and shuffle five times. Verify clear glass, five distinct other shapes, the same fixed room and palette, and a working PNG. Turn glass off and back on without losing the tint.',
  tabs: 'Choose Dusk with the keyboard, then tap Noon while the lens is traveling. Only Noon stays selected. Change lighting without rebuilding the room geometry.',
  brief: 'Start with Midnight Jazz, Vermilion, Spotlight and Grotesk. Change to Cobalt, After dark and Mono. Check the preview against the 1200 × 1680 download. Edit after saving and check that Save becomes available again.',
  slider: 'Drag to both endpoints and press an arrow key. At 30, the room dims but the label and thumb stay at full brightness. Reload for 85.',
  interactions: 'Enable Viewfinder, disable Stacks and reload. Viewfinder reads Camera roll, Stacks reads Disconnected, Pigment still reads Shared swatches.',
  'slide-to-confirm': 'Release slowly at 70% to reset. Cross 90% or make a fast forward flick from halfway to commit. End should confirm from the keyboard. Each attempt fires at most one action and never opens another tile.',
  states: 'Select Offline while Syncing is animating. Only Offline remains pressed, its letters enter once in order, and inactive labels keep their widths.',
  pricing: 'Go Monthly → Yearly → Quarterly → Monthly. Confirm $144 and 20% off, then $42 and 7% off, then $15 with the discount removed.',
  button: 'Activate twice using Space with a reload between presses. Confirm the label, filled star and stored studio.favorite value stay in sync.',
  switch: 'Tap the label, then press Space on the focused switch. Check Dusk when on and Dawn when off. Leave the application theme alone.',
  'action-button': 'Rapidly click the arrow and label. Expect one 550 ms action, one lighting change and no download. Confirm a second action works after reset.',
  access: 'Turn on Manage team for Editors. Switch to Guests, then Owners and back. Confirm the edit survives reload without affecting either other role.',
  select: 'Start on Dawn. Pick Noon, reopen, then cancel with Escape. Noon remains selected, focus returns to the trigger and the room stays neutral. Check the menu near the bottom of a phone viewport.',
  report: 'Open and close twice while the height animates. Confirm all four values fit and the collapsed section is inert.',
  popover: 'Choose #873FEF, copy, then reopen. Check the clipboard value, dot and selected swatch agree. Escape must dismiss without copying.',
  format: 'Choose Vector then Raster using the keyboard. Confirm exactly one pressed button and one caption after fast changes.',
  badge: 'Tap Day pass, reload and check Night pass and Moon. Tap again for Day pass and Sun. The badge must stay attached when the label changes width.',
  checkbox: 'Toggle Sun off, then Film grain off, then Sun back on. Verify independent checks and a lit room with no grain.',
  'button-group': 'Click plus eight times to reach 300%. Plus must disable. Click the percentage to return to 100% with minus disabled and the control itself unscaled.',
  'dropdown-menu': 'Opening and dismissing should create no file. Select JPEG once and confirm a single 1500 × 940 mountains.jpeg image, then test PNG.',
  intake: 'Choose A poster and No rush. Reject an empty title, submit a typed name and save. Restart clears the conversation and input without deleting the saved record.',
  search: 'Find Slider using the keyboard, verify one selection callback, then try an unmatched query. Escape dismisses the list. Wire onPick to the host router for native integration.',
  checklist: 'Check two items, reload and confirm 50%. Reach 100%, reset, then verify zero progress and no Reset control.',
  menu: 'Turn grain off and select Dusk in Light. Reopen and check the saved menu state during this session. At 390 px wide, the submenu must fit beneath its trigger.',
  collection: 'Click the bookmark and label in quick succession. Expect one change, then Remove. Reload and remove the item. Both the label and stored flag must reset.',
  accordion: 'Expand Peaks to reveal 7 layers, then Texture for Grain ±9 RGB. Toggle using Enter. The last row must remain reachable on small screens.',
  input: 'Type a draft and press Escape, clear and submit a blank, then save a padded title. Verify restoration, an error, and a trimmed studio.title respectively.',
  edition: 'Reject 0, -1 and 1.5 as sizes. Enter 1, change the title using Back, review the singular print summary and save. The next edition starts empty.',
  dialog: 'Enter a draft, cancel and reopen. The original title remains. Save a different title with Enter and check the caption updates and focus returns.',
  toast: 'Click five times. The fifth sample returns to blue. Ensure a single toast remains and Copy uses its current hex even after several rapid samples.',
  'date-reel': 'Start on 2027-01-08. Select February 29 in 2028, then change to 2027. The day clamps to 28 and the ISO readout matches the centered values.',
  sweep: 'Cycle Dawn → Noon → Dusk → Dawn. Check that only the light changes, the button stays fixed, and reduced motion still commits the final state.'
}

export function exportName(slug,title){
  return slug==='sculpture' ? (Object.hasOwn(shapes,title)?title:'Tidal Loop').toLowerCase().replaceAll(' ','-') : slug
}
export function componentPrompt(slug, title) {
  const name=exportName(slug,title)
  const repo='https://github.com/vishalx0707/fold'
  const shape=slug==='sculpture'
  const sym=slug==='symbiote'
  const demo=sym?'https://symbiote-omega.vercel.app/':'https://vishalkaithoju.com/fold/#designs/'+slug
  const reference=shape ? 'src/Sculpture.jsx' : sym ? 'static/symbiote/index.html' : files[slug]
  const dimensions=shape||slug==='brief'?440:380
  const instructions=[
    'Integrate Fold’s “'+title+'” into the current project. Reuse the working implementation and match its motion and layout. Keep the host navigation, theme and surrounding styles intact.',
    'Preview '+demo+'\nSource '+repo+'/blob/main/'+reference+'\nUse the exported file as the visual reference for this exact selection.',
    'Build a reference in a separate temporary directory with Node 22.13+ and npm. If Fold is already checked out, use that copy.\n\n```sh\ngit clone --depth 1 '+repo+'.git fold-source\ncd fold-source\nnpm ci\nnpm run export -- '+name+'\n```',
    'For a drop-in demo, copy exports/'+name+'.html to the host’s public/fold/ directory and use this markup. Adjust the base URL if necessary. The HTML contains the styles, font assets where needed and scripts. Serve it over HTTP(S).\n\n```html\n<iframe title="'+title+'" src="/fold/'+name+'.html" loading="lazy" style="display:block;width:100%;height:'+dimensions+'px;border:0;border-radius:16px" allow="clipboard-write"></iframe>\n```'
  ]
  if (sym) {
    instructions.push('For a site-wide theme switch, mount the button and module in the host document. An iframe changes only its own theme. Use symbiote("#theme") from https://github.com/vishalx0707/symbiote and style html[data-theme]. Keep the original canvas layers and their cleanup.',
      'Center one 64–76px circular button with a 2px outline and moon on white. On activation show the sun. Keep both the ring and icon white over a near-black disk above the black tendrils during spread, retreat and reversals. Restore dark strokes only after the light theme settles.')
  } else {
    let native
    if(shape) {
      const index=Object.keys(shapes).indexOf(title)
      native='Use src/art.js for the Three.js mesh, back-face pass, shader and software fallback. The matching model is '+title+'. '+(shapes[title]||shapes['Tidal Loop'])+'\n\n```jsx\n// Inside Shape, with its existing save handler\nreturn <Sculpture saved={saved} setSaved={save} initialShape={'+Math.max(0,index)+'} caption={()=>null}/>\n```'
    } else if(projects[slug]){
      native='Use '+projects[slug]+' from the projects table in src/Projects.jsx. Keep its hooks and event handlers from '+reference+'.\n\n```jsx\nconst index = projects.findIndex(row => row[2] === "'+slug+'")\nconst Component = projects[index][1]\nreturn <div className={"stage project" + index}><Room tall={[0,4,7,8,9,10].includes(index)}/><Component/></div>\n```'
    } else {
      native='Use the '+JSON.stringify(slug)+' case in Example in src/Prism.jsx. The control lives in '+reference+'. Keep its dependencies in src/glass/ including engine.ts and the fallback in static/glass-fallback.css.\n\n```jsx\nconst print = useLocal("title", "Northern light")\nconst id = catalog.findIndex(item => item.slug === "'+slug+'")\nreturn <Example id={id} print={print}'+(slug==='search'?' onPick={open}':'')+'/>\n```'
    }
    instructions.push('For native React integration, follow src/standalone.jsx. Keep the canvas-grid and piece wrappers, mount GlassToaster once and port the selected control with its dependencies. '+native,
      'Match static/studio.css, the Tailwind v4 utilities in src/tail.css and the Geist variable font. Scope styles to the component. For the backdrop, reuse src/Room.jsx or the sculpture renderer with src/room.js. Its vanishing point is at (50%, 36.5%), floor at 70.5%, with seeded grain and a diffuse contact shadow. Preserve the original lighting behavior.',
      shape?'Start rotating with glass on, #214fff and 32% tint. Keep the 0–100% tint slider, eight colors including Silver, solid mode, pointer drag, arrow keys, pause, bookmark, shuffle and 2400px PNG export. Pause offscreen and respect reduced motion.':(studies[slug]||glass[slug]))
  }
  instructions.push('Verify at 390px and desktop widths with pointer and keyboard. '+checks[slug],
    'Keep the license notices with the code. Report the files changed and which interactions you verified. If the source cannot be fetched, say so before substituting an approximation.')
  return instructions.join('\n\n')
}

// Keep the text available on insecure origins and when clipboard permission is denied.
function manualCopy(text) {
  const dialog = document.createElement('dialog')
  dialog.className = 'prompt-dialog'
  dialog.setAttribute('aria-label', 'Copy prompt')
  dialog.innerHTML = '<form method="dialog"><strong>Select and copy the prompt</strong><button type="submit">Close</button></form><textarea aria-label="Agent prompt" readonly></textarea>'
  const field = dialog.querySelector('textarea')
  field.value = text
  document.body.append(dialog)
  dialog.addEventListener('close', () => dialog.remove(), {once:true})
  dialog.showModal()
  field.focus()
  field.select()
}

const timers = new WeakMap()
export async function copyPrompt(button, text) {
  const label = button.querySelector('[role=status]')
  clearTimeout(timers.get(button))
  label.textContent = 'Copy prompt'
  try {
    await navigator.clipboard.writeText(text)
    label.textContent = 'Copied'
    timers.set(button, setTimeout(() => { label.textContent = 'Copy prompt' }, 1800))
  } catch {
    manualCopy(text)
  }
}
