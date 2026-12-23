import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Helsinki Design System (hds-core, MIT): base tokens and the components this app uses.
import 'hds-core/lib/base.min.css'
import 'hds-core/lib/components/button/button.min.css'
import 'hds-core/lib/components/text-input/text-input.min.css'
import 'hds-core/lib/components/status-label/status-label.min.css'
import 'hds-core/lib/components/notification/notification.min.css'
import 'hds-core/lib/components/tag/tag.min.css'
import 'hds-core/lib/components/checkbox/checkbox.min.css'
import './index.css'
import Root from './Root.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
)
