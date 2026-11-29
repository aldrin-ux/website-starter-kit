import {defineArrayMember, defineField, defineType} from 'sanity'

const order = defineField({name: 'order', type: 'number', initialValue: 10, description: 'Lower numbers show first.'})
const orderings = [{title: 'Display order', name: 'orderAsc', by: [{field: 'order', direction: 'asc' as const}]}]
const verified = defineField({
  name: 'verified',
  type: 'boolean',
  initialValue: false,
  description: 'Only verified items appear on the site. Tick only with the client\'s written approval.',
})

const titledItem = (name: string, title: string) =>
  defineType({
    name,
    title,
    type: 'document',
    fields: [
      defineField({name: 'title', type: 'string', validation: (rule) => rule.required()}),
      defineField({name: 'body', type: 'text', rows: 3, validation: (rule) => rule.required()}),
      order,
    ],
    orderings,
    preview: {select: {title: 'title', subtitle: 'body'}},
  })

/** Process timeline steps (Home, Services). */
export const processStep = titledItem('processStep', 'Process step')
/** Values grid (About). */
export const value = titledItem('value', 'Value')
/** "Who we help" (About). */
export const audience = titledItem('audience', 'Audience')
/** Feature / benefit grid (Home). */
export const feature = titledItem('feature', 'Feature')

/** "How we work" list beside the process timeline. */
export const practice = defineType({
  name: 'practice',
  title: 'Practice',
  type: 'document',
  fields: [defineField({name: 'text', type: 'string', validation: (rule) => rule.required()}), order],
  orderings,
  preview: {select: {title: 'text'}},
})

export const faq = defineType({
  name: 'faq',
  title: 'FAQ',
  type: 'document',
  fields: [
    defineField({name: 'question', type: 'string', validation: (rule) => rule.required()}),
    defineField({name: 'answer', type: 'text', rows: 4, validation: (rule) => rule.required()}),
    order,
  ],
  orderings,
  preview: {select: {title: 'question', subtitle: 'answer'}},
})

export const testimonial = defineType({
  name: 'testimonial',
  title: 'Testimonial',
  type: 'document',
  fields: [
    defineField({name: 'quote', type: 'text', rows: 4, description: 'Word for word, as approved by the client.', validation: (rule) => rule.required()}),
    defineField({name: 'name', type: 'string', validation: (rule) => rule.required()}),
    defineField({name: 'role', type: 'string'}),
    defineField({name: 'company', type: 'string'}),
    verified,
    order,
  ],
  orderings,
  preview: {
    select: {title: 'name', subtitle: 'quote', verified: 'verified'},
    prepare: ({title, subtitle, verified: v}) => ({title: `${v ? '' : '[Not shown] '}${title}`, subtitle}),
  },
})

export const clientLogo = defineType({
  name: 'clientLogo',
  title: 'Client logo',
  type: 'document',
  fields: [
    defineField({name: 'name', type: 'string', validation: (rule) => rule.required()}),
    defineField({name: 'logo', type: 'image', description: 'SVG or transparent PNG. Without one, the name shows as text.'}),
    defineField({name: 'url', type: 'url'}),
    verified,
    order,
  ],
  orderings,
  preview: {
    select: {title: 'name', media: 'logo', verified: 'verified'},
    prepare: ({title, media, verified: v}) => ({title: `${v ? '' : '[Not shown] '}${title}`, media}),
  },
})

export const stat = defineType({
  name: 'stat',
  title: 'Stat',
  type: 'document',
  fields: [
    defineField({name: 'value', type: 'string', description: 'e.g. "120+" or "12 years". Never round up.', validation: (rule) => rule.required()}),
    defineField({name: 'label', type: 'string', validation: (rule) => rule.required()}),
    defineField({name: 'source', type: 'string', description: 'Where the number comes from.', validation: (rule) => rule.required()}),
    verified,
    order,
  ],
  orderings,
  preview: {
    select: {value: 'value', label: 'label', verified: 'verified'},
    prepare: ({value: val, label, verified: v}) => ({title: `${v ? '' : '[Not shown] '}${val}`, subtitle: label}),
  },
})

export const pricingPackage = defineType({
  name: 'package',
  title: 'Package',
  type: 'document',
  fields: [
    defineField({name: 'name', type: 'string', validation: (rule) => rule.required()}),
    defineField({name: 'price', type: 'string', description: 'e.g. "From $1,500". Leave empty to hide.'}),
    defineField({name: 'priceNote', type: 'string', description: 'e.g. "one-time" or "per month".'}),
    defineField({name: 'summary', type: 'text', rows: 2}),
    defineField({name: 'features', title: 'What it includes', type: 'array', of: [defineArrayMember({type: 'string'})]}),
    defineField({name: 'highlighted', type: 'boolean', initialValue: false}),
    order,
  ],
  orderings,
  preview: {select: {title: 'name', subtitle: 'price'}},
})

export const teamMember = defineType({
  name: 'teamMember',
  title: 'Team member',
  type: 'document',
  fields: [
    defineField({name: 'name', type: 'string', validation: (rule) => rule.required()}),
    defineField({name: 'role', type: 'string'}),
    defineField({name: 'bio', type: 'text', rows: 3}),
    defineField({
      name: 'photo',
      type: 'image',
      options: {hotspot: true},
      fields: [defineField({name: 'alt', title: 'Alt text', type: 'string'})],
    }),
    order,
  ],
  orderings,
  preview: {select: {title: 'name', subtitle: 'role', media: 'photo'}},
})
