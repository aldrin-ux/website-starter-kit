import {defineArrayMember, defineField, defineType} from 'sanity'

/**
 * Singleton: business-wide details. Leave a field empty to hide it on the site.
 * Only enter details the client has verified.
 */
export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Site settings',
  type: 'document',
  groups: [
    {name: 'contact', title: 'Contact', default: true},
    {name: 'local', title: 'Local business'},
    {name: 'form', title: 'Contact form'},
  ],
  fields: [
    defineField({
      name: 'email',
      type: 'string',
      group: 'contact',
      description: 'Shown on Contact and in the footer. Leave empty to hide.',
      validation: (rule) => rule.email(),
    }),
    defineField({name: 'phone', type: 'string', group: 'contact', description: 'Leave empty to hide.'}),
    defineField({
      name: 'location',
      type: 'string',
      group: 'contact',
      description: 'Short location shown in page headers, e.g. "Denver, Colorado".',
    }),
    defineField({
      name: 'social',
      title: 'Social profiles',
      type: 'array',
      group: 'contact',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'socialLink',
          fields: [
            defineField({name: 'label', type: 'string', validation: (rule) => rule.required()}),
            defineField({
              name: 'url',
              title: 'URL',
              type: 'url',
              validation: (rule) => rule.required().uri({scheme: ['https']}),
            }),
          ],
          preview: {select: {title: 'label', subtitle: 'url'}},
        }),
      ],
    }),
    defineField({
      name: 'businessType',
      type: 'string',
      group: 'local',
      initialValue: 'Organization',
      description:
        'For local search. Keep "Organization" for online-only businesses. Use a schema.org LocalBusiness type (e.g. LocalBusiness, HomeAndConstructionBusiness, Restaurant, HealthAndBeautyBusiness) with an address or phone to publish local business data.',
    }),
    defineField({
      name: 'address',
      type: 'object',
      group: 'local',
      fields: [
        defineField({name: 'street', type: 'string'}),
        defineField({name: 'city', type: 'string'}),
        defineField({name: 'region', title: 'State / province', type: 'string'}),
        defineField({name: 'postalCode', type: 'string'}),
        defineField({name: 'country', type: 'string'}),
      ],
    }),
    defineField({
      name: 'hours',
      title: 'Opening hours',
      type: 'array',
      group: 'local',
      of: [defineArrayMember({type: 'string'})],
      description: 'One line each, e.g. "Mo-Fr 08:00-17:00".',
    }),
    defineField({name: 'areaServed', type: 'string', group: 'local', description: 'e.g. "Denver metro area".'}),
    defineField({
      name: 'budgetRanges',
      title: 'Budget ranges',
      type: 'array',
      group: 'form',
      of: [defineArrayMember({type: 'string'})],
      description:
        'Options in the contact form\'s "Estimated budget" field. Leave empty to hide the field. "To be discussed" is added automatically.',
    }),
  ],
  preview: {prepare: () => ({title: 'Site settings'})},
})
