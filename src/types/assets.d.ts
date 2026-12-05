declare module '*.jpg' {
  const value: string | { uri: string; default?: string };
  export default value;
}

declare module '*.jpeg' {
  const value: string | { uri: string; default?: string };
  export default value;
}

declare module '*.png' {
  const value: string | { uri: string; default?: string };
  export default value;
}

declare module '*.webp' {
  const value: string | { uri: string; default?: string };
  export default value;
}
