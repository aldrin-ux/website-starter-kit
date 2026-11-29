import {defineArrayMember, defineField, defineType} from 'sanity'

/** A capability. Primary services get the large rows; secondary ones sit in the "Also" line. */
export const service = defineType({
  name: 'service',
  title: 'Service',
  type: 'document',
  fields: [
    defineField({name: 'name', type: 'string', validation: (rule) => rule.required()}),
    defineField({
      name: 'tier',
      type: 'string',
      options: {
        list: [
          {title: 'Primary (large row)', value: 'primary'},
          {title: 'Secondary ("Also" line)', value: 'secondary'},
        ],
        layout: 'radio',
      },
      initialValue: 'primary',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'summary',
      type: 'text',
      rows: 2,
      hidden: ({document}) => document?.tier === 'secondary',
    }),
    defineField({
      name: 'items',
      title: 'What it includes',
      type: 'array',
      of: [defineArrayMember({type: 'string'})],
      hidden: ({document}) => document?.tier === 'secondary',
    }),
    defineField({name: 'order', type: 'number', initialValue: 10}),
  ],
  orderings: [{title: 'Display order', name: 'orderAsc', by: [{field: 'order', direction: 'asc'}]}],
  preview: {select: {title: 'name', subtitle: 'tier'}},
})
