import React, { useSyncExternalStore } from 'react';
import DefaultNavbarItem from '@theme/NavbarItem/DefaultNavbarItem';
import { dashboardPath } from '@site/scripts/dashboard-link';

// A navbar link that changes for a visitor signed in to the SFTP To Go
// dashboard: `whenSignedIn: 'hide'` hides it ("Sign in"), and
// `whenSignedIn: 'dashboard'` turns it into a Dashboard link to
// `dashboardBaseUrl` plus the dashboard path ("Free trial").
//
// The pages are rendered at build time for a signed-out visitor, so the server
// render and hydration always show the link as configured; React then
// re-renders with the cookie's value. Items mounted later, such as the mobile
// menu's, read the cookie straight away. Signing in or out elsewhere shows
// when the visitor comes back to this page: another tab (focus, visibility)
// or the back button (a page restored from the back/forward cache).

function subscribe(onChange) {
  window.addEventListener('focus', onChange);
  window.addEventListener('pageshow', onChange);
  document.addEventListener('visibilitychange', onChange);
  return () => {
    window.removeEventListener('focus', onChange);
    window.removeEventListener('pageshow', onChange);
    document.removeEventListener('visibilitychange', onChange);
  };
}

function readDashboardPath() {
  try {
    return dashboardPath(document.cookie);
  } catch {
    // Cookies blocked: show the signed-out navbar.
    return null;
  }
}

const signedOut = () => null;

function ChevronRight() {
  return (
    <svg
      className="navbar-dashboard-link__icon"
      aria-hidden="true"
      focusable="false"
      width="1em"
      height="1em"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round">
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

export default function SignedInSwapNavbarItem({
  whenSignedIn,
  dashboardBaseUrl = '',
  ...props
}) {
  const path = useSyncExternalStore(subscribe, readDashboardPath, signedOut);
  if (path === null || (whenSignedIn !== 'hide' && whenSignedIn !== 'dashboard')) {
    return <DefaultNavbarItem {...props} />;
  }
  if (whenSignedIn === 'hide') {
    return null;
  }
  const { to, href, label, html, ...rest } = props;
  return (
    <DefaultNavbarItem
      {...rest}
      to={`${dashboardBaseUrl}${path}`}
      label={
        <span className="navbar-dashboard-link">
          Dashboard
          <ChevronRight />
        </span>
      }
    />
  );
}
