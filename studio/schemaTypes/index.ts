import {siteSettings} from './siteSettings'
import {project} from './project'
import {service} from './service'
import {
  processStep,
  practice,
  value,
  audience,
  feature,
  faq,
  testimonial,
  clientLogo,
  stat,
  pricingPackage,
  teamMember,
} from './listItems'
import {page, post} from './pages'

export const schemaTypes = [
  siteSettings,
  project,
  service,
  processStep,
  practice,
  value,
  audience,
  feature,
  faq,
  testimonial,
  clientLogo,
  stat,
  pricingPackage,
  teamMember,
  page,
  post,
]

/** Document types that exist exactly once. */
export const singletonTypes = new Set(['siteSettings'])
