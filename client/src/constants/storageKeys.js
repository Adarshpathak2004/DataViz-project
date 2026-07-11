// localStorage survives browser restarts (Remember Me); sessionStorage clears
// when the tab/browser closes. Auth persistence picks one of these two at
// login time — see context/AuthContext.jsx.
export const TOKEN_KEY = "dataviz_token";
export const THEME_KEY = "dataviz-theme";
