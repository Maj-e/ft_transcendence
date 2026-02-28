import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";

export default function CreditsCarousel() {
  const creditsRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: creditsRef, offset: ["start start", "end end"] });

  // Horizontal movement
  const creditsX = useTransform(scrollYProgress, [0, 1], ["0%", "-60%"]);
  // Fade in names as you scroll to the middle of the sticky section
  const namesOpacity = useTransform(scrollYProgress, [0, 0.4, 0.5], [0, 0, 1]);
  // Slide in names from left to right as you scroll
  const name1X = useTransform(scrollYProgress, [0, 0.45, 0.55], ["-80px", "-80px", "0px"]);
  const name2X = useTransform(scrollYProgress, [0.05, 0.5, 0.6], ["-80px", "-80px", "0px"]);
  const name3X = useTransform(scrollYProgress, [0.1, 0.55, 0.65], ["-80px", "-80px", "0px"]);
  const name4X = useTransform(scrollYProgress, [0.15, 0.6, 0.7], ["-80px", "-80px", "0px"]);

  return (
    <div
      ref={creditsRef}
      className="relative z-20 w-full overflow-x-hidden"
      style={{ height: "100vw" }}
    >
      <div
        style={{
          position: "sticky",
          top: 0,
          height: "100vh",
          width: "100vw",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          background: "black",
          zIndex: 30,
        }}
      >
        <motion.div
          className="flex gap-24 px-12 min-w-max"
          style={{ x: creditsX, opacity: namesOpacity }}
        >
          <motion.div
            className="font-bold font-mono text-5xl tracking-wider uppercase leading-tight py-4 px-6 whitespace-nowrap ml-[50vw] text-white"
            style={{ x: name1X, opacity: namesOpacity }}
          >Jmondon</motion.div>
          <motion.div
            className="font-bold font-mono text-5xl tracking-wider uppercase leading-tight py-4 px-6 whitespace-nowrap text-white"
            style={{ x: name2X, opacity: namesOpacity }}
          >Chanin</motion.div>
          <motion.div
            className="font-bold font-mono text-5xl tracking-wider uppercase leading-tight py-4 px-6 whitespace-nowrap text-white"
            style={{ x: name3X, opacity: namesOpacity }}
          >Mjeannin</motion.div>
          <motion.div
            className="font-bold font-mono text-5xl tracking-wider uppercase leading-tight py-4 px-6 whitespace-nowrap text-white"
            style={{ x: name4X, opacity: namesOpacity }}
          >Hgamiz-G</motion.div>
        </motion.div>
      </div>
    </div>
  );
}
