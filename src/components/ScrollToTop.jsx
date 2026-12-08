import { useEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

const getHashId = (hash) => {
  const rawId = hash.slice(1);

  try {
    return decodeURIComponent(rawId);
  } catch {
    return rawId;
  }
};

export default function ScrollToTop() {
  const { pathname, search, hash } = useLocation();
  const params = new URLSearchParams(search);
  const studyView = pathname === '/' ? [params.get('view'), params.get('lesson'), params.get('source')].join('/') : pathname === '/curriculum' ? params.get('unit') : '';
  const navigationType = useNavigationType();

  const currentTarget = useRef(null);
  useEffect(() => {
    const target = pathname + '\n' + studyView + '\n' + hash;
    if (currentTarget.current === target) return;
    currentTarget.current = target;
    if (navigationType === "POP") return;

    if (hash) {
      const id = getHashId(hash);
      const timer = window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      }, 50);
      return () => window.clearTimeout(timer);
    }

    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname, hash, navigationType, studyView]);

  return null;
}
