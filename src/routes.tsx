import PDFTranslator from './pages/PDFTranslator';
import type { ReactNode } from 'react';

interface RouteConfig {
  name: string;
  path: string;
  element: ReactNode;
  visible?: boolean;
}

const routes: RouteConfig[] = [
  {
    name: 'PDF翻译器',
    path: '/',
    element: <PDFTranslator />
  }
];

export default routes;