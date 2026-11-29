import {defineArrayMember, defineField, defineType} from 'sanity'

const imageWithHotspot = {type: 'image' as const, options: {hotspot: true}}

/** A portfolio project. Its case study page lives at /work/<slug>/. */
export const project = defineType({
  name: 'project',
  title: 'Project',
  type: 'document',
  groups: [
    {name: 'card', title: 'Card', default: true},
    {name: 'caseStudy', title: 'Case study'},
  ],
  fields: [
    defineField({name: 'name', type: 'string', group: 'card', validation: (rule) => rule.required()}),
    defineField({
      name: 'slug',
      type: 'slug',
      group: 'card',
      options: {source: 'name', maxLength: 64},
      description: 'Used in the case study URL: /work/<slug>/',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'category',
      type: 'string',
      group: 'card',
      description: 'Short label, e.g. "Web · E-commerce".',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'status',
      type: 'string',
      group: 'card',
      description: 'e.g. "In development". Leave empty if launched.',
    }),
    defineField({
      name: 'summary',
      type: 'text',
      rows: 3,
      group: 'card',
      validation: (rule) => rule.required().max(280),
    }),
    defineField({
      name: 'scope',
      title: 'Confirmed scope',
      type: 'array',
      group: 'card',
      of: [defineArrayMember({type: 'string'})],
      description: 'Only work actually done and confirmed by the client.',
    }),
    defineField({
      name: 'url',
      title: 'Live site',
      type: 'url',
      group: 'card',
      validation: (rule) => rule.uri({scheme: ['https', 'http']}),
    }),
    defineField({
      name: 'image',
      title: 'Main image',
      ...imageWithHotspot,
      group: 'card',
      fields: [
        defineField({
          name: 'alt',
          title: 'Alt text',
          type: 'string',
          validation: (rule) => rule.required(),
        }),
      ],
    }),
    defineField({
      name: 'placeholderLabel',
      type: 'string',
      group: 'card',
      description: 'Shown inside the placeholder while there is no main image.',
    }),
    defineField({
      name: 'order',
      type: 'number',
      group: 'card',
      description: 'Lower numbers show first.',
      initialValue: 10,
    }),
    defineField({
      name: 'caseStudy',
      title: 'Case study',
      type: 'object',
      group: 'caseStudy',
      description:
        'The case study page stays hidden from search engines until both Brief and Approach are filled.',
      fields: [
        defineField({
          name: 'brief',
          type: 'text',
          rows: 4,
          description: 'What the client needed. Two to four sentences.',
        }),
        defineField({
          name: 'approach',
          type: 'array',
          of: [defineArrayMember({type: 'text', rows: 4})],
          description: 'How the work was done — two or three short paragraphs.',
        }),
        defineField({
          name: 'gallery',
          type: 'array',
          of: [
            defineArrayMember({
              type: 'object',
              name: 'galleryItem',
              fields: [
                defineField({name: 'image', ...imageWithHotspot, description: 'Leave empty to show a labelled placeholder.'}),
                defineField({name: 'alt', title: 'Alt text', type: 'string', validation: (rule) => rule.required()}),
                defineField({name: 'label', type: 'string', validation: (rule) => rule.required()}),
                defineField({name: 'wide', title: 'Full width', type: 'boolean', initialValue: false}),
              ],
              preview: {
                select: {title: 'label', media: 'image', wide: 'wide'},
                prepare: ({title, media, wide}) => ({
                  title,
                  subtitle: `${wide ? 'Full width' : 'Half width'}${media ? '' : ' · placeholder'}`,
                  media,
                }),
              },
            }),
          ],
        }),
        defineField({
          name: 'outcome',
          type: 'text',
          rows: 3,
          description:
            'Optional. Only real, client-approved information — never estimates or invented results.',
        }),
      ],
    }),
  ],
  orderings: [{title: 'Display order', name: 'orderAsc', by: [{field: 'order', direction: 'asc'}]}],
  preview: {
    select: {title: 'name', subtitle: 'category', media: 'image'},
  },
})
