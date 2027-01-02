import { useEffect, useState } from "react";
import * as Network from "expo-network";

export function useOnline(): boolean {
  const [online, setOnline] = useState(true);

  useEffect(() => {
    let mounted = true;
    Network.getNetworkStateAsync()
      .then((state) => {
        if (mounted) setOnline(state.isConnected !== false && state.isInternetReachable !== false);
      })
      .catch(() => {
        if (mounted) setOnline(true);
      });
    const subscription = Network.addNetworkStateListener((state) => {
      setOnline(state.isConnected !== false && state.isInternetReachable !== false);
    });
    return () => {
      mounted = false;
      subscription.remove();
    };
  }, []);

  return online;
}
