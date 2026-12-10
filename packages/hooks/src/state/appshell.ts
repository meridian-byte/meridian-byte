import { useStoreAppshell } from '@repo/store';

export const useAppshellActions = () => {
  const navbar = useStoreAppshell((s) => s.appshell?.navbar);
  const navbarChild = useStoreAppshell((s) => s.appshell?.child.navbar);
  const aside = useStoreAppshell((s) => s.appshell?.aside);
  const asideChild = useStoreAppshell((s) => s.appshell?.child.aside);
  const toggleNavbar = useStoreAppshell((s) => s.toggleNavbar);
  const toggleNavbarChild = useStoreAppshell((s) => s.toggleNavbarChild);
  const openAside = useStoreAppshell((s) => s.openAside);
  const closeAside = useStoreAppshell((s) => s.closeAside);
  const openAsideChild = useStoreAppshell((s) => s.openAsideChild);
  const closeAsideChild = useStoreAppshell((s) => s.closeAsideChild);

  const navbarToggle = () => {
    if (navbar === undefined) return;
    if (navbar === null) return;

    toggleNavbar();
  };

  const navbarChildToggle = () => {
    if (navbar === undefined) return;
    if (navbar === null) return;

    toggleNavbarChild();
  };

  const asideOpen = (v: string) => {
    if (aside === undefined) return;
    if (aside === null) return;

    openAside(v);
  };

  const asideClose = () => {
    if (aside === undefined) return;
    if (aside === null) return;

    closeAside();
  };

  const asideChildOpen = (v: string) => {
    if (aside === undefined) return;
    if (aside === null) return;

    openAsideChild(v);
  };

  const asideChildClose = () => {
    if (aside === undefined) return;
    if (aside === null) return;

    closeAsideChild();
  };

  return {
    navbar,
    navbarChild,
    aside,
    asideChild,
    navbarToggle,
    navbarChildToggle,
    asideOpen,
    asideClose,
    asideChildOpen,
    asideChildClose,
  };
};
