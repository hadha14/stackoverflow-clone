declare module '*.css';
declare module '*.scss';
declare module '*.module.css';
declare module '*.module.scss';
declare module '*.svg';

// Optional: typed CSS modules
interface CSSModule { [className: string]: string }
declare const cssModule: CSSModule;
export default cssModule;
