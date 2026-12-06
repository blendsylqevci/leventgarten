import { cache } from 'react'
import { getCMS, getPublished, isPreview } from './content'
import {
  LOCAL_PORTFOLIO_COMPARISON_SLUGS,
  LOCAL_PORTFOLIO_PROJECT_SLUGS,
  isLocalPortfolioComparison,
  isLocalPortfolioProject,
  publishedComparison,
  publishedProject,
} from './portfolio-visibility'

export const getPortfolioProjects = cache(async () => {
  const published = (await getPublished('projects')).filter(publishedProject)
  if (!isPreview) return published
  const local = await (await getCMS()).find({
    collection: 'projects',
    where: { slug: { in: [...LOCAL_PORTFOLIO_PROJECT_SLUGS] } },
    limit: LOCAL_PORTFOLIO_PROJECT_SLUGS.length,
    depth: 3,
    draft: true,
    overrideAccess: true,
  })
  const projects = new Map(published.map(project => [project.slug, project]))
  for (const project of local.docs) {
    if (isLocalPortfolioProject(project, isPreview)) projects.set(project.slug, project)
  }
  return [...projects.values()]
})

export const getPortfolioComparisons = cache(async () => {
  const published = (await getPublished('comparisons')).filter(publishedComparison)
  if (!isPreview) return published
  const local = await (await getCMS()).find({
    collection: 'comparisons',
    where: { slug: { in: [...LOCAL_PORTFOLIO_COMPARISON_SLUGS] } },
    limit: LOCAL_PORTFOLIO_COMPARISON_SLUGS.length,
    depth: 1,
    draft: true,
    overrideAccess: true,
  })
  const comparisons = new Map(published.map(comparison => [comparison.slug, comparison]))
  for (const comparison of local.docs) {
    if (isLocalPortfolioComparison(comparison, isPreview)) comparisons.set(comparison.slug, comparison)
  }
  return [...comparisons.values()]
})
