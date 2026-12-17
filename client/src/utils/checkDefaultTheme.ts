export const checkDefaultTheme = (): 'light' | 'dark' => {
  if (typeof window === 'undefined') return 'light';
  const savedTheme = localStorage.getItem('themeMode');
  const theme =
    savedTheme === 'dark' || savedTheme === 'light' ? savedTheme : 'light';
  const html = document.querySelector('html');
  if (html) {
    html.classList.remove('light', 'dark');
    html.classList.add(theme);
  }
  return theme;
};
