import { Box } from "@chakra-ui/react";
import { useEffect, useRef, useState } from "react";

interface Props {
  children: React.ReactNode;
  height?: number;
}

const SafeChartContainer: React.FC<Props> = ({ children, height = 300 }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let hasValidSize = false;

    const observer = new ResizeObserver((entries) => {
      const rect = entries[0].contentRect;

      if (rect.width > 0 && rect.height > 0) {
        hasValidSize = true;
        setIsReady(true);
      }
    });

    observer.observe(el);

    // 🔥 Fallback : force render si jamais ResizeObserver ne déclenche pas
    const timeout = setTimeout(() => {
      if (!hasValidSize) {
        setIsReady(true);
      }
    }, 300); // petit délai suffisant pour layout Chakra

    return () => {
      observer.disconnect();
      clearTimeout(timeout);
    };
  }, []);

  return (
    <Box ref={ref} w="100%" h={`${height}px`} minW="0">
      {isReady ? children : null}
    </Box>
  );
};

export default SafeChartContainer;
