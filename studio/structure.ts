import type {StructureResolver} from 'sanity/structure'

const ordered = (S: Parameters<StructureResolver>[0], type: string, title: string) =>
  S.documentTypeListItem(type)
    .title(title)
    .child(S.documentTypeList(type).title(title).defaultOrdering([{field: 'order', direction: 'asc'}]))

export const structure: StructureResolver = (S) =>
  S.list()
    .title('Content')
    .items([
      S.listItem()
        .title('Site settings')
        .id('siteSettings')
        .child(S.document().schemaType('siteSettings').documentId('siteSettings')),
      S.divider(),
      ordered(S, 'project', 'Projects'),
      ordered(S, 'service', 'Services'),
      ordered(S, 'package', 'Packages'),
      S.divider(),
      ordered(S, 'testimonial', 'Testimonials'),
      ordered(S, 'clientLogo', 'Client logos'),
      ordered(S, 'stat', 'Stats'),
      ordered(S, 'faq', 'FAQs'),
      S.divider(),
      ordered(S, 'feature', 'Features'),
      ordered(S, 'processStep', 'Process steps'),
      ordered(S, 'practice', 'How we work'),
      ordered(S, 'value', 'Values'),
      ordered(S, 'audience', 'Who we help'),
      ordered(S, 'teamMember', 'Team'),
      S.divider(),
      S.documentTypeListItem('page').title('Pages'),
      S.documentTypeListItem('post').title('Blog posts'),
    ])
