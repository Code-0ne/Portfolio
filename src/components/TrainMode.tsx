import { useEffect } from "react";
import { useAnimate } from "framer-motion/mini";
export default function TrainMode({ finish }: { finish: () => void }) {
  const [scope, animate] = useAnimate();
  useEffect(() => {
    const timer = setTimeout(finish, 3200);
    animate(
      scope.current,
      { strokeDashoffset: [240, 0] },
      { duration: 3, ease: "linear" },
    );
    return () => clearTimeout(timer);
  }, [finish, scope, animate]);
  return (
    <div className="trainingBox">
      Simulated loss{" "}
      <svg width="180" height="55">
        <path
          ref={scope}
          d="M1 2 Q14 16 22 12 T40 27L53 25Q68 45 86 39T114 45L145 47L177 52"
          strokeDasharray="240"
          stroke="currentColor"
          fill="none"
          strokeWidth="2"
        />
      </svg>
      <button onClick={finish}>Skip</button>
    </div>
  );
}
