'use client';

import {
  ActionIcon,
  Card,
  Checkbox,
  Divider,
  Drawer,
  Loader,
  MantineThemeOverride,
  Menu,
  MenuDivider,
  Modal,
  NavLink,
  NumberFormatter,
  ScrollArea,
  ScrollAreaAutosize,
  Select,
  Text,
  Textarea,
  TextInput,
  Tooltip,
} from '@mantine/core';
import classes from './theme.module.css';
import classesMenu from './styles/menu.module.css';
import classesSelect from './styles/select.module.css';
import { DateInput } from '@mantine/dates';
import { ICON_WRAPPER_SIZE } from '@repo/constants';

const breakpoints = {
  sm: '48em', // or your custom value, e.g. '40em'
};

export const mantineTheme: MantineThemeOverride = {
  colors: {
    pri: [
      '#fef4e8',
      '#f2e7dc',
      '#decebc',
      '#cbb399',
      '#ba9c7b', // src light (4)
      '#b08e67',
      '#ac865c', // src dark (6)
      '#97734b',
      '#876640',
      '#775732',
    ],
  },

  primaryColor: 'pri',
  defaultRadius: 'md',
  primaryShade: { light: 4, dark: 6 },
  luminanceThreshold: 0.3,
  cursorType: 'pointer',
  activeClassName: classes.active,

  headings: { fontFamily: 'var(--font-default-heading)' },
  fontFamily: 'var(--font-default)',
  fontFamilyMonospace: 'var(--font-default-mono)',

  components: {
    Text: Text.extend({
      defaultProps: {
        inherit: true,
      },
    }),

    Select: Select.extend({
      classNames: classesSelect,
      defaultProps: {
        variant: 'filled',
        checkIconPosition: 'right',
        allowDeselect: false,
      },
      styles: {
        input: {
          backgroundColor: 'light-dark(var(--mantine-color-gray-0), var(--mantine-color-dark-9))',
          fontWeight: 500,
        },
        dropdown: {
          backgroundColor: 'light-dark(var(--mantine-color-gray-0), var(--mantine-color-dark-9))',
          padding: 'xs',
          border: '1px solid var(--mantine-color-default-border)',
        },
        option: {
          padding: '10px 10px',
          fontWeight: 500,
          fontSize: 'var(--mantine-font-size-sm)',
          borderRadius: 'var(--mantine-radius-default)',
        },
      },
    }),

    TextInput: TextInput.extend({
      defaultProps: {
        variant: 'filled',
        styles: {
          input: {
            backgroundColor: 'light-dark(var(--mantine-color-gray-1), var(--mantine-color-dark-8))',
            fontWeight: 500,
          },
        },
      },
    }),

    Textarea: Textarea.extend({
      defaultProps: {
        variant: 'filled',
        styles: {
          input: {
            backgroundColor: 'light-dark(var(--mantine-color-gray-1), var(--mantine-color-dark-8))',
            fontWeight: 500,
          },
        },
      },
    }),

    DateInput: DateInput.extend({
      defaultProps: {
        variant: 'filled',
        popoverProps: {
          styles: {
            dropdown: {
              padding: 5,
              backgroundColor:
                'light-dark(var(--mantine-color-gray-0), var(--mantine-color-dark-9))',
              border: '1px solid var(--mantine-color-default-border)',
            },
          },
        },
        styles: {
          input: {
            backgroundColor: 'light-dark(var(--mantine-color-gray-0), var(--mantine-color-dark-9))',
            fontWeight: 500,
          },
        },
      },
    }),

    //     TimePicker: TimePicker.extend({
    //   defaultProps: {
    //     variant: 'filled',
    //     styles: {
    //       input: {
    //         backgroundColor:
    //           'light-dark(var(--mantine-color-gray-1), var(--mantine-color-dark-8))',
    //         fontWeight: 500,
    //       },
    //     },
    //   },
    // }),

    //     DateTimePicker: DateTimePicker.extend({
    //   defaultProps: {
    //     variant: 'filled',
    //     styles: {
    //       input: {
    //         backgroundColor:
    //           'light-dark(var(--mantine-color-gray-1), var(--mantine-color-dark-8))',
    //         fontWeight: 500,
    //       },
    //     },
    //   },
    // }),

    // PasswordInput: PasswordInput.extend({
    //   defaultProps: {
    //     variant: 'filled',
    //     styles: {
    //       input: {
    //         backgroundColor:
    //           'light-dark(var(--mantine-color-gray-1), var(--mantine-color-dark-8))',
    //         fontWeight: 500,
    //       },
    //     },
    //   },
    // }),

    Checkbox: Checkbox.extend({
      defaultProps: {
        variant: 'filled',
        radius: 'var(--mantine-radius-default)',
        styles: {
          input: {
            borderColor: 'var(--mantine-color-default-border)',
            borderWidth: 2,
          },
        },
      },
    }),

    Menu: Menu.extend({
      classNames: classesMenu,
      defaultProps: {
        transitionProps: {
          enterDelay: 0,
          duration: 100,
          exitDuration: 100,
          exitDelay: 0,
        },
        overlayProps: { backgroundOpacity: 0.2, blur: 4 },
        shadow: 'xs',
      },
      styles: {
        dropdown: {
          overflow: 'hidden',
          padding: 'xs',
          backgroundColor: 'light-dark(var(--mantine-color-gray-0), var(--mantine-color-dark-9))',
          border: '1px solid var(--mantine-color-default-border)',
        },
        item: {
          padding: '10px 10px',
          overflow: 'hidden',
          fontWeight: 500,
          borderRadius: 'var(--mantine-radius-default)',
        },
        itemLabel: { fontSize: 'var(--mantine-font-size-sm)', fontWeight: 500 },
        divider: {
          borderColor: 'light-dark(var(--mantine-color-gray-2), var(--mantine-color-dark-8))',
        },
      },
    }),

    Card: Card.extend({
      defaultProps: {
        h: '100%',
      },
    }),

    Loader: Loader.extend({
      defaultProps: {
        type: 'dots',
        size: 'xs',
      },
    }),

    NavLink: NavLink.extend({
      defaultProps: {
        style: {
          borderRadius: 'var(--mantine-radius-md)',
          transition: '.2s all ease',
        },
      },
    }),

    ActionIcon: ActionIcon.extend({
      defaultProps: {
        style: {
          transition: '.2s all ease',
        },
      },
    }),

    Divider: Divider.extend({
      defaultProps: {
        size: 1,
        color: 'var(--mantine-color-default-border)',
      },
    }),

    MenuDivider: MenuDivider.extend({
      defaultProps: {
        style: {
          borderWidth: 0,
          borderTop: '1px solid var(--mantine-color-default-border)',
        },
      },
    }),

    ScrollArea: ScrollArea.extend({
      defaultProps: {
        type: 'auto',
        scrollbarSize: 8,
      },
      styles: {
        scrollbar: { zIndex: 10 },
        thumb: {
          backgroundColor: 'light-dark(var(--mantine-color-gray-4), var(--mantine-color-dark-6))',
          cursor: 'pointer',
        },
      },
    }),

    ScrollAreaAutosize: ScrollAreaAutosize.extend({
      defaultProps: {
        type: 'auto',
        scrollbarSize: 8,
      },
      styles: {
        scrollbar: { zIndex: 10 },
        thumb: {
          backgroundColor: 'light-dark(var(--mantine-color-dark-1), var(--mantine-color-dark-5))',
          cursor: 'pointer',
        },
      },
    }),

    NumberFormatter: NumberFormatter.extend({
      defaultProps: {
        thousandSeparator: true,
      },
    }),

    Drawer: Drawer.extend({
      defaultProps: {
        withCloseButton: false,
        transitionProps: {
          duration: 100,
        },
        overlayProps: { backgroundOpacity: 0.2, blur: 4 },
        // styles: {
        //   content: {
        //     backgroundColor: 'light-dark(var(--mantine-color-gray-0), var(--mantine-color-dark-9))',
        //   },
        // },
      },
    }),

    Tooltip: Tooltip.extend({
      defaultProps: {
        visibleFrom: 'md',
        withArrow: true,
        transitionProps: {
          duration: 100,
          transition: 'fade',
          exitDuration: 100,
          enterDelay: 500,
          exitDelay: 0,
        },
      },
    }),

    Modal: Modal.extend({
      defaultProps: {
        centered: true,
        withCloseButton: false,
        padding: 'lg',
        transitionProps: {
          enterDelay: 0,
          duration: 100,
          exitDuration: 100,
          exitDelay: 0,
          transition: 'fade',
        },
        overlayProps: { backgroundOpacity: 0.2, blur: 4 },
        styles: {
          content: {
            backgroundColor: 'light-dark(var(--mantine-color-body), var(--mantine-color-dark-9))',
          },
        },
      },
    }),
  },
};
