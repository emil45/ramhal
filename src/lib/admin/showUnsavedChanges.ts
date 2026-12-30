import type { CollectionConfig, GlobalConfig } from 'payload'

const NOTICE = '/components/admin/shell/UnsavedChangesNotice#UnsavedChangesNotice'

/** Puts the "unsaved changes" notice beside the save button of a collection's edit page. */
export function showUnsavedChanges(config: CollectionConfig): CollectionConfig {
  const components = config.admin?.components
  return {
    ...config,
    admin: { ...config.admin, components: { ...components, edit: { ...components?.edit, beforeDocumentControls: [NOTICE] } } },
  }
}

/** The same for a global, whose config keeps its edit page's parts under another name. */
export function showUnsavedChangesInGlobal(config: GlobalConfig): GlobalConfig {
  const components = config.admin?.components
  return {
    ...config,
    admin: { ...config.admin, components: { ...components, elements: { ...components?.elements, beforeDocumentControls: [NOTICE] } } },
  }
}
