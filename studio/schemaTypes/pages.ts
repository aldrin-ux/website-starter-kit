import {defineArrayMember, defineField, defineType} from 'sanity'

/** Heading + paragraphs, shared by pages and posts. */
const sections = defineField({
  name: 'sections',
  type: 'array',
  of: [
    defineArrayMember({
      type: 'object',
      name: 'section',
      fields: [
        defineField({name: 'heading', type: 'string'}),
        defineField({name: 'body', title: 'Paragraphs', type: 'array', of: [defineArrayMember({type: 'text', rows: 4})]}),
      ],
      preview: {select: {title: 'heading', body: 'body'}, prepare: ({title, body}) => ({title: title || '(no heading)', subtitle: body?.[0]})},
    }),
  ],
})

/** Simple text page at /<slug>/: privacy policy, terms, info pages. */
export const page = defineType({
  name: 'page',
  title: 'Page',
  type: 'document',
  fields: [
    defineField({name: 'title', type: 'string', validation: (rule) => rule.required()}),
    defineField({
      name: 'slug',
      type: 'slug',
      options: {source: 'title', maxLength: 64},
      description: 'The page address: /<slug>/. Must not be about, services, work, contact or blog.',
      validation: (rule) => rule.required(),
    }),
    defineField({name: 'description', type: 'string', description: 'For search results and link previews.'}),
    defineField({name: 'updated', title: 'Last updated', type: 'date'}),
    sections,
  ],
  preview: {select: {title: 'title', subtitle: 'slug.current'}},
})

/** Blog post at /blog/<slug>/ (only built when the blog module is on). */
export const post = defineType({
  name: 'post',
  title: 'Blog post',
  type: 'document',
  fields: [
    defineField({name: 'title', type: 'string', validation: (rule) => rule.required()}),
    defineField({name: 'slug', type: 'slug', options: {source: 'title', maxLength: 80}, validation: (rule) => rule.required()}),
    defineField({name: 'date', type: 'date', validation: (rule) => rule.required()}),
    defineField({name: 'excerpt', type: 'text', rows: 2, validation: (rule) => rule.required().max(240)}),
    defineField({
      name: 'cover',
      type: 'image',
      options: {hotspot: true},
      fields: [defineField({name: 'alt', title: 'Alt text', type: 'string'})],
    }),
    sections,
  ],
  orderings: [{title: 'Newest first', name: 'dateDesc', by: [{field: 'date', direction: 'desc'}]}],
  preview: {select: {title: 'title', subtitle: 'date', media: 'cover'}},
})
