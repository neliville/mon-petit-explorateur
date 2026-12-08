// Routage par hash : compatible GitHub Pages et hors connexion (aucune réécriture serveur nécessaire).
import { useEffect, useState } from 'preact/hooks';

const parse = () => {
  const raw = window.location.hash.replace(/^#/, '') || '/';
  const [path, query = ''] = raw.split('?');
  return { path, parts: path.split('/').filter(Boolean), query: new URLSearchParams(query) };
};

export function useRoute() {
  const [route, setRoute] = useState(parse);
  useEffect(() => {
    const onChange = () => {
      setRoute(parse());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}

export const navigate = (path) => {
  window.location.hash = path;
};

export const back = (fallback = '/') => {
  if (window.history.length > 1) window.history.back();
  else navigate(fallback);
};
