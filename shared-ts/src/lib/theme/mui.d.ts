// mui.d.ts or theme.d.ts
import '@mui/material/styles';

declare module '@mui/material/styles' {
  // Extend the TypeText interface
  interface TypeText {
    ternary?: string;
    fourth?: string;
  }

  // Extend the TypeBackground interface (if you also added custom background properties)
  interface TypeBackground {
    ternary?: string;
  }

  // Extend the Palette interface for custom palette properties
  interface Palette {
    custom: {
      border: string;
      placeholder: string;
    };
  }

  interface PaletteOptions {
    custom?: {
      border?: string;
      placeholder?: string;
    };
  }
}