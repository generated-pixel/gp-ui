import { DocApiProperty } from '../../shared/doc-api-table';

export interface ComponentDocDefinition {
  slug: string;
  name: string;
  category: string;
  icon: string;
  description: string;
  importStatement: string;
  exampleCode: string;
  properties: DocApiProperty[];
  events?: DocApiProperty[];
}

const baseComponentProperties: DocApiProperty[] = [
  {
    name: 'id',
    type: 'input<string>',
    default: "UniqueId.generate('gp_')",
    description: 'Unique element identifier signal attached to the component host.'
  },
  {
    name: 'inputId',
    type: 'input<string>',
    default: "UniqueId.generate('gp_input_')",
    description: 'Unique input identifier for native form controls, labels, and ARIA associations.'
  },
  {
    name: 'styleClass',
    type: 'input<string>',
    default: "''",
    description: 'Custom CSS class names signal applied to the component host.'
  },
  {
    name: 'style',
    type: 'input<{ [klass: string]: any } | null>',
    default: 'null',
    description: 'Custom inline styling signal applied to the root element.'
  },
  {
    name: 'ariaLabel',
    type: 'input<string>',
    default: "''",
    description: 'Accessible label signal used for screen readers.'
  },
  {
    name: 'ariaLabelledBy',
    type: 'input<string>',
    default: "''",
    description: 'Accessible labelledby ID for screen readers.'
  },
  {
    name: 'ariaDescribedBy',
    type: 'input<string>',
    default: "''",
    description: 'Accessible describedby ID for screen readers.'
  },
  {
    name: 'disabled',
    type: 'input<boolean>',
    default: 'false',
    description: 'Signal disabling interactive behavior and user input.'
  }
];

const editableBaseProperties: DocApiProperty[] = [
  {
    name: 'value',
    type: 'input<any> / model<any>',
    default: 'null',
    description: 'Current value signal bound to the control.'
  },
  {
    name: 'name',
    type: 'input<string>',
    default: "''",
    description: 'Form field name signal used by surrounding form APIs.'
  },
  {
    name: 'placeholder',
    type: 'input<string>',
    default: "''",
    description: 'Placeholder text signal shown when the field is empty.'
  },
  {
    name: 'required',
    type: 'input<boolean>',
    default: 'false',
    description: 'Signal marking the field as required.'
  },
  {
    name: 'readonly',
    type: 'input<boolean>',
    default: 'false',
    description: 'Signal making the control read-only.'
  },
  {
    name: 'invalid',
    type: 'input<boolean>',
    default: 'false',
    description: 'Signal overriding the component validation state when set to true.'
  },
  {
    name: 'validators',
    type: 'input<GpValidatorFn<T>[]>',
    default: '[]',
    description: 'Validator functions applied to the field value.'
  },
  {
    name: 'validateOn',
    type: "input<('change' | 'blur')[]>",
    default: "['change', 'blur']",
    description: 'Triggers when the control validates during user interactions.'
  },
  {
    name: 'errorMessage',
    type: 'input<string>',
    default: "''",
    description: 'Custom validation message signal used when validation fails.'
  },
  {
    name: 'helperText',
    type: 'input<string>',
    default: "''",
    description: 'Additional helper context displayed below the field.'
  },
  {
    name: 'valueEffect',
    type: 'input<GpValueEffectFn<T>>',
    default: 'undefined',
    description: 'Optional effect callback executed when the value updates.'
  }
];

const editableBaseEvents: DocApiProperty[] = [
  {
    name: 'valueChange',
    type: 'output<T>()',
    description: 'Emitted whenever the field value changes via two-way signal binding.'
  },
  {
    name: 'onValidate',
    type: 'output<GpValidationState<T>>()',
    description: 'Emitted after validation completes with the current validation state.'
  },
  {
    name: 'onValid',
    type: 'output<T>()',
    description: 'Emitted when the field passes validation.'
  },
  {
    name: 'onInvalid',
    type: 'output<GpValidationError[]>()',
    description: 'Emitted when validation fails and includes the error list.'
  },
  {
    name: 'onEffectComplete',
    type: 'output<{ value: T; error?: any }>()',
    description: 'Emitted after any value effect completes.'
  }
];

const buttonBaseProperties: DocApiProperty[] = [
  { name: 'label', type: 'input<string>', default: "''", description: 'Button text label signal.' },
  { name: 'icon', type: 'input<string>', default: "''", description: 'Icon name signal rendered on the button.' },
  {
    name: 'iconPos',
    type: "input<'left' | 'right' | 'top' | 'bottom'>",
    default: "'left'",
    description: 'Position of the icon relative to the label.'
  },
  {
    name: 'variant',
    type: "input<'filled' | 'solid' | 'outlined' | 'text' | 'link'>",
    default: "'filled'",
    description: 'Visual button variant style signal.'
  },
  {
    name: 'severity',
    type: "input<'primary' | 'secondary' | 'success' | 'info' | 'warning' | 'danger' | 'contrast'>",
    default: "'primary'",
    description: 'Semantic color severity accent.'
  },
  { name: 'size', type: "input<'sm' | 'md' | 'lg'>", default: "'md'", description: 'Size scale of the button.' },
  { name: 'rounded', type: 'input<boolean>', default: 'false', description: 'Fully rounded pill border radius flag.' },
  { name: 'raised', type: 'input<boolean>', default: 'false', description: 'Elevated box shadow styling flag.' },
  {
    name: 'outlined',
    type: 'input<boolean>',
    default: 'false',
    description: 'Outlined border styling shorthand flag.'
  },
  { name: 'text', type: 'input<boolean>', default: 'false', description: 'Text-only button styling shorthand flag.' },
  { name: 'link', type: 'input<boolean>', default: 'false', description: 'Link styling shorthand flag.' },
  { name: 'plain', type: 'input<boolean>', default: 'false', description: 'Plain text styling shorthand flag.' },
  { name: 'fluid', type: 'input<boolean>', default: 'false', description: 'Full 100% width button layout flag.' },
  {
    name: 'iconOnly',
    type: 'input<boolean>',
    default: 'false',
    description: 'Optimizes sizing for icon-only buttons.'
  },
  {
    name: 'loading',
    type: 'input<boolean>',
    default: 'false',
    description: 'Displays an animated spinner indicator and disables clicking.'
  },
  {
    name: 'loadingIcon',
    type: 'input<string>',
    default: "'spinner'",
    description: 'Icon name used for the loading indicator.'
  },
  {
    name: 'badge',
    type: 'input<string>',
    default: "''",
    description: 'Badge counter or tag text rendered on the button.'
  },
  {
    name: 'badgeSeverity',
    type: 'input<GpButtonSeverity>',
    default: "'danger'",
    description: 'Severity color of the badge indicator.'
  },
  {
    name: 'type',
    type: "input<'button' | 'submit' | 'reset'>",
    default: "'button'",
    description: 'Native HTML button type attribute.'
  },
  { name: 'autofocus', type: 'input<boolean>', default: 'false', description: 'Auto-focuses the button on render.' },
  {
    name: 'tabindex',
    type: 'input<number | undefined>',
    default: 'undefined',
    description: 'HTML tabindex attribute.'
  },
  { name: 'ariaHasPopup', type: 'input<string | null>', default: 'null', description: 'ARIA haspopup attribute.' },
  {
    name: 'ariaExpanded',
    type: 'input<boolean | null>',
    default: 'null',
    description: 'ARIA expanded state attribute.'
  }
];

const buttonBaseEvents: DocApiProperty[] = [
  { name: 'onClickEvent', type: 'output<MouseEvent>()', description: 'Emitted on click interaction.' },
  { name: 'onFocusEvent', type: 'output<FocusEvent>()', description: 'Emitted when button receives focus.' },
  { name: 'onBlurEvent', type: 'output<FocusEvent>()', description: 'Emitted when button loses focus.' },
  { name: 'onKeyDownEvent', type: 'output<KeyboardEvent>()', description: 'Emitted on keydown event.' },
  { name: 'onKeyUpEvent', type: 'output<KeyboardEvent>()', description: 'Emitted on keyup event.' },
  { name: 'onMouseEnterEvent', type: 'output<MouseEvent>()', description: 'Emitted on mouse enter.' },
  { name: 'onMouseLeaveEvent', type: 'output<MouseEvent>()', description: 'Emitted on mouse leave.' },
  { name: 'onDoubleClickEvent', type: 'output<MouseEvent>()', description: 'Emitted on double click.' }
];

const inputBaseProperties: DocApiProperty[] = [
  { name: 'size', type: "input<'sm' | 'md' | 'lg'>", default: "'md'", description: 'Size scale of the input.' },
  {
    name: 'variant',
    type: "input<'outlined' | 'filled'>",
    default: "'outlined'",
    description: 'Visual appearance variant.'
  },
  {
    name: 'clearable',
    type: 'input<boolean>',
    default: 'false',
    description: 'Displays a clear button when text is present.'
  },
  { name: 'autofocus', type: 'input<boolean>', default: 'false', description: 'Auto-focuses the input on render.' },
  { name: 'tabindex', type: 'input<number | undefined>', default: 'undefined', description: 'Tab index attribute.' },
  {
    name: 'maxlength',
    type: 'input<number | undefined>',
    default: 'undefined',
    description: 'Maximum character limit allowed.'
  },
  {
    name: 'minlength',
    type: 'input<number | undefined>',
    default: 'undefined',
    description: 'Minimum character limit required.'
  },
  { name: 'autocomplete', type: 'input<string>', default: "'off'", description: 'Browser autocomplete attribute.' },
  {
    name: 'iconLeft',
    type: 'input<string>',
    default: "''",
    description: 'Icon displayed on the left side of the input.'
  },
  {
    name: 'iconRight',
    type: 'input<string>',
    default: "''",
    description: 'Icon displayed on the right side of the input.'
  },
  { name: 'fluid', type: 'input<boolean>', default: 'false', description: 'Full 100% width input layout flag.' }
];

const inputBaseEvents: DocApiProperty[] = [
  { name: 'onInputEvent', type: 'output<Event>()', description: 'Emitted whenever user enters input.' },
  { name: 'onFocusEvent', type: 'output<FocusEvent>()', description: 'Emitted when input receives focus.' },
  { name: 'onBlurEvent', type: 'output<FocusEvent>()', description: 'Emitted when input loses focus.' },
  { name: 'onKeyDownEvent', type: 'output<KeyboardEvent>()', description: 'Emitted on keydown.' },
  { name: 'onKeyUpEvent', type: 'output<KeyboardEvent>()', description: 'Emitted on keyup.' },
  { name: 'onClearEvent', type: 'output<void>()', description: 'Emitted when user clears the input.' },
  { name: 'onChangeEvent', type: 'output<Event>()', description: 'Emitted on native change event.' }
];

const checkableBaseProperties: DocApiProperty[] = [
  {
    name: 'binary',
    type: 'input<boolean>',
    default: 'true',
    description: 'Whether the value is a boolean true/false or matches bound option value.'
  },
  {
    name: 'size',
    type: "input<'sm' | 'md' | 'lg'>",
    default: "'md'",
    description: 'Size scale of the checkable control.'
  },
  {
    name: 'severity',
    type: "input<'primary' | 'secondary' | 'success' | 'info' | 'warning' | 'danger'>",
    default: "'primary'",
    description: 'Semantic color accent when checked.'
  },
  { name: 'autofocus', type: 'input<boolean>', default: 'false', description: 'Auto-focuses the control on render.' },
  { name: 'tabindex', type: 'input<number | undefined>', default: 'undefined', description: 'HTML tabindex attribute.' }
];

const checkableBaseEvents: DocApiProperty[] = [
  {
    name: 'onChange',
    type: 'output<{ checked: boolean; originalEvent: Event }>()',
    description: 'Emitted when checked state toggles.'
  },
  {
    name: 'onClickEvent',
    type: 'output<Event>()',
    description: 'Emitted on click or keyboard Space/Enter activation.'
  },
  { name: 'onFocusEvent', type: 'output<FocusEvent>()', description: 'Emitted when control receives focus.' },
  { name: 'onBlurEvent', type: 'output<FocusEvent>()', description: 'Emitted when control loses focus.' },
  { name: 'onKeyDownEvent', type: 'output<KeyboardEvent>()', description: 'Emitted on keydown.' }
];

const selectBaseProperties: DocApiProperty[] = [
  {
    name: 'options',
    type: 'input<(GpSelectItem | any)[]>',
    default: '[]',
    description: 'Array of selectable option objects or primitive values.'
  },
  {
    name: 'optionLabel',
    type: 'input<string>',
    default: "'label'",
    description: 'Property name to display as the option label.'
  },
  {
    name: 'optionValue',
    type: 'input<string>',
    default: "'value'",
    description: 'Property name to extract as the option value.'
  },
  {
    name: 'optionDisabled',
    type: 'input<string>',
    default: "'disabled'",
    description: 'Property name determining if an option is disabled.'
  },
  {
    name: 'filter',
    type: 'input<boolean>',
    default: 'false',
    description: 'Enables an inline search filter inside the overlay dropdown.'
  },
  {
    name: 'filterPlaceholder',
    type: 'input<string>',
    default: "'Search...'",
    description: 'Placeholder text for the search filter input.'
  },
  {
    name: 'emptyFilterMessage',
    type: 'input<string>',
    default: "'No results found'",
    description: 'Text displayed when filtering yields no matches.'
  },
  {
    name: 'showClear',
    type: 'input<boolean>',
    default: 'false',
    description: 'Displays a clear button to reset the selected value.'
  },
  {
    name: 'size',
    type: "input<'sm' | 'md' | 'lg'>",
    default: "'md'",
    description: 'Size scale of the select control.'
  },
  {
    name: 'variant',
    type: "input<'outlined' | 'filled'>",
    default: "'outlined'",
    description: 'Visual appearance variant.'
  },
  { name: 'fluid', type: 'input<boolean>', default: 'false', description: 'Full 100% width select layout flag.' },
  {
    name: 'autofocus',
    type: 'input<boolean>',
    default: 'false',
    description: 'Auto-focuses the select control on render.'
  },
  {
    name: 'tabindex',
    type: 'input<number | undefined>',
    default: 'undefined',
    description: 'HTML tabindex attribute.'
  },
  {
    name: 'appendTo',
    type: 'input<GpAppendToTarget>',
    default: "'body'",
    description: 'Target element where the dropdown overlay is attached.'
  }
];

