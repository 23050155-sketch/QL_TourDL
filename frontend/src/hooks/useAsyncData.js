import { useCallback, useEffect, useState } from "react";

export default function useAsyncData(loader) {
  const [version, setVersion] = useState(0);
  const [result, setResult] = useState({
    data: null,
    error: null,
    loader: null,
    version: -1,
  });

  const reload = useCallback(() => {
    setVersion((value) => value + 1);
  }, []);

  useEffect(() => {
    let active = true;

    Promise.resolve()
      .then(() => loader())
      .then((data) => {
        if (active) setResult({ data, error: null, loader, version });
      })
      .catch((error) => {
        if (active) setResult({ data: null, error, loader, version });
      });

    return () => {
      active = false;
    };
  }, [loader, version]);

  const loading = result.loader !== loader || result.version !== version;

  return {
    data: loading ? null : result.data,
    error: loading ? null : result.error,
    loading,
    reload,
  };
}
