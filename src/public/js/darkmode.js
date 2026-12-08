export const updateTheme = () => {
  const hour = new Date().getHours();
  const isDay = hour >= 6 && hour < 18;

  document.documentElement.setAttribute("data-theme", isDay ? "light" : "dark");
};