const selectBaseEvents: DocApiProperty[] = [
  {
    name: 'onChange',
    type: 'output<{ value: any; originalEvent?: Event }>()',
    description: 'Emitted when the selected value changes.'
  },
  {
    name: 'onFilter',
    type: 'output<{ query: string }>()',
    description: 'Emitted when user types in the filter search box.'
  },
  { name: 'onOpen', type: 'output<void>()', description: 'Emitted when the dropdown overlay opens.' },
  { name: 'onClose', type: 'output<void>()', description: 'Emitted when the dropdown overlay closes.' },
  { name: 'onClear', type: 'output<void>()', description: 'Emitted when the clear button is clicked.' },
  { name: 'onFocusEvent', type: 'output<FocusEvent>()', description: 'Emitted when control receives focus.' },
  { name: 'onBlurEvent', type: 'output<FocusEvent>()', description: 'Emitted when control loses focus.' }
];

const dateBaseProperties: DocApiProperty[] = [
  {
    name: 'appendTo',
    type: 'input<GpAppendToTarget>',
    default: "'body'",
    description: 'Target element where calendar overlay is attached.'
  },
  {
    name: 'dateFormat',
    type: 'input<string>',
    default: "'mm/dd/yy'",
    description: 'Date format string for parsing and display.'
  },
  { name: 'icon', type: 'input<string>', default: "'calendar'", description: 'Calendar trigger icon name.' },
  {
    name: 'inline',
    type: 'input<boolean>',
    default: 'false',
    description: 'Renders the calendar directly in the page without an overlay.'
  }
];

const menuBaseProperties: DocApiProperty[] = [
  { name: 'model', type: 'input<T[]>', default: '[]', description: 'Array of hierarchical or flat menu items.' },
  {
    name: 'popup',
    type: 'input<boolean>',
    default: 'false',
    description: 'Whether the menu opens as an anchored popup overlay.'
  },
  {
    name: 'autoZIndex',
    type: 'input<boolean>',
    default: 'true',
    description: 'Automatically manage elevation z-index layer.'
  },
  {
    name: 'baseZIndex',
    type: 'input<number>',
    default: '1100',
    description: 'Base z-index elevation value for popup overlays.'
  },
  {
    name: 'appendTo',
    type: 'input<GpAppendToTarget>',
    default: "'body'",
    description: 'Target element where popup overlay is attached.'
  }
];

const menuBaseEvents: DocApiProperty[] = [
  {
    name: 'onItemClickEvent',
    type: 'output<{ originalEvent: Event; item: T }>()',
    description: 'Emitted when any menu item is clicked.'
  },
  { name: 'onShow', type: 'output<void>()', description: 'Emitted when popup overlay opens.' },
  { name: 'onHide', type: 'output<void>()', description: 'Emitted when popup overlay closes.' }
];

const overlayBaseProperties: DocApiProperty[] = [
  {
    name: 'header',
    type: 'input<string>',
    default: "''",
    description: 'Title header text rendered in the overlay header.'
  },
  {
    name: 'modal',
    type: 'input<boolean>',
    default: 'true',
    description: 'Dims and blocks background interaction when open.'
  },
  {
    name: 'closable',
    type: 'input<boolean>',
    default: 'true',
    description: 'Shows an interactive close button in the header.'
  },
  {
    name: 'closeOnEscape',
    type: 'input<boolean>',
    default: 'true',
    description: 'Closes the overlay when user presses the Escape key.'
  },
  {
    name: 'dismissableMask',
    type: 'input<boolean>',
    default: 'false',
    description: 'Closes overlay when clicking the backdrop mask.'
  },
  {
    name: 'visible',
    type: 'model<boolean>',
    default: 'false',
    description: 'Two-way bound signal controlling overlay visibility [(visible)].'
  },
  {
    name: 'appendTo',
    type: 'input<GpAppendToTarget>',
    default: "'body'",
    description: 'Target element where overlay is attached.'
  }
];

const overlayBaseEvents: DocApiProperty[] = [
  {
    name: 'visibleChange',
    type: 'output<boolean>()',
    description: 'Emitted on visibility change for two-way binding.'
  },
  { name: 'onShow', type: 'output<void>()', description: 'Emitted when overlay opens.' },
  { name: 'onHide', type: 'output<void>()', description: 'Emitted when overlay closes.' }
];

const panelBaseProperties: DocApiProperty[] = [
  { name: 'header', type: 'input<string>', default: "''", description: 'Header title text.' },
  { name: 'subheader', type: 'input<string>', default: "''", description: 'Subtitle description text.' },
  {
    name: 'toggleable',
    type: 'input<boolean>',
    default: 'false',
    description: 'Allows collapsing/expanding the panel content.'
  }
];

const panelBaseEvents: DocApiProperty[] = [
  { name: 'onToggle', type: 'output<{ collapsed: boolean }>()', description: 'Emitted when panel toggles.' },
  { name: 'onExpand', type: 'output<void>()', description: 'Emitted when panel expands.' },
  { name: 'onCollapse', type: 'output<void>()', description: 'Emitted when panel collapses.' }
];

const feedbackBaseProperties: DocApiProperty[] = [
  {
    name: 'severity',
    type: "input<'info' | 'success' | 'warning' | 'danger' | 'secondary' | 'contrast'>",
    default: "'info'",
    description: 'Semantic color severity accent.'
  },
  {
    name: 'size',
    type: "input<'sm' | 'md' | 'lg'>",
    default: "'md'",
    description: 'Size scale of the feedback component.'
  },
  {
    name: 'icon',
    type: 'input<string>',
    default: "''",
    description: 'Custom icon name displayed in the feedback component.'
  },
  {
    name: 'value',
    type: 'input<string | number | undefined>',
    default: 'undefined',
    description: 'Value or label text rendered in the feedback element.'
  },
  {
    name: 'closable',
    type: 'input<boolean>',
    default: 'false',
    description: 'Whether the feedback element can be dismissed.'
  }
];

const feedbackBaseEvents: DocApiProperty[] = [
  { name: 'onClose', type: 'output<void>()', description: 'Emitted when the feedback element is dismissed.' }
];

const buttonDocSlugs = new Set<string>(['button', 'split-button', 'speed-dial', 'toggle-button']);
const inputDocSlugs = new Set<string>([
  'input-text',
  'textarea',
  'password',
  'input-number',
  'input-mask',
  'autocomplete'
]);
const checkableDocSlugs = new Set<string>(['checkbox', 'radio-button', 'switch']);
const selectDocSlugs = new Set<string>(['select', 'multi-select', 'listbox', 'cascade-select', 'tree-select']);
const dateDocSlugs = new Set<string>(['date-picker', 'date-range-picker', 'time-picker']);
const menuDocSlugs = new Set<string>([
  'menu',
  'menubar',
  'context-menu',
  'tiered-menu',
  'mega-menu',
  'panel-menu',
  'dock',
  'breadcrumb'
]);
const overlayDocSlugs = new Set<string>([
  'dialog',
  'drawer',
  'confirm-dialog',
  'popover',
  'bottom-sheet',
  'command-palette',
  'block-ui'
]);
const panelDocSlugs = new Set<string>(['panel', 'card', 'fieldset', 'accordion']);
const feedbackDocSlugs = new Set<string>([
  'badge',
  'tag',
  'message',
  'toast',
  'skeleton',
  'progress-bar',
  'progress-spinner',
  'announcement-bar'
]);

const editableDocSlugs = new Set<string>([
  'input-text',
  'textarea',
  'password',
  'input-number',
  'checkbox',
  'radio-button',
  'switch',
  'slider',
  'rating',
  'color-picker',
  'input-mask',
  'select',
  'multi-select',
  'listbox',
  'autocomplete',
  'cascade-select',
  'tree-select',
  'date-picker',
  'time-picker',
  'file-upload',
  'table'
]);

function withInheritedApi(doc: ComponentDocDefinition): ComponentDocDefinition {
  const isEditable = editableDocSlugs.has(doc.slug);
  const isButton = buttonDocSlugs.has(doc.slug);
  const isInput = inputDocSlugs.has(doc.slug);
  const isCheckable = checkableDocSlugs.has(doc.slug);
  const isSelect = selectDocSlugs.has(doc.slug);
  const isDate = dateDocSlugs.has(doc.slug);
  const isMenu = menuDocSlugs.has(doc.slug);
  const isOverlay = overlayDocSlugs.has(doc.slug);
  const isPanel = panelDocSlugs.has(doc.slug);
  const isFeedback = feedbackDocSlugs.has(doc.slug);

  const extraProps: DocApiProperty[] = [];
  const extraEvents: DocApiProperty[] = [];

  if (isEditable) {
    extraProps.push(...editableBaseProperties);
    extraEvents.push(...editableBaseEvents);
  }
  if (isButton) {
    extraProps.push(...buttonBaseProperties);
    extraEvents.push(...buttonBaseEvents);
  }
  if (isInput) {
    extraProps.push(...inputBaseProperties);
    extraEvents.push(...inputBaseEvents);
  }
  if (isCheckable) {
    extraProps.push(...checkableBaseProperties);
    extraEvents.push(...checkableBaseEvents);
  }
  if (isSelect) {
    extraProps.push(...selectBaseProperties);
    extraEvents.push(...selectBaseEvents);
  }
  if (isDate) {
    extraProps.push(...dateBaseProperties);
  }
  if (isMenu) {
    extraProps.push(...menuBaseProperties);
    extraEvents.push(...menuBaseEvents);
  }
  if (isOverlay) {
    extraProps.push(...overlayBaseProperties);
    extraEvents.push(...overlayBaseEvents);
  }
  if (isPanel) {
    extraProps.push(...panelBaseProperties);
    extraEvents.push(...panelBaseEvents);
  }
  if (isFeedback) {
    extraProps.push(...feedbackBaseProperties);
    extraEvents.push(...feedbackBaseEvents);
  }

  // Deduplicate properties by name (component-specific overrides inherited base)
  const allProps = [...doc.properties, ...extraProps, ...baseComponentProperties];
  const uniqueProps: DocApiProperty[] = [];
  const seenProps = new Set<string>();
  for (const p of allProps) {
    if (!seenProps.has(p.name)) {
      seenProps.add(p.name);
      uniqueProps.push(p);
    }
  }

  const allEvents = [...(doc.events ?? []), ...extraEvents];
  const uniqueEvents: DocApiProperty[] = [];
  const seenEvents = new Set<string>();
  for (const e of allEvents) {
    if (!seenEvents.has(e.name)) {
      seenEvents.add(e.name);
      uniqueEvents.push(e);
    }
  }

  return {
    ...doc,
    properties: uniqueProps,
    events: uniqueEvents
  };
}

