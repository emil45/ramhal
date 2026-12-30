export const NEW_SITE_NOTICE_CLOSED_KEY = 'new-site-notice-closed'

/**
 * Every visitor gets the same stored page, with the notice in it. The layout
 * runs this before the browser draws the notice, so whoever closed it never
 * sees it flash or the page jump. globals.css hides it by this attribute.
 */
export const HIDE_CLOSED_NEW_SITE_NOTICE = `if (localStorage.getItem('${NEW_SITE_NOTICE_CLOSED_KEY}')) document.documentElement.dataset.newSiteNotice = 'closed'`
