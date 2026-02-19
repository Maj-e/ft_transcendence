import React from "react";

type Props = {
  text: string;
};

export const TextHoverEffect: React.FC<Props> = ({ text }) => {
  return (
    <span style={containerStyle} className="text-hover-effect">
      {text}
      <style>{css}</style>
    </span>
  );
};

const containerStyle: React.CSSProperties = {
  display: "inline-block",
  position: "relative",
  cursor: "default",
  fontWeight: 700,
};

const css = `
.text-hover-effect {
  transition: transform 220ms ease, color 220ms ease;
  color: white;
}
.text-hover-effect:hover {
  transform: translateY(-6px) scale(1.06);
  color: #ffd166;
}
`;
