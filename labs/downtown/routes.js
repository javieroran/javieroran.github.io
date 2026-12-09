// The public site's addresses, in one place. Every door, switcher and signature of the chosen labs reads them here,
// so the labs and the published pages always lead to the same site.
export const ROUTES={home:'/',work:'/work/',about:'/about/',archive:'/archive/',fragiles:'/fragiles/',contact:'/contact/'};
// The switcher, in its final order: [label, address].
export const SITE=[['View Films',ROUTES.work],['About',ROUTES.about],['Archive',ROUTES.archive],['Frágiles',ROUTES.fragiles],['Contact',ROUTES.contact]];
// A switcher for the page at `here` (one of the addresses above): the current one is marked, not linked away.
export const switcher=here=>SITE.map(([t,h])=>h===here?`<a href="${h}" aria-current="page">${t}</a>`:`<a href="${h}">${t}</a>`).join('');
