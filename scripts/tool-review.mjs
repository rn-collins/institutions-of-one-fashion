const reviewStates = [
  ['unreviewed', 'Not reviewed'],
  ['documented', 'Scope documented for this step'],
  ['outside-scope', 'Outside documented scope'],
  ['needs-follow-up', 'Unclear or needs follow-up'],
  ['not-applicable', 'Not applicable'],
];

export const toolReview = {
  CO03: {
    intro: 'Use one image and one proposed publication. Document the scope of source-image handling separately from the final use. Recording credit or an internal sign-off does not resolve either question.',
    fields: [
      ['source_handling', 'Permission for the planned handling of the source image (including edits or upload to an AI tool, if applicable)'],
      ['publication_use', 'Permission for the exact publication use (for example editorial coverage or a paid campaign)'],
    ],
    noteHint: 'Note the unresolved question, the role responsible for following up, and what use should wait. Use roles or reference IDs rather than names, client details or contract text.',
    link: ['Read the runway image dossier', '/packages/co03'],
  },
  CO08: {
    intro: 'Record source permissions and human creative choices separately. A detailed process record helps people review what happened. It is not proof of ownership or permission to use an input.',
    fields: [
      ['input_use', 'Permission for the planned use of the source material'],
      ['intended_use', 'Permission for the intended use of the resulting work'],
    ],
    noteHint: 'Record a human choice or edit, which contributor should be credited, and what question still needs review. Leave out confidential prompts, client details and contract text.',
    link: ['Read the generative AI dossier', '/packages/co08'],
  },
};

export const reviewFields = (tool, esc) => toolReview[tool.id].fields.map(([name, label]) => `<label>${esc(label)}<select name="${name}" data-state-label="${esc(label)}">${reviewStates.map(([value, text]) => `<option value="${value}">${text}</option>`).join('')}</select></label>`).join('');
