const TOKEN_KEY = "access_token";
const TOKEN_EVENT = "auth:token-changed";

const tokenStorage = {
  get() {
    return sessionStorage.getItem(TOKEN_KEY);
  },

  set(token) {
    sessionStorage.setItem(TOKEN_KEY, token);
    window.dispatchEvent(new Event(TOKEN_EVENT));
  },

  clear() {
    sessionStorage.removeItem(TOKEN_KEY);
    window.dispatchEvent(new Event(TOKEN_EVENT));
  },

  subscribe(listener) {
    window.addEventListener(TOKEN_EVENT, listener);

    return () => {
      window.removeEventListener(TOKEN_EVENT, listener);
    };
  },
};

export default tokenStorage;