export const componentDocs: ComponentDocDefinition[] = [
  {
    slug: 'button',
    name: 'Button',
    category: 'Components',
    icon: 'check',
    description: 'Interactive actions with semantic severity, visual variants, and icon support.',
    importStatement: "import { GpButton } from '@generatedpixel/gp-ui';",
    exampleCode:
      '<gp-button label="Primary" severity="primary" />\n<gp-button label="Outlined" variant="outlined" severity="secondary" />',
    properties: [
      { name: 'label', type: 'string', default: "''", description: 'Text label displayed on the button.' },
      {
        name: 'severity',
        type: "'primary' | 'secondary' | 'success' | 'info' | 'warning' | 'danger' | 'contrast'",
        default: "'primary'",
        description: 'Semantic color treatment.'
      },
      {
        name: 'variant',
        type: "'filled' | 'outlined' | 'text' | 'tonal' | 'elevated' | 'link'",
        default: "'filled'",
        description: 'Visual style for the button.'
      },
      { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Button size.' },
      { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables user interaction.' },
      {
        name: 'loading',
        type: 'boolean',
        default: 'false',
        description: 'Displays a loading indicator and blocks clicks.'
      }
    ],
    events: [{ name: 'onClickEvent', type: 'output<MouseEvent>()', description: 'Emitted when the button is clicked.' }]
  },
  {
    slug: 'split-button',
    name: 'Split Button',
    category: 'Components',
    icon: 'check',
    description: 'A primary action paired with a contextual menu.',
    importStatement: "import { GpSplitButton } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-split-button label="Save Document" icon="check" [model]="menuItems" severity="primary" />',
    properties: [
      { name: 'label', type: 'string', default: "''", description: 'Main action label.' },
      { name: 'icon', type: 'string', default: "''", description: 'Primary icon on the main button.' },
      {
        name: 'severity',
        type: "'primary' | 'secondary' | 'success' | 'info' | 'warning' | 'danger' | 'contrast'",
        default: "'primary'",
        description: 'Theme severity.'
      },
      { name: 'model', type: 'GpMenuItem[]', default: '[]', description: 'Menu items for the dropdown action list.' }
    ]
  },
  {
    slug: 'speed-dial',
    name: 'Speed Dial',
    category: 'Components',
    icon: 'check',
    description: 'Floating action menu for quick secondary actions.',
    importStatement: "import { GpSpeedDial } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-speed-dial [model]="quickActions" direction="up" />',
    properties: [
      { name: 'model', type: 'GpMenuItem[]', default: '[]', description: 'Items displayed in the floating menu.' },
      {
        name: 'direction',
        type: "'up' | 'down' | 'left' | 'right'",
        default: "'up'",
        description: 'Expansion direction of the floating actions.'
      }
    ]
  },
  {
    slug: 'button-group',
    name: 'Button Group',
    category: 'Components',
    icon: 'layer-group',
    description: 'Grouped button controls for related actions and toggle-like sets.',
    importStatement: "import { GpButtonGroup } from '@generatedpixel/gp-ui';",
    exampleCode: `<gp-button-group>
  <gp-button label="One" severity="primary" />
  <gp-button label="Two" variant="outlined" severity="secondary" />
</gp-button-group>`,
    properties: [
      {
        name: 'orientation',
        type: "'horizontal' | 'vertical'",
        default: "'horizontal'",
        description: 'Layout orientation of the grouped buttons.'
      }
    ]
  },
  {
    slug: 'toggle-button',
    name: 'Toggle Button',
    category: 'Components',
    icon: 'toggle-on',
    description: 'Two-state button control for enable, disable, or toggled actions.',
    importStatement: "import { GpToggleButton } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-toggle-button label="Bold" [value]="true" />',
    properties: [
      { name: 'label', type: 'string', default: "''", description: 'Text shown for the toggle control.' },
      { name: 'value', type: 'boolean', default: 'false', description: 'Current toggle state.' }
    ]
  },
  {
    slug: 'paginator',
    name: 'Paginator',
    category: 'Data Presentation',
    icon: 'bars',
    description: 'Pagination control for navigating through large collections of content.',
    importStatement: "import { GpPaginator } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-paginator [totalRecords]="200" [rows]="10" />',
    properties: [
      { name: 'totalRecords', type: 'number', default: '0', description: 'Total number of items available.' },
      { name: 'rows', type: 'number', default: '0', description: 'Number of rows per page.' },
      { name: 'first', type: 'number', default: '0', description: 'Index of the first visible record.' }
    ]
  },
  {
    slug: 'column',
    name: 'Column',
    category: 'Data Presentation',
    icon: 'table',
    description: 'Table column definition used by data tables and grid layouts.',
    importStatement: "import { GpColumn } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-column field="name" header="Name" />',
    properties: [
      {
        name: 'sortable',
        type: 'input<boolean>',
        default: 'false',
        description: 'Enables interactive click-to-sort column ordering.'
      },
      {
        name: 'sortBy',
        type: 'input<(row: any) => string | number | boolean | Date | null | undefined>',
        default: 'undefined',
        description: 'Optional custom value extractor for sorting complex or formatted cell values.'
      },
      {
        name: 'filterable',
        type: 'input<boolean>',
        default: 'false',
        description: 'Renders a per-column filter input inside the table header filter row.'
      },
      {
        name: 'filterMatchMode',
        type: 'input<string>',
        default: "'contains'",
        description: 'Comparison matching mode (contains, startsWith, endsWith, equals, gt, lt).'
      },
      {
        name: 'filterPlaceholder',
        type: 'input<string>',
        default: "'Filter...'",
        description: 'Placeholder text for the per-column filter input.'
      },
      {
        name: 'width',
        type: 'input<string>',
        default: "''",
        description: 'Explicit CSS column width (e.g. 200px or 25%).'
      },
      {
        name: 'sizeMode',
        type: "input<'auto' | 'compact' | 'fit' | 'fill' | 'fixed'>",
        default: "'auto'",
        description: "Content sizing strategy: 'compact' shrinks checkboxes/switches/icons, 'fit' measures content, 'fill' absorbs remaining width."
      },
      {
        name: 'minWidth',
        type: 'input<string>',
        default: "''",
        description: 'Minimum column width constraint (e.g. 52px) during auto-sizing and manual resizing.'
      },
      {
        name: 'maxWidth',
        type: 'input<string>',
        default: "''",
        description: 'Maximum column width constraint (e.g. 420px) during auto-sizing and manual resizing.'
      },
      {
        name: 'frozen',
        type: 'input<boolean>',
        default: 'false',
        description: 'Pins this column to the left side during horizontal scrolling.'
      },
      {
        name: 'align',
        type: "input<'left' | 'center' | 'right'>",
        default: "'left'",
        description: 'Text and cell content horizontal alignment.'
      },
      { name: 'field', type: 'string', default: "''", description: 'Data key used for the column value.' },
      { name: 'header', type: 'string', default: "''", description: 'Header label displayed for the column.' }
    ]
  },
  {
    slug: 'tree-table',
    name: 'Tree Table',
    category: 'Data Presentation',
    icon: 'sitemap',
    description: 'Hierarchical table for nested rows and expandable content.',
    importStatement: "import { GpTreeTable } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-tree-table [value]="treeRows" />',
    properties: [
      { name: 'value', type: 'any[]', default: '[]', description: 'Tree data rendered in the table.' },
      { name: 'selectionMode', type: 'string', default: "''", description: 'Selection mode used for row interaction.' }
    ]
  },
  {
    slug: 'data-view',
    name: 'Data View',
    category: 'Data Presentation',
    icon: 'list',
    description: 'Layout for viewing groups of data with flexible item templates.',
    importStatement: "import { GpDataView } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-data-view [value]="items" layout="grid" />',
    properties: [
      { name: 'value', type: 'any[]', default: '[]', description: 'Collection of items to render.' },
      { name: 'layout', type: "'list' | 'grid'", default: "'list'", description: 'How items are laid out.' }
    ]
  },
  {
    slug: 'virtual-scroller',
    name: 'Virtual Scroller',
    category: 'Data Presentation',
    icon: 'scroll',
    description:
      'High-performance DOM virtualization engine rendering tens of thousands of items with 60fps smooth scrolling.',
    importStatement: "import { GpVirtualScroller } from '@generatedpixel/gp-ui';",
    exampleCode: `<gp-virtual-scroller [items]="largeList" [itemSize]="52" scrollHeight="320px">
  <ng-template #item let-row>
    <div class="virtual-row">
      <span>{{ row.name }}</span>
      <span>{{ row.status }}</span>
    </div>
  </ng-template>
</gp-virtual-scroller>`,
    properties: [
      { name: 'items', type: 'any[]', default: '[]', description: 'Complete collection of data items to virtualize.' },
      {
        name: 'itemSize',
        type: 'number',
        default: '48',
        description: 'Fixed height in pixels of each row item for virtualization calculations.'
      },
      {
        name: 'scrollHeight',
        type: 'string',
        default: "'20rem'",
        description: 'Maximum visible height of the virtual viewport.'
      },
      {
        name: 'buffer',
        type: 'number',
        default: '5',
        description: 'Number of extra buffer rows rendered above and below the visible viewport.'
      }
    ]
  },
  {
    slug: 'tree',
    name: 'Tree',
    category: 'Tree & Hierarchy',
    icon: 'folder-tree',
    description: 'Hierarchical tree list for navigable nested content.',
    importStatement: "import { GpTree } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-tree [value]="nodes" selectionMode="single" />',
    properties: [
      { name: 'value', type: 'GpTreeNode[]', default: '[]', description: 'Tree nodes to render.' },
      {
        name: 'selectionMode',
        type: 'GpTreeSelectionMode',
        default: 'null',
        description: 'How selection is handled in the tree.'
      }
    ]
  },
  {
    slug: 'org-chart',
    name: 'Org Chart',
    category: 'Tree & Hierarchy',
    icon: 'network',
    description: 'Organizational chart for hierarchical reporting and relationship mapping.',
    importStatement: "import { GpOrgChart } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-org-chart [value]="orgData" />',
    properties: [
      { name: 'value', type: 'any[]', default: '[]', description: 'Structured hierarchy displayed in the chart.' }
    ]
  },
  {
    slug: 'menu',
    name: 'Menu',
    category: 'Navigation',
    icon: 'menu',
    description: 'Contextual menu for commands, actions, and grouped navigation items.',
    importStatement: "import { GpMenu } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-menu [model]="menuItems" />',
    properties: [
      { name: 'model', type: 'GpMenuItem[]', default: '[]', description: 'Menu items displayed in the component.' }
    ]
  },
  {
    slug: 'menubar',
    name: 'Menubar',
    category: 'Navigation',
    icon: 'bars',
    description: 'Application nav bar built from grouped menu entries.',
    importStatement: "import { GpMenubar } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-menubar [model]="menuModel" />',
    properties: [
      { name: 'model', type: 'GpMenuItem[]', default: '[]', description: 'Menu data used to render the menubar.' }
    ]
  },
  {
    slug: 'context-menu',
    name: 'Context Menu',
    category: 'Navigation',
    icon: 'context-menu',
    description: 'Action menu revealed from an element or mouse context.',
    importStatement: "import { GpContextMenu } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-context-menu [model]="contextActions" />',
    properties: [{ name: 'model', type: 'GpMenuItem[]', default: '[]', description: 'Actions shown in the menu.' }]
  },
  {
    slug: 'tiered-menu',
    name: 'Tiered Menu',
    category: 'Navigation',
    icon: 'sitemap',
    description: 'Nested menu structure with parent/child action groups.',
    importStatement: "import { GpTieredMenu } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-tiered-menu [model]="menuTree" />',
    properties: [{ name: 'model', type: 'GpMenuItem[]', default: '[]', description: 'Hierarchical menu data source.' }]
  },
  {
    slug: 'mega-menu',
    name: 'Mega Menu',
    category: 'Navigation',
    icon: 'grid',
    description: 'Large navigation surface for wide content groupings and cross-links.',
    importStatement: "import { GpMegaMenu } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-mega-menu [model]="megaItems" />',
    properties: [
      {
        name: 'model',
        type: 'GpMenuItem[]',
        default: '[]',
        description: 'Navigation content grouped into a mega-menu layout.'
      }
    ]
  },
  {
    slug: 'panel-menu',
    name: 'Panel Menu',
    category: 'Navigation',
    icon: 'folder',
    description: 'Side panel navigation with nested item groups and expandable sections.',
    importStatement: "import { GpPanelMenu } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-panel-menu [model]="panelItems" />',
    properties: [
      {
        name: 'multiple',
        type: 'input<boolean>',
        default: 'true',
        description: 'Allows multiple panel sections or submenus to be expanded simultaneously.'
      },
      { name: 'model', type: 'GpMenuItem[]', default: '[]', description: 'Menu data for panel-style navigation.' }
    ]
  },
  {
    slug: 'breadcrumb',
    name: 'Breadcrumb',
    category: 'Navigation',
    icon: 'home',
    description: 'Path indicator showing the current location in a hierarchy.',
    importStatement: "import { GpBreadcrumb } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-breadcrumb [items]="crumbs" />',
    properties: [
      { name: 'items', type: 'any[]', default: '[]', description: 'Breadcrumb items shown from root to current page.' }
    ]
  },
  {
    slug: 'stepper',
    name: 'Stepper',
    category: 'Navigation',
    icon: 'route',
    description: 'Multi-step progress indicator for onboarding and workflow flows.',
    importStatement: "import { GpStepper } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-stepper [steps]="steps" />',
    properties: [{ name: 'steps', type: 'any[]', default: '[]', description: 'Steps shown in sequence.' }]
  },
  {
    slug: 'dock',
    name: 'Dock',
    category: 'Navigation',
    icon: 'dock',
    description: 'Docked navigation container for pinned actions or app shortcuts.',
    importStatement: "import { GpDock } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-dock [items]="dockItems" />',
    properties: [{ name: 'items', type: 'any[]', default: '[]', description: 'Actions pinned in the dock.' }]
  },
  {
    slug: 'toolbar',
    name: 'Toolbar',
    category: 'Navigation',
    icon: 'tool',
    description: 'Action bar grouping commands, filters, and secondary controls.',
    importStatement: "import { GpToolbar } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-toolbar [items]="actions" />',
    properties: [{ name: 'items', type: 'any[]', default: '[]', description: 'Toolbar actions rendered in the bar.' }]
  },
  {
    slug: 'confirm-dialog',
    name: 'Confirm Dialog',
    category: 'Overlays',
    icon: 'confirm',
    description: 'Confirmation overlay for destructive or irreversible actions.',
    importStatement: "import { GpConfirmDialog } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-confirm-dialog header="Delete" [visible]="true" />',
    properties: [
      { name: 'header', type: 'string', default: "''", description: 'Dialog title shown in the header.' },
      {
        name: 'visible',
        type: 'boolean',
        default: 'false',
        description: 'Controls whether the confirmation prompt is visible.'
      }
    ]
  },
  {
    slug: 'drawer',
    name: 'Drawer',
    category: 'Overlays',
    icon: 'panel-right',
    description: 'Slide-over panel for contextual content and secondary workflows.',
    importStatement: "import { GpDrawer } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-drawer header="Filters" [visible]="true" />',
    properties: [
      { name: 'header', type: 'string', default: "''", description: 'Drawer title text.' },
      { name: 'visible', type: 'boolean', default: 'false', description: 'Controls drawer visibility.' }
    ]
  },
  {
    slug: 'popover',
    name: 'Popover',
    category: 'Overlays',
    icon: 'message-circle',
    description: 'Floating content container anchored to a trigger element.',
    importStatement: "import { GpPopover } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-popover content="Helpful details" />',
    properties: [{ name: 'content', type: 'string', default: "''", description: 'Popover content shown when opened.' }]
  },
  {
    slug: 'block-ui',
    name: 'Block UI',
    category: 'Overlays',
    icon: 'lock',
    description:
      'Enterprise blocking overlay component and directive to prevent user interaction across the entire document, a CSS selector target, or an inline container.',
    importStatement: "import { GpBlockUI, GpBlockUIDirective, GpBlockUIService } from '@generatedpixel/gp-ui';",
    exampleCode: `<!-- Document Level -->
<gp-block-ui [blocked]="isGlobalLoading" message="Please wait..." [blur]="true" />

<!-- Target Container via Selector -->
<div id="analyticsPanel">...</div>
<gp-block-ui [blocked]="isPanelLoading" target="#analyticsPanel" message="Updating..." />

<!-- Inline Directive -->
<div [gpBlockUI]="isCardLoading" [blockUIMessage]="'Loading data...'" [blockUIBlur]="true">
  ...
</div>`,
    properties: [
      {
        name: 'blocked',
        type: 'input<boolean>',
        default: 'false',
        description: 'Controls whether the overlay is active and user interaction is blocked.'
      },
      {
        name: 'target',
        type: "input<string | HTMLElement | ElementRef | 'document' | 'body'>",
        default: 'undefined',
        description:
          "Target container to block: omit or 'document' for the full window, or CSS selector / ElementRef for a specific element."
      },
      {
        name: 'message',
        type: 'input<string>',
        default: "''",
        description: 'Optional text message displayed below the loading spinner.'
      },
      {
        name: 'spinner',
        type: 'input<boolean>',
        default: 'true',
        description: 'Whether to display the loading spinner indicator.'
      },
      {
        name: 'spinnerSize',
        type: 'input<string>',
        default: "'2.5rem'",
        description: 'Dimension size of the loading spinner.'
      },
      {
        name: 'blur',
        type: 'input<boolean>',
        default: 'false',
        description: 'Whether to apply a backdrop blur effect across the blocked region.'
      },
      {
        name: 'animate',
        type: 'input<boolean>',
        default: 'true',
        description: 'Whether to smoothly animate the overlay entrance and exit.'
      },
      {
        name: 'autoZIndex',
        type: 'input<boolean>',
        default: 'true',
        description: 'Whether to automatically allocate an elevated z-index.'
      },
      {
        name: 'baseZIndex',
        type: 'input<number>',
        default: '1100',
        description: 'Base starting z-index layer when autoZIndex is false.'
      },
      {
        name: 'name',
        type: 'input<string>',
        default: "''",
        description: 'Named registration identifier to control blocking via GpBlockUIService.'
      },
      {
        name: 'gpBlockUI (directive)',
        type: 'input<boolean | string>',
        default: 'false',
        description: 'Directive input to directly block an inline container or attach to a service target name.'
      },
      {
        name: 'blockUIMessage (directive)',
        type: 'input<string>',
        default: "''",
        description: 'Message displayed on the directive overlay.'
      },
      {
        name: 'blockUIBlur (directive)',
        type: 'input<boolean>',
        default: 'false',
        description: 'Whether the directive overlay applies backdrop blur.'
      }
    ],
    events: [
      {
        name: 'onBlocked',
        type: 'output<void>',
        default: '—',
        description: 'Emitted when blocking becomes active.'
      },
      {
        name: 'onUnblocked',
        type: 'output<void>',
        default: '—',
        description: 'Emitted when blocking is released.'
      }
    ]
  },
  {
    slug: 'accordion',
    name: 'Accordion',
    category: 'Panels',
    icon: 'chevron-down',
    description: 'Collapsible stacked sections for compact content organization.',
    importStatement: "import { GpAccordion } from '@generatedpixel/gp-ui';",
    exampleCode: `<gp-accordion>
  <gp-accordion-tab header="Overview">...</gp-accordion-tab>
</gp-accordion>`,
    properties: [
      {
        name: 'multiple',
        type: 'boolean',
        default: 'false',
        description: 'Allows multiple accordion panes to be open at once.'
      }
    ]
  },
  {
    slug: 'fieldset',
    name: 'Fieldset',
    category: 'Panels',
    icon: 'window',
    description: 'Semantically grouped form content presented as a labelled block.',
    importStatement: "import { GpFieldset } from '@generatedpixel/gp-ui';",
    exampleCode: `<gp-fieldset legend="Profile">
  <gp-input-text label="Name" />
</gp-fieldset>`,
    properties: [{ name: 'legend', type: 'string', default: "''", description: 'Title shown for the fieldset group.' }]
  },
  {
    slug: 'divider',
    name: 'Divider',
    category: 'Panels',
    icon: 'separator',
    description: 'Horizontal or vertical rule used to separate content regions.',
    importStatement: "import { GpDivider } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-divider />',
    properties: [
      {
        name: 'orientation',
        type: "'horizontal' | 'vertical'",
        default: "'horizontal'",
        description: 'Divider orientation.'
      }
    ]
  },
  {
    slug: 'splitter',
    name: 'Splitter',
    category: 'Panels',
    icon: 'resize',
    description: 'Resizable content panes for split layouts and workspaces.',
    importStatement: "import { GpSplitter } from '@generatedpixel/gp-ui';",
    exampleCode: `<gp-splitter>
  <gp-splitter-panel>Left</gp-splitter-panel>
  <gp-splitter-panel>Right</gp-splitter-panel>
</gp-splitter>`,
    properties: [
      {
        name: 'orientation',
        type: "'horizontal' | 'vertical'",
        default: "'horizontal'",
        description: 'Direction of the split.'
      }
    ]
  },
  {
    slug: 'scroll-panel',
    name: 'Scroll Panel',
    category: 'Panels',
    icon: 'scroll',
    description: 'Scrollable panel with stable layout for long-form or overflow-heavy content.',
    importStatement: "import { GpScrollPanel } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-scroll-panel style="height: 12rem;">Long content...</gp-scroll-panel>',
    properties: [
      { name: 'scrollbars', type: 'string', default: "'auto'", description: 'Scrolling behavior for the panel.' }
    ]
  },
  {
    slug: 'toast',
    name: 'Toast',
    category: 'Feedback',
    icon: 'bell',
    description: 'Transient notification for success, warning, and status messages.',
    importStatement: "import { GpToast } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-toast severity="success" message="Saved successfully" />',
    properties: [
      { name: 'message', type: 'string', default: "''", description: 'Toast content.' },
      {
        name: 'severity',
        type: "'success' | 'info' | 'warn' | 'error'",
        default: "'info'",
        description: 'Status tone of the message.'
      }
    ]
  },
  {
    slug: 'progress-bar',
    name: 'Progress Bar',
    category: 'Feedback',
    icon: 'progress',
    description: 'Linear progress indicator for task completion and loading states.',
    importStatement: "import { GpProgressBar } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-progress-bar [value]="70" />',
    properties: [
      { name: 'value', type: 'number', default: '0', description: 'Current progress value between 0 and 100.' }
    ]
  },
  {
    slug: 'progress-spinner',
    name: 'Progress Spinner',
    category: 'Feedback',
    icon: 'spinner',
    description: 'Circular loading indicator for busy or pending background work.',
    importStatement: "import { GpProgressSpinner } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-progress-spinner [value]="60" />',
    properties: [
      {
        name: 'value',
        type: 'number',
        default: '0',
        description: 'Progress of the spinner if used for indeterminate or partial loading.'
      }
    ]
  },
  {
    slug: 'skeleton',
    name: 'Skeleton',
    category: 'Feedback',
    icon: 'shimmer',
    description: 'Placeholder shimmer used while content is loading.',
    importStatement: "import { GpSkeleton } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-skeleton width="12rem" height="1rem" />',
    properties: [
      { name: 'width', type: 'string', default: "'100%'", description: 'Width of the skeleton placeholder.' },
      { name: 'height', type: 'string', default: "'1rem'", description: 'Height of the skeleton placeholder.' }
    ]
  },
  {
    slug: 'tag',
    name: 'Tag',
    category: 'Feedback',
    icon: 'tag',
    description: 'Label chip used for metadata, states, and inline classification.',
    importStatement: "import { GpTag } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-tag value="Beta" severity="secondary" />',
    properties: [
      { name: 'value', type: 'string', default: "''", description: 'Tag label content.' },
      {
        name: 'severity',
        type: "'primary' | 'secondary' | 'success' | 'warning' | 'danger'",
        default: "'primary'",
        description: 'Visual emphasis for the tag.'
      }
    ]
  },
  {
    slug: 'chip',
    name: 'Chip',
    category: 'Display',
    icon: 'chip',
    description: 'Compact visual element for status, labels, or filter selections.',
    importStatement: "import { GpChip } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-chip label="New" />',
    properties: [{ name: 'label', type: 'string', default: "''", description: 'Text displayed inside the chip.' }]
  },
  {
    slug: 'image',
    name: 'Image',
    category: 'Display',
    icon: 'image',
    description: 'Image media component with responsive sizing and fallback options.',
    importStatement: "import { GpImage } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-image src="/img/example.png" alt="Example" />',
    properties: [
      { name: 'src', type: 'string', default: "''", description: 'Path for the image resource.' },
      {
        name: 'alt',
        type: 'string',
        default: "''",
        description: 'Alternative text for accessibility and fallback cases.'
      }
    ]
  },
  {
    slug: 'carousel',
    name: 'Carousel',
    category: 'Display',
    icon: 'slides',
    description: 'Rotating media or content slides for presentation and showcase layouts.',
    importStatement: "import { GpCarousel } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-carousel [items]="slides" />',
    properties: [{ name: 'items', type: 'any[]', default: '[]', description: 'Slide data rendered by the carousel.' }]
  },
  {
    slug: 'timeline',
    name: 'Timeline',
    category: 'Display',
    icon: 'timeline',
    description: 'Temporal sequence for events, activities, and historical content.',
    importStatement: "import { GpTimeline } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-timeline [value]="history" />',
    properties: [
      {
        name: 'value',
        type: 'input<GpTimelineEvent[]>',
        default: '[]',
        description: 'Items displayed in order along the timeline.'
      }
    ]
  },
  {
    slug: 'meter-group',
    name: 'Meter Group',
    category: 'Display',
    icon: 'meter',
    description: 'Group of value meters representing allocations or progress summaries.',
    importStatement: "import { GpMeterGroup } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-meter-group [value]="demoMeterItems" />',
    properties: [
      {
        name: 'value',
        type: 'input<GpMeterItem[]>',
        default: '[]',
        description: 'List of meter item objects to render.'
      }
    ]
  },
  {
    slug: 'empty-state',
    name: 'Empty State',
    category: 'Display',
    icon: 'sparkles',
    description: 'Friendly placeholder for empty content areas with a clear call to action.',
    importStatement: "import { GpEmptyState } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-empty-state title="No items yet" message="Start by creating your first record." />',
    properties: [
      { name: 'title', type: 'string', default: "''", description: 'Primary heading shown in the empty state.' },
      { name: 'message', type: 'string', default: "''", description: 'Supporting descriptive text.' }
    ]
  },
  {
    slug: 'input-text',
    name: 'Input Text',
    category: 'Form Controls',
    icon: 'edit',
    description: 'Single-line text entry with validation and helper text support.',
    importStatement: "import { GpInputText } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-input-text label="Name" placeholder="Jane Doe" />',
    properties: [
      { name: 'label', type: 'string', default: "''", description: 'Label shown above the input.' },
      { name: 'placeholder', type: 'string', default: "''", description: 'Placeholder text shown when empty.' },
      { name: 'required', type: 'boolean', default: 'false', description: 'Marks the field as required.' },
      { name: 'disabled', type: 'boolean', default: 'false', description: 'Prevents changes to the field.' },
      { name: 'value', type: 'string', default: "''", description: 'Current field value.' }
    ]
  },
  {
    slug: 'select',
    name: 'Select',
    category: 'Form Controls',
    icon: 'edit',
    description: 'Single or multi-choice selection with searchable options.',
    importStatement: "import { GpSelect } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-select label="Role" [options]="roles" placeholder="Select role" />',
    properties: [
      { name: 'label', type: 'string', default: "''", description: 'Field label.' },
      { name: 'options', type: 'any[]', default: '[]', description: 'Available selectable options.' },
      { name: 'placeholder', type: 'string', default: "''", description: 'Text shown before selection.' },
      { name: 'multiple', type: 'boolean', default: 'false', description: 'Enables multi-selection mode.' }
    ]
  },
  {
    slug: 'textarea',
    name: 'Textarea',
    category: 'Form Controls',
    icon: 'align-left',
    description: 'Multi-line text entry with resizing, counter, and validation support.',
    importStatement: "import { GpTextarea } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-textarea label="Bio" placeholder="Tell us about yourself" [autoResize]="true" />',
    properties: [
      { name: 'label', type: 'string', default: "''", description: 'Label shown for the text area.' },
      { name: 'placeholder', type: 'string', default: "''", description: 'Placeholder text when empty.' },
      { name: 'rows', type: 'number', default: '3', description: 'Initial number of rows.' },
      {
        name: 'autoResize',
        type: 'boolean',
        default: 'false',
        description: 'Automatically grows the control as content increases.'
      }
    ]
  },
  {
    slug: 'password',
    name: 'Password',
    category: 'Form Controls',
    icon: 'lock',
    description: 'Password input with visibility toggling and strength guidance.',
    importStatement: "import { GpPassword } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-password label="Password" placeholder="Choose a password" />',
    properties: [
      { name: 'label', type: 'string', default: "''", description: 'Label shown for the password control.' },
      { name: 'placeholder', type: 'string', default: "''", description: 'Placeholder text for the field.' },
      { name: 'showToggle', type: 'boolean', default: 'true', description: 'Shows an action to reveal the password.' },
      {
        name: 'strength',
        type: 'boolean',
        default: 'false',
        description: 'Displays password strength feedback when enabled.'
      }
    ]
  },
  {
    slug: 'input-number',
    name: 'Input Number',
    category: 'Form Controls',
    icon: 'calculator',
    description: 'Numeric entry with min/max, step, prefix, and suffix formatting.',
    importStatement: "import { GpInputNumber } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-input-number label="Budget" prefix="$" [min]="0" [step]="50" />',
    properties: [
      { name: 'label', type: 'string', default: "''", description: 'Field label.' },
      { name: 'value', type: 'number', default: '0', description: 'Current numeric value.' },
      { name: 'min', type: 'number', default: 'undefined', description: 'Minimum acceptable value.' },
      { name: 'max', type: 'number', default: 'undefined', description: 'Maximum acceptable value.' },
      { name: 'step', type: 'number', default: '1', description: 'Increment between values.' }
    ]
  },
  {
    slug: 'checkbox',
    name: 'Checkbox',
    category: 'Form Controls',
    icon: 'check-square',
    description: 'Binary selection control for opt-ins and boolean values.',
    importStatement: "import { GpCheckbox } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-checkbox label="I agree to the terms" [checked]="true" />',
    properties: [
      { name: 'label', type: 'string', default: "''", description: 'Text shown next to the checkbox.' },
      { name: 'checked', type: 'boolean', default: 'false', description: 'Current checked state.' },
      { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables interaction.' }
    ]
  },
  {
    slug: 'radio-button',
    name: 'Radio Button',
    category: 'Form Controls',
    icon: 'circle-dot',
    description: 'Single-choice option control within a grouped set of values.',
    importStatement: "import { GpRadioButton } from '@generatedpixel/gp-ui';",
    exampleCode:
      '<gp-radio-button value="personal" label="Personal" />\n<gp-radio-button value="business" label="Business" />',
    properties: [
      { name: 'label', type: 'string', default: "''", description: 'Visible label next to the radio input.' },
      { name: 'value', type: 'string | number | boolean', default: "''", description: 'Radio value for the group.' },
      { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables interaction.' }
    ]
  },
  {
    slug: 'switch',
    name: 'Switch',
    category: 'Form Controls',
    icon: 'toggle-on',
    description: 'Boolean toggle styled as a modern on/off switch.',
    importStatement: "import { GpSwitch } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-switch label="Push notifications" [checked]="true" />',
    properties: [
      { name: 'label', type: 'string', default: "''", description: 'Text associated with the toggle.' },
      { name: 'checked', type: 'boolean', default: 'false', description: 'Current on/off state.' },
      { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables interaction.' }
    ]
  },
  {
    slug: 'slider',
    name: 'Slider',
    category: 'Form Controls',
    icon: 'sliders',
    description: 'Range value selector with min, max, and step support.',
    importStatement: "import { GpSlider } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-slider [min]="0" [max]="100" [step]="1" />',
    properties: [
      { name: 'min', type: 'number', default: '0', description: 'Minimum slider value.' },
      { name: 'max', type: 'number', default: '100', description: 'Maximum slider value.' },
      { name: 'step', type: 'number', default: '1', description: 'Increment amount between values.' },
      { name: 'value', type: 'number', default: '0', description: 'Current selection.' }
    ]
  },
  {
    slug: 'rating',
    name: 'Rating',
    category: 'Form Controls',
    icon: 'star',
    description: 'Interactive star-based feedback and scoring control.',
    importStatement: "import { GpRating } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-rating [value]="4" [max]="5" />',
    properties: [
      { name: 'value', type: 'number', default: '0', description: 'Current rating value.' },
      { name: 'max', type: 'number', default: '5', description: 'Maximum possible rating.' },
      { name: 'readonly', type: 'boolean', default: 'false', description: 'Disables user edits.' }
    ]
  },
  {
    slug: 'color-picker',
    name: 'Color Picker',
    category: 'Form Controls',
    icon: 'palette',
    description: 'Color selection control with palette and custom color input support.',
    importStatement: "import { GpColorPicker } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-color-picker label="Accent color" value="#6366f1" />',
    properties: [
      { name: 'value', type: 'string', default: "'#000000'", description: 'Selected color value in hex format.' },
      { name: 'label', type: 'string', default: "''", description: 'Visible label for the control.' },
      { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables the color chooser.' }
    ]
  },
  {
    slug: 'input-mask',
    name: 'Input Mask',
    category: 'Form Controls',
    icon: 'grid',
    description: 'Text masking for phone, account, and formatted values.',
    importStatement: "import { GpInputMask } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-input-mask label="Phone" mask="(999) 999-9999" />',
    properties: [
      { name: 'mask', type: 'string', default: "''", description: 'Mask format applied to the input value.' },
      { name: 'placeholder', type: 'string', default: "''", description: 'Placeholder shown before user input.' },
      { name: 'value', type: 'string', default: "''", description: 'Current masked text value.' }
    ]
  },
  {
    slug: 'multi-select',
    name: 'Multi Select',
    category: 'Form Controls',
    icon: 'list-check',
    description: 'Selection control for choosing multiple options with chips or checklists.',
    importStatement: "import { GpMultiSelect } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-multi-select [options]="skills" placeholder="Select skills" />',
    properties: [
      { name: 'options', type: 'any[]', default: '[]', description: 'Available selectable values.' },
      { name: 'placeholder', type: 'string', default: "''", description: 'Placeholder text for the picker.' },
      {
        name: 'display',
        type: "'chip' | 'default'",
        default: "'default'",
        description: 'Selected values display mode.'
      }
    ]
  },
  {
    slug: 'listbox',
    name: 'Listbox',
    category: 'Form Controls',
    icon: 'list',
    description: 'List-based selection with strong support for grouped choices and keyboard navigation.',
    importStatement: "import { GpListbox } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-listbox [options]="items" optionLabel="label" />',
    properties: [
      { name: 'options', type: 'any[]', default: '[]', description: 'Available list entries.' },
      {
        name: 'optionLabel',
        type: 'string',
        default: "'label'",
        description: 'Field used to display each item label.'
      },
      { name: 'multiple', type: 'boolean', default: 'false', description: 'Allow multiple selected values.' }
    ]
  },
  {
    slug: 'autocomplete',
    name: 'Autocomplete',
    category: 'Form Controls',
    icon: 'search',
    description: 'Typeahead suggestions for rapid selection and filtering.',
    importStatement: "import { GpAutoComplete } from '@generatedpixel/gp-ui';",
    exampleCode: `<gp-autocomplete
  [suggestions]="cities"
  panelMinWidth="24rem"
  overlayPlacement="bottom-start"
  appendTo="body"
  (completeMethod)="search($event)"
/>`,
    properties: [
      { name: 'suggestions', type: 'any[]', default: '[]', description: 'Matching results shown during typing.' },
      {
        name: 'appendTo',
        type: "'body' | 'self' | string | HTMLElement | ElementRef",
        default: 'GpConfig.overlayAppendTo (body)',
        description:
          "DOM target where the dropdown attaches ('body' for fixed-position safety, 'self' to keep inside the component, or a CSS selector / element)."
      },
      {
        name: 'overlayPlacement',
        type: "'bottom' | 'bottom-start' | 'bottom-end' | 'top' | 'top-start' | 'top-end' | 'left' | 'right' | 'auto'",
        default: "'bottom-start'",
        description: 'Anchors the overlay relative to the input (bottom-start attaches to the left edge beneath the input).'
      },
      {
        name: 'panelWidth',
        type: 'string | undefined',
        default: 'undefined',
        description: "Explicit CSS width for the overlay panel (e.g. '28rem', '420px', 'auto')."
      },
      {
        name: 'panelMinWidth',
        type: 'string | undefined',
        default: "'24rem'",
        description: 'Minimum CSS width for the overlay panel when matchWidth is false.'
      },
      {
        name: 'panelMaxWidth',
        type: 'string | undefined',
        default: "'36rem'",
        description: 'Maximum CSS width for the overlay panel.'
      },
      {
        name: 'matchWidth',
        type: 'boolean',
        default: 'false',
        description: 'When true (and panelWidth is unset), locks the overlay width to match the input width.'
      },
      {
        name: 'field',
        type: 'string',
        default: "''",
        description: 'Property name to use as the display label on object items.'
      },
      {
        name: 'multiple',
        type: 'boolean',
        default: 'false',
        description: 'Enables multiple selection mode with removable token chips.'
      },
      {
        name: 'externalSelection',
        type: 'Observable<any | any[]>',
        default: 'undefined',
        description:
          'Observable stream that automatically injects selected items from external search dialogs or subscriptions.'
      },
      {
        name: 'showAdvancedSearch',
        type: 'boolean',
        default: 'false',
        description: 'Shows an Advanced Search footer action row in the overlay.'
      },
      {
        name: 'hasMore',
        type: 'boolean',
        default: 'false',
        description: 'Indicates more results exist beyond the current suggestions.'
      },
      {
        name: 'totalResults',
        type: 'number',
        default: 'undefined',
        description: 'Total results count displayed in the advanced search badge.'
      },
      {
        name: 'advancedSearchLabel',
        type: 'string',
        default: "'Advanced Search...'",
        description: 'Label for the advanced search action button.'
      },
      {
        name: 'showAdvancedSearchButton',
        type: 'boolean',
        default: 'false',
        description: 'Renders an advanced search icon button in the input wrapper.'
      },
      {
        name: 'showClear',
        type: 'boolean',
        default: 'false',
        description: 'Shows a clear button when values are selected.'
      },
      { name: 'dropdown', type: 'boolean', default: 'false', description: 'Shows a dropdown arrow button.' },
      {
        name: 'minLength',
        type: 'number',
        default: '1',
        description: 'Minimum characters before suggestions are requested.'
      },
      {
        name: 'debounce',
        type: 'number',
        default: '250',
        description: 'Debounce delay in milliseconds before completeMethod is triggered.'
      }
    ]
  },
  {
    slug: 'cascade-select',
    name: 'Cascade Select',
    category: 'Form Controls',
    icon: 'sitemap',
    description: 'Hierarchical value selection across levels of nested options.',
    importStatement: "import { GpCascadeSelect } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-cascade-select [options]="regions" placeholder="Choose location" />',
    properties: [
      {
        name: 'options',
        type: 'any[]',
        default: '[]',
        description: 'Nested option tree used as the selection source.'
      },
      { name: 'placeholder', type: 'string', default: "''", description: 'Placeholder text for the control.' },
      {
        name: 'showClear',
        type: 'boolean',
        default: 'true',
        description: 'Shows a clear button when a value is selected.'
      }
    ]
  },
  {
    slug: 'tree-select',
    name: 'Tree Select',
    category: 'Form Controls',
    icon: 'folder-tree',
    description: 'Selection component for hierarchical trees with expandable groups.',
    importStatement: "import { GpTreeSelect } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-tree-select [options]="departmentTree" placeholder="Select department" />',
    properties: [
      { name: 'options', type: 'any[]', default: '[]', description: 'Nested tree data.' },
      { name: 'placeholder', type: 'string', default: "''", description: 'Placeholder text shown when empty.' },
      { name: 'filter', type: 'boolean', default: 'false', description: 'Enables filtering against the tree.' }
    ]
  },
  {
    slug: 'date-picker',
    name: 'Date Picker',
    category: 'Form Controls',
    icon: 'calendar',
    description: 'Calendar-based date selection with localization support.',
    importStatement: "import { GpDatePicker } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-date-picker placeholder="MM/DD/YYYY" />',
    properties: [
      {
        name: 'placeholder',
        type: 'string',
        default: "''",
        description: 'Placeholder text shown when no date is selected.'
      },
      { name: 'showIcon', type: 'boolean', default: 'true', description: 'Shows the calendar icon trigger.' },
      { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables calendar interaction.' }
    ]
  },
  {
    slug: 'time-picker',
    name: 'Time Picker',
    category: 'Form Controls',
    icon: 'clock',
    description: 'Time selection with 12h or 24h display options.',
    importStatement: "import { GpTimePicker } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-time-picker hourFormat="12" />',
    properties: [
      {
        name: 'hourFormat',
        type: "'12' | '24'",
        default: "'24'",
        description: 'Whether hours display in 12h or 24h format.'
      },
      { name: 'placeholder', type: 'string', default: "''", description: 'Placeholder text for the selected time.' },
      { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables interaction.' }
    ]
  },
  {
    slug: 'file-upload',
    name: 'File Upload',
    category: 'Form Controls',
    icon: 'upload',
    description: 'Dropzone-style uploader with multi-file selection and validation.',
    importStatement: "import { GpFileUpload } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-file-upload [multiple]="true" accept="image/*" />',
    properties: [
      { name: 'multiple', type: 'boolean', default: 'false', description: 'Allows more than one file to be selected.' },
      {
        name: 'accept',
        type: 'string',
        default: "''",
        description: 'Accepted file type filter for the browser picker.'
      },
      { name: 'maxFileSize', type: 'number', default: 'undefined', description: 'Maximum allowed file size in bytes.' }
    ]
  },
  {
    slug: 'table',
    name: 'Table',
    category: 'Data Presentation',
    icon: 'bars',
    description:
      'High-performance editable data grid with built-in virtual scrolling, per-column filtering, custom sorting, inline input/button cells, frozen columns, and CSV/JSON export.',
    importStatement: "import { GpTable, GpColumn } from '@generatedpixel/gp-ui';",
    exampleCode:
      '<gp-table [value]="rows" dataKey="id" [virtualScroll]="true" [virtualRowHeight]="56" scrollHeight="400px">\n  <gp-column field="name" header="Project" [sortable]="true" [filterable]="true">\n    <ng-template #body let-row>\n      <gp-input-text [(ngModel)]="row.name" />\n    </ng-template>\n  </gp-column>\n  <gp-column header="Actions" [frozen]="\'right\'">\n    <ng-template #body let-row>\n      <gp-split-button label="Save" [model]="rowActions(row)" size="sm" />\n    </ng-template>\n  </gp-column>\n</gp-table>',
    properties: [
      {
        name: 'virtualScroll',
        type: 'input<boolean>',
        default: 'false',
        description: 'Enables DOM virtual scrolling for smoothly rendering 10,000+ editable rows.'
      },
      {
        name: 'virtualRowHeight',
        type: 'input<number>',
        default: '48',
        description: 'Row height in pixels used to compute virtual scroll viewport windows.'
      },
      {
        name: 'virtualOverscan',
        type: 'input<number>',
        default: '6',
        description: 'Extra buffer rows rendered above and below the visible viewport.'
      },
      {
        name: 'autoSizeColumns',
        type: 'input<boolean>',
        default: 'false',
        description: 'Automatically computes optimal column widths from header text, sampled row values, and control types (shrinking checkbox/switch columns).'
      },
      {
        name: 'autoSizeStrategy',
        type: "input<'fit' | 'content'>",
        default: "'fit'",
        description: "'fit' reserves widths for compact/fixed/frozen/action columns first and flexes remaining columns to fit the container; 'content' sizes each column independently."
      },
      {
        name: 'resizableColumns',
        type: 'input<boolean>',
        default: 'false',
        description: 'Enables drag-to-resize column header dividers and double-click to auto-fit individual columns.'
      },
      {
        name: 'stripedRows',
        type: 'input<boolean>',
        default: 'false',
        description: 'Applies alternating zebra striping colors to table rows.'
      },
      {
        name: 'showGridlines',
        type: 'input<boolean>',
        default: 'false',
        description: 'Renders explicit cell borders around all columns and rows.'
      },
      {
        name: 'size',
        type: "input<'sm' | 'md' | 'lg'>",
        default: "'md'",
        description: 'Size scale of the table rows and cells.'
      },
      {
        name: 'scrollHeight',
        type: 'input<string>',
        default: "''",
        description: 'Max scrollable body height enabling vertical table scrolling.'
      },
      {
        name: 'selectionMode',
        type: "input<'single' | 'multiple'>",
        default: "''",
        description: 'Row selection mode allowing single or multi-row picking.'
      },
      {
        name: 'selection',
        type: 'model<any>',
        default: 'null',
        description: 'Two-way bound selected row data or array of selected rows [(selection)].'
      },
      {
        name: 'dataKey',
        type: 'input<string>',
        default: "''",
        description: 'Unique row identifier field name used for tracking and selection.'
      },
      {
        name: 'rowExpansion',
        type: 'input<boolean>',
        default: 'false',
        description: 'Enables expandable child subrow templates.'
      },
      {
        name: 'globalFilterFields',
        type: 'input<string[]>',
        default: '[]',
        description: 'Array of data fields inspected during global keyword filtering.'
      },
      {
        name: 'globalFilterPlaceholder',
        type: 'input<string>',
        default: "'Search...'",
        description: 'Placeholder text for the search filter input.'
      },
      {
        name: 'captionTemplate',
        type: 'input<TemplateRef<any>>',
        default: 'undefined',
        description: 'Custom template rendered above the table header.'
      },
      { name: 'value', type: 'any[]', default: '[]', description: 'Rows displayed in the table.' },
      { name: 'striped', type: 'boolean', default: 'false', description: 'Alternates row shading for readability.' },
      { name: 'paginator', type: 'boolean', default: 'false', description: 'Enables paginator controls.' },
      { name: 'loading', type: 'boolean', default: 'false', description: 'Shows a loading state.' }
    ]
  },
  {
    slug: 'tabs',
    name: 'Tabs',
    category: 'Navigation',
    icon: 'window',
    description: 'Tabbed navigation for switching between contextual views.',
    importStatement: "import { GpTabs } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-tabs [tabs]="tabs" [(value)]="selectedTab" />',
    properties: [
      { name: 'tabs', type: 'GpTabItem[]', default: '[]', description: 'Tab definitions shown by the component.' },
      { name: 'value', type: 'string | number', default: "''", description: 'Selected tab value.' },
      {
        name: 'orientation',
        type: "'horizontal' | 'vertical'",
        default: "'horizontal'",
        description: 'Tab layout direction.'
      }
    ]
  },
  {
    slug: 'dialog',
    name: 'Dialog',
    category: 'Overlays',
    icon: 'sliders',
    description: 'Modal overlays for confirmation, forms, and focused tasks.',
    importStatement: "import { GpDialog } from '@generatedpixel/gp-ui';",
    exampleCode:
      '<gp-button label="Open Dialog" (onClickEvent)="visible = true" />\n\n<gp-dialog\n  header="Edit Profile"\n  [visible]="visible"\n  (visibleChange)="visible = $event"\n  [maximizable]="true"\n>\n  <p>Make changes to your profile details here. Click save when you\'re done.</p>\n  <div footer>\n    <gp-button label="Cancel" severity="secondary" variant="outlined" (onClickEvent)="visible = false" />\n    <gp-button label="Save" severity="primary" (onClickEvent)="visible = false" />\n  </div>\n</gp-dialog>',
    properties: [
      { name: 'header', type: 'string', default: "''", description: 'Dialog title text.' },
      { name: 'visible', type: 'boolean', default: 'false', description: 'Controls dialog visibility.' },
      {
        name: 'modal',
        type: 'boolean',
        default: 'true',
        description: 'Whether the dialog should trap focus and mask the background.'
      },
      { name: 'closable', type: 'boolean', default: 'true', description: 'Whether the close button is shown.' },
      {
        name: 'maximizable',
        type: 'boolean',
        default: 'false',
        description: 'Whether the maximize toggle button is shown.'
      },
      { name: 'width', type: 'string', default: "'30rem'", description: 'Width of the dialog container.' },
      {
        name: 'closeOnEscape',
        type: 'boolean',
        default: 'true',
        description: 'Whether pressing Escape dismisses the dialog.'
      },
      {
        name: 'dismissableMask',
        type: 'boolean',
        default: 'false',
        description: 'Whether clicking the backdrop mask dismisses the dialog.'
      }
    ]
  },
  {
    slug: 'card',
    name: 'Card',
    category: 'Panels',
    icon: 'layer-group',
    description: 'Content containers with optional header, body, and footer areas.',
    importStatement: "import { GpCard } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-card header="Project Summary">\n  <p>Overview and metrics</p>\n</gp-card>',
    properties: [
      { name: 'header', type: 'string', default: "''", description: 'Title displayed in the header region.' },
      { name: 'subheader', type: 'string', default: "''", description: 'Secondary subtitle content.' },
      { name: 'shadow', type: 'boolean', default: 'true', description: 'Applies a card shadow style.' }
    ]
  },
  {
    slug: 'message',
    name: 'Message',
    category: 'Feedback',
    icon: 'info-circle',
    description: 'Inline status notifications tied to user or system state.',
    importStatement: "import { GpMessage } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-message severity="success" text="Saved successfully" />',
    properties: [
      {
        name: 'severity',
        type: "'success' | 'info' | 'warn' | 'error'",
        default: "'info'",
        description: 'Message severity level.'
      },
      { name: 'text', type: 'string', default: "''", description: 'Message text content.' },
      { name: 'closable', type: 'boolean', default: 'false', description: 'Allows the message to be dismissed.' }
    ]
  },
  {
    slug: 'icon',
    name: 'Icon',
    category: 'Display',
    icon: 'star',
    description: 'SVG icon component backed by the gp-icons registry for consistent utility and action visuals.',
    importStatement: "import { GpIcon } from 'gp-ui-icons';",
    exampleCode:
      '<gp-icon name="search" size="1.5em" />\n<gp-icon name="check-circle" size="1.5em" color="var(--gp-success)" />',
    properties: [
      { name: 'name', type: 'string', default: "''", description: 'Icon key looked up in the gp-icons registry.' },
      { name: 'size', type: 'string | number', default: "'1em'", description: 'Icon width and height size.' },
      { name: 'color', type: 'string', default: "''", description: 'Custom CSS color applied to the SVG.' },
      { name: 'spin', type: 'boolean', default: 'false', description: 'Applies a rotating spinner animation.' },
      { name: 'rotate', type: 'number', default: '0', description: 'Rotation in degrees for the icon.' },
      { name: 'ariaLabel', type: 'string', default: "''", description: 'Accessible label announced by screen readers.' }
    ]
  },
  {
    slug: 'avatar',
    name: 'Avatar',
    category: 'Display',
    icon: 'star',
    description: 'User profile visuals with image or initials-based fallback.',
    importStatement: "import { GpAvatar } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-avatar image="/img/profile.png" size="md" />',
    properties: [
      { name: 'image', type: 'string', default: "''", description: 'Image URL for the avatar.' },
      { name: 'label', type: 'string', default: "''", description: 'Alternative text or initials fallback.' },
      { name: 'size', type: "'sm' | 'md' | 'lg' | 'xl'", default: "'md'", description: 'Avatar profile size.' }
    ]
  },
  {
    slug: 'badge',
    name: 'Badge',
    category: 'Feedback',
    icon: 'info-circle',
    description: 'Compact status indicators for counts, states, and labels.',
    importStatement: "import { GpBadge } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-badge value="New" severity="primary" />',
    properties: [
      { name: 'value', type: 'string | number', default: "''", description: 'Badge content.' },
      {
        name: 'severity',
        type: "'primary' | 'success' | 'warning' | 'danger' | 'secondary'",
        default: "'primary'",
        description: 'Badge color scheme.'
      }
    ]
  },
  {
    slug: 'label',
    name: 'Label',
    category: 'Form Controls',
    icon: 'tag',
    description:
      'Accessible form label component with required asterisks, optional text markers, interactive tooltips, and signal properties.',
    importStatement: "import { GpLabel } from '@generatedpixel/gp-ui';",
    exampleCode:
      '<gp-label for="username-input" text="Username" [required]="true" helpText="Enter your unique system handle" />\n<input id="username-input" gpInputText placeholder="e.g. johndoe" />',
    properties: [
      {
        name: 'for',
        type: 'input<string>',
        default: "''",
        description: 'HTML for attribute linking the label to the target input ID.'
      },
      { name: 'text', type: 'input<string>', default: "''", description: 'Label text content.' },
      {
        name: 'icon',
        type: 'input<string | undefined>',
        default: 'undefined',
        description: 'Icon name rendered before the label text.'
      },
      {
        name: 'required',
        type: 'input<boolean>',
        default: 'false',
        description: 'Whether to show the red required asterisk marker (*).'
      },
      {
        name: 'optional',
        type: 'input<boolean>',
        default: 'false',
        description: 'Whether to display an optional badge marker.'
      },
      {
        name: 'optionalText',
        type: 'input<string>',
        default: "'(optional)'",
        description: 'Custom optional text indicator.'
      },
      { name: 'size', type: "input<'sm' | 'md' | 'lg'>", default: "'md'", description: 'Label typography scale.' },
      {
        name: 'severity',
        type: "input<'default' | 'primary' | 'secondary' | 'success' | 'info' | 'warning' | 'danger'>",
        default: "'default'",
        description: 'Color severity state.'
      },
      {
        name: 'helpText',
        type: 'input<string | undefined>',
        default: 'undefined',
        description: 'Tooltip help text shown when hovering over the info icon.'
      },
      {
        name: 'disabled',
        type: 'input<boolean>',
        default: 'false',
        description: 'Whether the label is rendered in disabled style.'
      }
    ]
  },
  {
    slug: 'float-label',
    name: 'Float Label',
    category: 'Form Controls',
    icon: 'arrow-up',
    description: 'Animated floating label container that moves smoothly when child input receives focus or has value.',
    importStatement: "import { GpFloatLabel } from '@generatedpixel/gp-ui';",
    exampleCode:
      '<gp-float-label variant="on" for="email" text="Email Address" [required]="true" helpText="Work email">\n  <input id="email" gpInputText placeholder=" " />\n</gp-float-label>',
    properties: [
      {
        name: 'variant',
        type: "input<'on' | 'in' | 'over'>",
        default: "'on'",
        description:
          "Floating label animation style: 'on' (on border), 'in' (inside top edge), or 'over' (cleanly above)."
      },
      {
        name: 'always',
        type: 'input<boolean>',
        default: 'false',
        description: 'Forces the label to stay permanently floated in the active position.'
      },
      {
        name: 'for',
        type: 'input<string | undefined>',
        default: 'undefined',
        description: 'Target input ID bound to the built-in label element.'
      },
      {
        name: 'text',
        type: 'input<string | undefined>',
        default: 'undefined',
        description: 'Built-in label text rendered via gp-label (optional when projecting a custom <label>).'
      },
      {
        name: 'icon',
        type: 'input<string | undefined>',
        default: 'undefined',
        description: 'Leading icon name rendered inside the label.'
      },
      {
        name: 'required',
        type: 'input<boolean>',
        default: 'false',
        description: 'Whether to display a required asterisk marker.'
      },
      {
        name: 'optional',
        type: 'input<boolean>',
        default: 'false',
        description: 'Whether to display an optional badge marker.'
      },
      {
        name: 'optionalText',
        type: 'input<string>',
        default: "'(optional)'",
        description: 'Custom optional text indicator.'
      },
      { name: 'size', type: "input<'sm' | 'md' | 'lg'>", default: "'md'", description: 'Label and input scale.' },
      {
        name: 'severity',
        type: "input<'default' | 'primary' | 'secondary' | 'success' | 'info' | 'warning' | 'danger'>",
        default: "'default'",
        description: 'Color severity state.'
      },
      {
        name: 'helpText',
        type: 'input<string | undefined>',
        default: 'undefined',
        description: 'Tooltip help text shown when hovering over the info icon.'
      },
      {
        name: 'disabled',
        type: 'input<boolean>',
        default: 'false',
        description: 'Disabled presentation state.'
      }
    ]
  },
  {
    slug: 'inset-label',
    name: 'Inset Label',
    category: 'Form Controls',
    icon: 'square-check',
    description: 'Embedded top-left inset label container with integrated input padding and focus accent color shifts.',
    importStatement: "import { GpInsetLabel } from '@generatedpixel/gp-ui';",
    exampleCode:
      '<gp-inset-label for="firstname" text="First Name" [required]="true">\n  <input id="firstname" gpInputText placeholder="Jane" />\n</gp-inset-label>',
    properties: [
      {
        name: 'for',
        type: 'input<string | undefined>',
        default: 'undefined',
        description: 'Target input ID bound to the built-in label element.'
      },
      {
        name: 'text',
        type: 'input<string | undefined>',
        default: 'undefined',
        description: 'Built-in label text rendered via gp-label (optional when projecting a custom <label>).'
      },
      {
        name: 'icon',
        type: 'input<string | undefined>',
        default: 'undefined',
        description: 'Leading icon name rendered inside the label.'
      },
      {
        name: 'required',
        type: 'input<boolean>',
        default: 'false',
        description: 'Whether to display a required asterisk marker.'
      },
      {
        name: 'optional',
        type: 'input<boolean>',
        default: 'false',
        description: 'Whether to display an optional badge marker.'
      },
      {
        name: 'optionalText',
        type: 'input<string>',
        default: "'(optional)'",
        description: 'Custom optional text indicator.'
      },
      {
        name: 'size',
        type: "input<'sm' | 'md' | 'lg'>",
        default: "'md'",
        description: 'Inset container scale and padding dimensions.'
      },
      {
        name: 'severity',
        type: "input<'default' | 'primary' | 'secondary' | 'success' | 'info' | 'warning' | 'danger'>",
        default: "'default'",
        description: 'Color severity state.'
      },
      {
        name: 'helpText',
        type: 'input<string | undefined>',
        default: 'undefined',
        description: 'Tooltip help text shown when hovering over the info icon.'
      },
      { name: 'disabled', type: 'input<boolean>', default: 'false', description: 'Disabled presentation state.' }
    ]
  },
  {
    slug: 'form-error',
    name: 'Form Error',
    category: 'Form Controls',
    icon: 'alert-circle',
    description:
      'Standalone validation error control that attaches to any native input or gp-ui component (via wrapper, [target], for, or [control]), automatically validates empty required fields on blur, and supports below, inline, and tooltip placements.',
    importStatement: "import { GpFormError } from '@generatedpixel/gp-ui';",
    exampleCode:
      '<gp-form-error placement="inline" [required]="true" requiredMessage="Email is required">\n  <input gpInputText placeholder="Work email..." />\n</gp-form-error>',
    properties: [
      {
        name: 'control',
        type: 'input<GpEditableBase | undefined>',
        default: 'undefined',
        description: 'Reference to a GpEditableBase control instance to automatically display its validation errors.'
      },
      {
        name: 'target',
        type: 'input<HTMLElement | undefined>',
        default: 'undefined',
        description: 'Native input/textarea/select or wrapper element to attach blur required validation to.'
      },
      {
        name: 'for',
        type: 'input<string | undefined>',
        default: 'undefined',
        description: 'Element ID of a native control to attach blur required validation to.'
      },
      {
        name: 'placement',
        type: "input<'below' | 'inline' | 'tooltip'>",
        default: "'below'",
        description: 'Where to render the error relative to the field: below, inline beside it, or as an icon popover.'
      },
      {
        name: 'required',
        type: 'input<boolean>',
        default: 'false',
        description: 'Treat the attached/wrapped field as required on blur (also auto-detected from HTML required or control.required).'
      },
      {
        name: 'requiredMessage',
        type: 'input<string>',
        default: "'This field is required'",
        description: 'Error message shown when a required field is left empty on blur.'
      },
      {
        name: 'validateOnBlur',
        type: 'input<boolean>',
        default: 'true',
        description: 'Automatically validate empty required fields when focus leaves the field.'
      },
      {
        name: 'errors',
        type: 'input<GpValidationError[] | string[] | null | undefined>',
        default: 'undefined',
        description: 'Explicit array of error messages or validation error objects to display.'
      },
      {
        name: 'message',
        type: 'input<string | null | undefined>',
        default: 'undefined',
        description: 'Single error message string override to display.'
      },
      {
        name: 'showFirstOnly',
        type: 'input<boolean>',
        default: 'true',
        description: 'Whether to show only the first error message or list all active errors.'
      }
    ]
  },
  {
    slug: 'form-field',
    name: 'Form Field',
    category: 'Form Controls',
    icon: 'square',
    description:
      'Universal form field wrapper with support for floating labels, inset labels, prefix/suffix icons, helper text, and validation error messages.',
    importStatement: "import { GpFormField } from '@generatedpixel/gp-ui';",
    exampleCode:
      '<gp-form-field label="Work Email" [required]="true" helpText="We will never share your email" appearance="outlined">\n  <input gpInputText placeholder="user@company.com" />\n</gp-form-field>',
    properties: [
      {
        name: 'label',
        type: 'input<string | undefined>',
        default: 'undefined',
        description: 'Label text to display or float.'
      },
      {
        name: 'appearance',
        type: "input<'outlined' | 'filled' | 'inset'>",
        default: "'outlined'",
        description: 'Visual container styling variant.'
      },
      {
        name: 'floatLabel',
        type: "input<'auto' | 'always' | 'never' | 'on' | 'in' | 'over' | 'inset'>",
        default: "'auto'",
        description: 'Float behavior and position style.'
      },
      { name: 'required', type: 'input<boolean>', default: 'false', description: 'Shows required asterisk indicator.' },
      { name: 'optional', type: 'input<boolean>', default: 'false', description: 'Shows optional indicator.' },
      {
        name: 'helpText',
        type: 'input<string | undefined>',
        default: 'undefined',
        description: 'Tooltip help text trigger.'
      },
      { name: 'icon', type: 'input<string | undefined>', default: 'undefined', description: 'Prefix icon name.' },
      { name: 'disabled', type: 'input<boolean>', default: 'false', description: 'Disables field.' },
      { name: 'invalid', type: 'input<boolean>', default: 'false', description: 'Explicit invalid error state.' },
      {
        name: 'hint',
        type: 'input<string | undefined>',
        default: 'undefined',
        description: 'Helper hint message rendered below the input.'
      },
      {
        name: 'errorMessage',
        type: 'input<string | undefined>',
        default: 'undefined',
        description: 'Error message shown when invalid.'
      }
    ]
  },
  {
    slug: 'date-range-picker',
    name: 'Date Range Picker',
    category: 'Form Controls',
    icon: 'calendar',
    description:
      'Calendar range picker with dual-pane month navigation, preset shortcuts (Today, Last 7 Days, Last 30 Days), and reactive signals.',
    importStatement: "import { GpDateRangePicker } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-date-range-picker placeholder="Select start & end date..." />',
    properties: [
      {
        name: 'placeholder',
        type: 'input<string>',
        default: "'Select date range...'",
        description: 'Placeholder label.'
      },
      { name: 'disabled', type: 'input<boolean>', default: 'false', description: 'Disabled control state.' },
      {
        name: 'presets',
        type: 'input<GpDateRangePreset[]>',
        default: 'Default presets',
        description: 'Array of quick range preset shortcuts.'
      }
    ],
    events: [
      {
        name: 'rangeChange',
        type: 'output<GpDateRange | null>',
        default: '-',
        description: 'Emitted when a complete date range is selected or cleared.'
      }
    ]
  },
  {
    slug: 'html-editor',
    name: 'HTML Editor',
    category: 'Form Controls',
    icon: 'edit',
    description:
      'WYSIWYG rich text editor with customizable formatting toolbar, headings, lists, links, image inserters, color swatches, and HTML source mode.',
    importStatement: "import { GpHtmlEditor } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-html-editor [(ngModel)]="content" height="250px" placeholder="Write rich text..." />',
    properties: [
      { name: 'height', type: 'input<string>', default: "'240px'", description: 'Height of the editable area.' },
      {
        name: 'controls',
        type: 'input<GpHtmlEditorControl[]>',
        default: 'DEFAULT_CONTROLS',
        description: 'Array of enabled toolbar action controls.'
      },
      {
        name: 'showStatusBar',
        type: 'input<boolean>',
        default: 'true',
        description: 'Whether to show the word and character count status bar.'
      }
    ],
    events: [
      {
        name: 'onHtmlChange',
        type: 'output<string>',
        default: '-',
        description: 'Emitted whenever the HTML content changes.'
      }
    ]
  },
  {
    slug: 'md-editor',
    name: 'Markdown Editor',
    category: 'Form Controls',
    icon: 'file-text',
    description:
      'Split-pane Markdown editor with live preview, GitHub Flavored Markdown (GFM) table and task list support, formatting shortcuts, and view mode switching.',
    importStatement: "import { GpMdEditor } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-md-editor [(ngModel)]="markdown" height="300px" placeholder="Write markdown..." />',
    properties: [
      {
        name: 'height',
        type: 'input<string>',
        default: "'320px'",
        description: 'Height of the editor and preview pane.'
      },
      {
        name: 'viewMode',
        type: "signal<'split' | 'edit' | 'preview'>",
        default: "'split'",
        description: 'Current view display mode.'
      },
      {
        name: 'showStatusBar',
        type: 'input<boolean>',
        default: 'true',
        description: 'Whether to display lines, words, and character counts.'
      }
    ],
    events: [
      {
        name: 'onMarkdownChange',
        type: 'output<string>',
        default: '-',
        description: 'Emitted whenever markdown text changes.'
      },
      {
        name: 'onViewModeChange',
        type: "output<'split' | 'edit' | 'preview'>",
        default: '-',
        description: 'Emitted when view mode switches.'
      }
    ]
  },
  {
    slug: 'panel',
    name: 'Panel',
    category: 'Panels & Layout',
    icon: 'layout',
    description:
      'Collapsible container card with customizable header, subheader, actions, toggle animation, and optional footer bar.',
    importStatement: "import { GpPanel } from '@generatedpixel/gp-ui';",
    exampleCode:
      '<gp-panel header="Account Information" subheader="Personal details" [toggleable]="true">\n  <p>Panel body content...</p>\n</gp-panel>',
    properties: [
      {
        name: 'showFooter',
        type: 'input<boolean>',
        default: 'false',
        description: 'Whether to display the bottom footer action section.'
      },
      {
        name: 'collapsed',
        type: 'model<boolean>',
        default: 'false',
        description: 'Two-way bound collapsed state signal [(collapsed)].'
      }
    ],
    events: [
      {
        name: 'onToggle',
        type: 'output<{ collapsed: boolean }>()',
        default: '-',
        description: 'Emitted when panel toggles expanded or collapsed state.'
      },
      { name: 'onExpand', type: 'output<void>()', default: '-', description: 'Emitted when panel expands.' },
      { name: 'onCollapse', type: 'output<void>()', default: '-', description: 'Emitted when panel collapses.' }
    ]
  },
  {
    slug: 'stat-card',
    name: 'Stat Card',
    category: 'Display & Data',
    icon: 'bar-chart',
    description:
      'Executive metric KPI card with numeric value, trend percentage change indicator, accent icon badge, and progress bar.',
    importStatement: "import { GpStatCard } from '@generatedpixel/gp-ui';",
    exampleCode:
      '<gp-stat-card title="Total Revenue" value="$84,250" [change]="12.4" changePeriod="vs last month" icon="dollar-sign" />',
    properties: [
      { name: 'title', type: 'input<string>', default: "''", description: 'Metric card title label.' },
      {
        name: 'value',
        type: 'input<string | number>',
        default: "''",
        description: 'Primary KPI metric numeric or formatted text value.'
      },
      {
        name: 'change',
        type: 'input<number | undefined>',
        default: 'undefined',
        description: 'Percentage change number displayed in trend badge.'
      },
      {
        name: 'changePeriod',
        type: 'input<string>',
        default: "''",
        description: 'Comparison period text (e.g. vs last week).'
      },
      {
        name: 'changeType',
        type: "input<'increase' | 'decrease' | 'neutral' | 'none'>",
        default: "'increase'",
        description: 'Directional indicator determining green positive or red negative badge colors.'
      },
      {
        name: 'icon',
        type: 'input<string>',
        default: "''",
        description: 'Icon name rendered inside the accent corner badge.'
      },
      { name: 'iconColor', type: 'input<string>', default: "''", description: 'Custom CSS color for the corner icon.' },
      {
        name: 'iconBg',
        type: 'input<string>',
        default: "''",
        description: 'Custom CSS background color for the corner icon container.'
      },
      { name: 'badge', type: 'input<string>', default: "''", description: 'Optional secondary text badge label.' },
      {
        name: 'badgeSeverity',
        type: 'input<string>',
        default: "'primary'",
        description: 'Severity accent color for the secondary badge.'
      },
      {
        name: 'progress',
        type: 'input<number | undefined>',
        default: 'undefined',
        description: 'Optional target progress percentage bar (0-100).'
      },
      {
        name: 'progressColor',
        type: 'input<string>',
        default: "''",
        description: 'Custom color accent for the progress bar.'
      },
      {
        name: 'footerText',
        type: 'input<string>',
        default: "''",
        description: 'Explanatory footer text displayed at bottom of card.'
      },
      {
        name: 'clickable',
        type: 'input<boolean>',
        default: 'false',
        description: 'Adds hover elevation lift and pointer cursor.'
      },
      {
        name: 'loading',
        type: 'input<boolean>',
        default: 'false',
        description: 'Renders skeleton placeholder shimmer while loading.'
      }
    ],
    events: [
      {
        name: 'onClick',
        type: 'output<MouseEvent>()',
        default: '-',
        description: 'Emitted when clickable stat card is pressed.'
      }
    ]
  },
  {
    slug: 'announcement-bar',
    name: 'Announcement Bar',
    category: 'Feedback & Overlays',
    icon: 'bell',
    description:
      'Promotional site-wide notification bar with dismiss actions, action buttons, icon accents, and persistent localStorage memory.',
    importStatement: "import { GpAnnouncementBar } from '@generatedpixel/gp-ui';",
    exampleCode:
      '<gp-announcement-bar message="New major version released! Try it now." actionLabel="Learn More" [closable]="true" />',
    properties: [
      { name: 'message', type: 'input<string>', default: "''", description: 'Primary announcement banner message.' },
      {
        name: 'title',
        type: 'input<string | undefined>',
        default: 'undefined',
        description: 'Optional bold prefix title.'
      },
      {
        name: 'badge',
        type: 'input<string | undefined>',
        default: 'undefined',
        description: 'Optional tag badge text label.'
      },
      {
        name: 'dismissible',
        type: 'input<boolean>',
        default: 'true',
        description: 'Shows an interactive close button to dismiss the banner.'
      },
      {
        name: 'sticky',
        type: 'input<boolean>',
        default: 'false',
        description: 'Pins banner to top of viewport during scrolling.'
      },
      {
        name: 'storageKey',
        type: 'input<string | undefined>',
        default: 'undefined',
        description: 'LocalStorage key used to persist dismissed state across visits.'
      },
      {
        name: 'actions',
        type: 'input<GpBannerAction[] | undefined>',
        default: 'undefined',
        description: 'Array of custom action buttons.'
      }
    ],
    events: [
      {
        name: 'onDismiss',
        type: 'output<void>()',
        default: '-',
        description: 'Emitted when user dismisses the announcement bar.'
      },
      {
        name: 'onAction',
        type: 'output<GpBannerAction>()',
        default: '-',
        description: 'Emitted when an action button inside the banner is clicked.'
      }
    ]
  },
  {
    slug: 'bottom-sheet',
    name: 'Bottom Sheet',
    category: 'Feedback & Overlays',
    icon: 'layers',
    description:
      'Mobile-first swipeable bottom sheet dialog with backdrop dimming, drag handle, and responsive viewport clamping.',
    importStatement: "import { GpBottomSheet } from '@generatedpixel/gp-ui';",
    exampleCode:
      '<gp-bottom-sheet [(visible)]="showSheet" title="Share Options">\n  <p>Bottom sheet contents...</p>\n</gp-bottom-sheet>',
    properties: [
      {
        name: 'title',
        type: 'input<string | undefined>',
        default: 'undefined',
        description: 'Header title text displayed at top of the sheet.'
      },
      {
        name: 'showDragHandle',
        type: 'input<boolean>',
        default: 'true',
        description: 'Displays the touch grab handle pill bar at top of sheet.'
      },
      {
        name: 'dismissable',
        type: 'input<boolean>',
        default: 'true',
        description: 'Allows closing by tapping the background backdrop.'
      },
      {
        name: 'maxHeight',
        type: 'input<string>',
        default: "'85vh'",
        description: 'Maximum vertical height constraint for the sheet.'
      }
    ],
    events: [
      {
        name: 'onDismiss',
        type: 'output<void>()',
        default: '-',
        description: 'Emitted when the bottom sheet is closed or swiped away.'
      }
    ]
  },
  {
    slug: 'command-palette',
    name: 'Command Palette',
    category: 'Feedback & Overlays',
    icon: 'terminal',
    description:
      'Spotlight keyboard-driven quick launcher (Ctrl/Cmd+K) with fuzzy search, action categories, keyboard navigation, and recent items.',
    importStatement: "import { GpCommandPalette } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-command-palette [items]="commands" shortcut="meta.k, ctrl.k" (onSelect)="runAction($event)" />',
    properties: [
      {
        name: 'items',
        type: 'input<GpCommandItem[]>',
        default: '[]',
        description: 'Array of searchable command actions.'
      },
      {
        name: 'shortcut',
        type: 'input<string>',
        default: "'ctrl.k, meta.k'",
        description: 'Global keyboard shortcut hotkey listener.'
      },
      {
        name: 'placeholder',
        type: 'input<string>',
        default: "'Type a command or search...'",
        description: 'Search input placeholder text.'
      },
      {
        name: 'emptyMessage',
        type: 'input<string>',
        default: "'No commands found'",
        description: 'Text shown when search yields no matches.'
      }
    ],
    events: [
      {
        name: 'onSelect',
        type: 'output<GpCommandItem>()',
        default: '-',
        description: 'Emitted when user selects a command action.'
      }
    ]
  },
  {
    slug: 'avatar-group',
    name: 'Avatar Group',
    category: 'Display & Data',
    icon: 'users',
    description: 'Overlapping stack of user avatars with automated excess count indicator badge (+N) and size scaling.',
    importStatement: "import { GpAvatarGroup, GpAvatar } from '@generatedpixel/gp-ui';",
    exampleCode:
      '<gp-avatar-group [max]="3">\n  <gp-avatar image="/user1.jpg" />\n  <gp-avatar image="/user2.jpg" />\n  <gp-avatar image="/user3.jpg" />\n</gp-avatar-group>',
    properties: [
      {
        name: 'max',
        type: 'input<number | undefined>',
        default: 'undefined',
        description: 'Maximum visible avatars before collapsing into +N count badge.'
      },
      {
        name: 'shape',
        type: "input<'circle' | 'square'>",
        default: "'circle'",
        description: 'Shape geometry applied to child avatars.'
      },
      {
        name: 'size',
        type: "input<'sm' | 'md' | 'lg' | 'xl'>",
        default: "'md'",
        description: 'Size scale applied to grouped avatars.'
      }
    ]
  },
  {
    slug: 'otp-input',
    name: 'OTP Input',
    category: 'Form Controls',
    icon: 'lock',
    description:
      'Accessible multi-cell one-time passcode and PIN input supporting paste-splitting, keyboard navigation, masking, and Angular ControlValueAccessor.',
    importStatement: "import { GpOtpInput } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-otp-input [length]="6" [(value)]="otpCode" (complete)="verify($event)" />',
    properties: [
      { name: 'length', type: 'input<number>', default: '6', description: 'Number of character cells.' },
      { name: 'value', type: 'model<string>', default: "''", description: 'Two-way bound OTP string value.' },
      { name: 'mask', type: 'input<boolean>', default: 'false', description: 'Mask entered characters as dots.' },
      { name: 'integerOnly', type: 'input<boolean>', default: 'true', description: 'Restrict input to numeric digits.' },
      { name: 'size', type: "input<'sm' | 'md' | 'lg'>", default: "'md'", description: 'Cell size preset.' },
      { name: 'invalid', type: 'input<boolean>', default: 'false', description: 'Displays error border styling.' }
    ],
    events: [
      { name: 'complete', type: 'output<string>()', default: '-', description: 'Emitted when all cells are filled.' }
    ]
  },
  {
    slug: 'segmented-control',
    name: 'Segmented Control',
    category: 'Form Controls',
    icon: 'sliders',
    description:
      'Accessible radiogroup segmented option bar with icons, badges, full-width mode, ControlValueAccessor, and Arrow/Home/End keyboard navigation.',
    importStatement: "import { GpSegmentedControl, GpSegmentedOption } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-segmented-control [options]="viewOptions" [(value)]="activeView" />',
    properties: [
      { name: 'options', type: 'input<GpSegmentedOption[]>', default: '[]', description: 'Segment option definitions.' },
      { name: 'value', type: 'model<T | null>', default: 'null', description: 'Two-way bound active segment value.' },
      { name: 'size', type: "input<'sm' | 'md' | 'lg'>", default: "'md'", description: 'Size preset.' },
      { name: 'fullWidth', type: 'input<boolean>', default: 'false', description: 'Stretch segments evenly across width.' }
    ],
    events: [
      {
        name: 'segmentChange',
        type: 'output<T>()',
        default: '-',
        description: 'Emitted when a user selects a segment.'
      }
    ]
  },
  {
    slug: 'kbd',
    name: 'Kbd (Keyboard Shortcut)',
    category: 'Display',
    icon: 'code',
    description: 'Tactile keyboard shortcut keycap badge supporting single keys or multi-key combinations.',
    importStatement: "import { GpKbd } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-kbd [keys]="[\'Ctrl\', \'K\']" />',
    properties: [
      { name: 'keys', type: 'input<string[]>', default: '[]', description: 'List of keycaps to render as a shortcut.' },
      { name: 'separator', type: 'input<string>', default: "'+'", description: 'Separator displayed between keycaps.' },
      { name: 'size', type: "input<'sm' | 'md' | 'lg'>", default: "'md'", description: 'Keycap size preset.' }
    ]
  },
  {
    slug: 'copy-button',
    name: 'Copy Button',
    category: 'Display',
    icon: 'copy',
    description: 'One-click copy-to-clipboard button with timed confirmation state and ARIA feedback.',
    importStatement: "import { GpCopyButton } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-copy-button value="npm install @generatedpixel/gp-ui" label="Copy" />',
    properties: [
      { name: 'value', type: 'input.required<string>', default: '-', description: 'Text copied to clipboard on click.' },
      { name: 'label', type: 'input<string>', default: "''", description: 'Optional visible button label.' },
      { name: 'copiedLabel', type: 'input<string>', default: "'Copied'", description: 'Label shown after copying.' },
      { name: 'duration', type: 'input<number>', default: '1800', description: 'Copied feedback duration in ms.' },
      { name: 'size', type: "input<'sm' | 'md'>", default: "'md'", description: 'Button size preset.' }
    ],
    events: [
      { name: 'copied', type: 'output<string>()', default: '-', description: 'Emitted with copied text.' }
    ]
  },
  {
    slug: 'code-block',
    name: 'Code Block',
    category: 'Display',
    icon: 'code',
    description: 'Theme-aware code viewer with optional filename header, language badge, line numbers, scrolling, and copy button.',
    importStatement: "import { GpCodeBlock } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-code-block [code]="snippet" filename="app.config.ts" language="ts" [showLineNumbers]="true" />',
    properties: [
      { name: 'code', type: 'input.required<string>', default: '-', description: 'Source code text to display.' },
      { name: 'filename', type: 'input<string>', default: "''", description: 'Optional filename header.' },
      { name: 'language', type: 'input<string>', default: "''", description: 'Optional language badge.' },
      { name: 'showLineNumbers', type: 'input<boolean>', default: 'false', description: 'Display line number gutter.' },
      { name: 'copyable', type: 'input<boolean>', default: 'true', description: 'Show built-in copy button.' },
      { name: 'maxHeight', type: 'input<string>', default: "''", description: 'Optional max-height CSS value.' }
    ]
  },
  {
    slug: 'sparkline',
    name: 'Sparkline',
    category: 'Display',
    icon: 'meter',
    description: 'Zero-dependency inline SVG trend chart supporting line, area, and bar visualizations with theme severity colors.',
    importStatement: "import { GpSparkline } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-sparkline [data]="[12, 24, 19, 35, 42]" type="area" severity="success" />',
    properties: [
      { name: 'data', type: 'input<number[]>', default: '[]', description: 'Numeric data series to plot.' },
      { name: 'type', type: "input<'line' | 'area' | 'bar'>", default: "'line'", description: 'Visualization style.' },
      { name: 'width', type: 'input<number>', default: '120', description: 'SVG width in pixels.' },
      { name: 'height', type: 'input<number>', default: '32', description: 'SVG height in pixels.' },
      {
        name: 'severity',
        type: "input<'primary' | 'success' | 'warning' | 'danger' | 'info'>",
        default: "'primary'",
        description: 'Semantic theme color.'
      },
      { name: 'showEndDot', type: 'input<boolean>', default: 'true', description: 'Highlight the final point.' }
    ]
  },
  {
    slug: 'easter-egg',
    name: 'Easter Egg (Gemma)',
    category: 'Display',
    icon: 'sparkles',
    description:
      'Meet Gemma — our playful roaming pixel-cat companion who walks, naps, gets zoomies, chases the cursor, and stays still while shooting Pride & Trans rainbows when petted. Activates via secretWord ("meow"), Konami code, or [(active)].',
    importStatement: "import { GpEasterEgg } from '@generatedpixel/gp-ui';",
    exampleCode: '<gp-easter-egg spriteSrc="/gp-cat.png" secretWord="meow" [(active)]="catActive" />',
    properties: [
      { name: 'active', type: 'model<boolean>', default: 'false', description: 'Two-way binding controlling whether the cat is roaming.' },
      { name: 'spriteSrc', type: 'input<string>', default: "''", description: 'Optional custom sprite URL (defaults to built-in crisp pixel-art SVG).' },
      { name: 'secretWord', type: 'input<string>', default: "'meow'", description: 'Case-insensitive word typed outside inputs to summon the cat.' },
      { name: 'konamiCode', type: 'input<boolean>', default: 'true', description: 'Enable Konami code (↑↑↓↓←→←→BA) toggle.' },
      { name: 'chaseCursor', type: 'input<boolean>', default: 'true', description: 'Allow the cat to playfully stalk and pounce toward the cursor.' },
      { name: 'catSize', type: 'input<number>', default: '64', description: 'Sprite dimensions in pixels.' }
    ]
  },
  {
    slug: 'layout',
    name: 'Responsive Layout & Bento Grid',
    category: 'Panels',
    icon: 'layout-grid',
    description:
      'CSS Grid & Container-Query layout primitives: <gp-container>, <gp-row>, <gp-col> (12-col responsive xs..xxl), <gp-stack>, and <gp-bento-grid>.',
    importStatement:
      "import { GpContainer, GpRow, GpCol, GpStack, GpBentoGrid, GpBentoItem } from '@generatedpixel/gp-ui';",
    exampleCode:
      '<gp-container maxWidth="xl">\n  <gp-row [columns]="12" gap="md">\n    <gp-col [span]="12" [md]="6" [lg]="4">Column A</gp-col>\n    <gp-col [span]="12" [md]="6" [lg]="8">Column B</gp-col>\n  </gp-row>\n</gp-container>',
    properties: [
      { name: 'columns', type: 'input<number>', default: '12', description: 'Number of CSS grid columns on <gp-row>.' },
      { name: 'gap', type: 'input<string | number>', default: "'md'", description: 'Spacing token or CSS length.' },
      {
        name: 'containerResponsive',
        type: 'input<boolean>',
        default: 'false',
        description: 'Switch breakpoints to CSS @container queries inside <gp-container>.'
      },
      { name: 'span / sm / md / lg / xl / xxl', type: "input<number | 'auto' | 'full'>", default: '12', description: 'Responsive column span on <gp-col>.' }
    ]
  }
];

export function getComponentDoc(slug: string): ComponentDocDefinition | undefined {
  const doc = componentDocs.find((item) => item.slug === slug);
  return doc ? withInheritedApi(doc) : undefined;
}

export function getAllComponentDocs(): ComponentDocDefinition[] {
  return componentDocs.map(withInheritedApi);
}
