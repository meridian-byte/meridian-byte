import { useStoreAppshell } from '@repo/store';

export const useAppshellActions = () => {
  const navbar = useStoreAppshell((s) => s.appshell?.navbar);
  const toggleNavbar = useStoreAppshell((s) => s.toggleNavbar);
  const aside = useStoreAppshell((s) => s.appshell?.aside);
  const toggleAside = useStoreAppshell((s) => s.toggleAside);
  const navbarChild = useStoreAppshell((s) => s.appshell?.child.navbar);
  const toggleNavbarChild = useStoreAppshell((s) => s.toggleNavbarChild);
  const asideChild = useStoreAppshell((s) => s.appshell?.child.aside);
  const toggleAsideChild = useStoreAppshell((s) => s.toggleAsideChild);

  const navbarToggle = () => {
    if (navbar === undefined) return;
    if (navbar === null) return;

    toggleNavbar();
  };

  const asideToggle = () => {
    if (aside === undefined) return;
    if (aside === null) return;

    toggleAside();
  };

  const navbarChildToggle = () => {
    if (navbar === undefined) return;
    if (navbar === null) return;

    toggleNavbarChild();
  };

  const asideChildToggle = () => {
    if (aside === undefined) return;
    if (aside === null) return;

    toggleAsideChild();
  };

  return {
    navbar,
    navbarChild,
    aside,
    asideChild,
    navbarToggle,
    asideToggle,
    navbarChildToggle,
    asideChildToggle,
  };
};
