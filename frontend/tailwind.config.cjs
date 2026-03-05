module.exports = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      keyframes: {
        "spin-cw": {
          "0%": { transform: "translate(-50%, -50%) rotate(0deg)" },
          "100%": { transform: "translate(-50%, -50%) rotate(360deg)" },
        },
        "spin-ccw": {
          "0%": { transform: "translate(-50%, -50%) rotate(360deg)" },
          "100%": { transform: "translate(-50%, -50%) rotate(0deg)" },
        },
        "pulse-center": {
          "0%": { transform: "translate(-50%, -50%) scale(1)" },
          "50%": {
            transform: "translate(-50%, -50%) scale(2.5)",
            boxShadow: "0 0 50px rgba(255,255,255,1)",
          },
          "100%": { transform: "translate(-50%, -50%) scale(1)" },
        },
        "pulse-drop": {
          "0%": { transform: "translateX(-50%) scale(1)" },
          "50%": {
            transform: "translateX(-50%) scale(2.5)",
            boxShadow: "0 0 40px rgba(255,255,255,1)",
          },
          "100%": { transform: "translateX(-50%) scale(1)" },
        },
        chatSlideUp: {
          "0%": { opacity: "0", transform: "translateY(20px) scale(0.95)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
      },
      animation: {
        "spin-cw": "spin-cw 160s linear infinite",
        "spin-ccw": "spin-ccw 130s linear infinite",
        "spin-cw-fast": "spin-cw 48s linear infinite",
        "spin-ccw-fast": "spin-ccw 32s linear infinite",
        "pulse-center": "pulse-center 0.4s ease-out",
        "pulse-drop": "pulse-drop 0.4s ease-out",
      },
    },
  },
  plugins: [],
};
