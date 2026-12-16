import ComponentTypes from '@theme-original/NavbarItem/ComponentTypes';
import SignedInSwapNavbarItem from '@theme/NavbarItem/SignedInSwapNavbarItem';

// Navbar item types of our own, usable in docusaurus.config.js as
// `type: 'custom-<name>'`.
export default {
  ...ComponentTypes,
  'custom-signedInSwap': SignedInSwapNavbarItem,
};
