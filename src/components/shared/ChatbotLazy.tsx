'use client'

import dynamic from 'next/dynamic'

/**
 * The chat assistant, loaded after the page instead of in its first bundle. Its launcher is a
 * fixed-position button, so appearing a moment later does not move the page.
 */
export const Chatbot = dynamic(() => import('./Chatbot').then(m => m.Chatbot), { ssr: false })
