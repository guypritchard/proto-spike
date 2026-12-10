export const defaults = { control: 'Button', name: 'ReviewAction', label: 'Review draft', help: 'Try this in context.', options: 'Compact, Spacious', variant: 'primary', disabled: false, error: false };

export function workshopOutput(config) {
  const q = value => JSON.stringify(value);
  const options = config.options.split(',').map(s => s.trim()).filter(Boolean);
  const choices = options.length ? options : ['Option'];
  const optionData = choices.map((label, index) => ({ value: `option-${index + 1}`, label }));
  let body;
  if (config.control === 'TextInput') {
    body = `<Field id="workshop-field" label={${q(config.label)}} hint={${q(config.help)}}${config.error ? ` error="Please check this value."` : ''}>\n      {props => <TextInput {...props}${config.disabled ? ' disabled' : ''} />}\n    </Field>`;
  } else if (config.control === 'SegmentedControl') {
    body = `<SegmentedControl label={${q(config.label)}} options={${JSON.stringify(optionData)}} defaultValue="option-1"${config.disabled ? ' disabled' : ''} />`;
  } else {
    body = `<Button variant={${q(config.variant)}}${config.disabled ? ' disabled' : ''}>{${q(config.label)}}</Button>`;
  }
  const imports = config.control === 'TextInput' ? 'Field, TextInput' : config.control === 'SegmentedControl' ? 'SegmentedControl' : 'Button';
  const jsx = `import { ${imports} } from 'proto-spike/controls';\nimport 'proto-spike/blueprint.css';\nimport 'proto-spike/controls.css';\n\nexport function Example() {\n  return <section data-ux-proposed data-ux-id="example-control">\n    ${body}\n  </section>;\n}`;
  const brief = `Implement a proposed control called ${q(config.name)} using ${config.control} as a starting point.\nLabel: ${q(config.label)}. Help/context: ${q(config.help)}. Options: ${q(choices.join(', '))}.\nStates: disabled=${config.disabled}, error=${config.error}, variant=${config.variant}.\nDefine the intended interactions, keyboard behavior, validation, empty and edge states with the host team. Preserve host handlers and data; use existing proto-spike/controls imports and scoped blueprint.css and controls.css in a data-ux-proposed WIP region. Give targets stable data-ux-id anchors. Do not silently promote the spike.\nNovel behavior requires agent implementation, not this template. Add focused semantic and keyboard tests, then validate on the actual host including narrow viewports and accessibility. Export local annotations for handoff.`;
  return { jsx, brief, optionData };
}
