const paths = {
  download: 'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  pin: 'M20 10q0 5-8 12Q4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  minimal: 'M3 5h18M3 12h18M3 19h18',
  mouse: 'M5 9a7 7 0 0 1 14 0v6a7 7 0 0 1-14 0zM12 7v4',
  mail: 'M2 5h20v14H2zM2 6l10 8L22 6',
  save: 'M2 20v-2a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v2M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M19 6v6m-3-3h6',
}
export const icon = (k) =>
  `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`
export const logo =
  '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 60 44" fill="#eac68a"><path d="M0 3h17v1h-5l10 16 9-16h-5V3h12v1h-4L23 22v13h5v1H11v-1h6V22L5 4H0Z"/><path d="M24 42v-1h4V21l2-4v24h4v1zm8-29 3-5 9 24L54 8h6v1h-2v32h2v1H46v-1h6V17L42 43z"/></svg>'
