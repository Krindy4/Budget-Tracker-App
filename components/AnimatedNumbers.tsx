import React, { useEffect, useRef, useState } from "react";
import { Text } from "react-native";

type Props = {
  value: number;
};

export default function AnimatedNumber({ value }: Props) {

  const animatedValue = useRef(value);
  const [displayValue, setDisplayValue] = useState(Math.round(value));

  useEffect(() => {

    const start = animatedValue.current;
    const end = value;

    const duration = 400;
    const frameRate = 16;
    const totalFrames = duration / frameRate;

    let frame = 0;

    const counter = setInterval(() => {

      frame++;

      const progress = frame / totalFrames;

      const current = start + (end - start) * progress;

      setDisplayValue(Math.round(current));

      if (frame >= totalFrames) {
        clearInterval(counter);
        animatedValue.current = end;
        setDisplayValue(Math.round(end));
      }

    }, frameRate);

    return () => clearInterval(counter);

  }, [value]);

  return (
    <Text
      style={{
        fontSize: 28,
        fontWeight: "bold",
      }}
    >
      ₹{displayValue}
    </Text>
  );
}